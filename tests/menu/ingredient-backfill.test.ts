import assert from 'node:assert/strict';
import { test } from 'node:test';
import { provisionFamily } from '../../lib/family-store.ts';
import { saveMenuRecipe, listMenuRecipes, saveMenuRecipeUrl, claimMenuRecipeCuration, completeMenuRecipeCuration } from '../../lib/menu/store.ts';
import { backfillIngredients, databaseFingerprint, parseBackfillArguments, IngredientBackfillAborted } from '../../lib/menu/ingredient-backfill.ts';
import { verificationFixture } from '../verification/database.ts';
import { openDatabase } from '../../lib/db/connection.ts';
import { restrictedMenuDatabase } from './database.ts';
import { testDatabase } from '../family/database.ts';
const identity={googleSubject:'ingredient-operator-test',email:'ingredients@gmail.com',emailVerified:true as const},allowed=[identity.email];
const recipe=(n:number)=>({title:'Saved '+n,sourceUrl:`https://example.test/${n}`,summary:'Original.',imageUrl:null,time:null,category:'main' as const});
const html=(source:string)=>'<script type="application/ld+json">'+JSON.stringify({'@type':'Recipe',name:'Different publisher title',url:source,recipeIngredient:['2 cups rice','salt to taste'],recipeYield:'4 servings'})+'</script>';
test('operator arguments and target matching are strict and credentials never enter fingerprints',()=>{
 const family='00000000-0000-4000-8000-000000000001';
 assert.deepEqual(parseBackfillArguments(['--family',family]),{familyId:family,limit:25,apply:false});
 for(const args of [[],['--family',family,'--limit','101'],['--family',family,'--family',family],['--family',family,'--apply'],['--family',family,'--wat'],['--family','invalid']])assert.throws(()=>parseBackfillArguments(args),/Invalid/);
 assert.equal(databaseFingerprint('postgresql://a:b@ep-test-pooler.neon.tech/db?sslmode=verify-full'),databaseFingerprint('postgresql://different:secret@ep-test.neon.tech:5432/db?sslmode=verify-full'));
});
test('dry-run, bounded resume and retry enrich ingredients only and skip existing lists',async()=>{
 const fixture=await restrictedMenuDatabase();const db=await fixture.open();const runtime=await openDatabase(fixture.runtimeUrl);
 try{
  const member=await provisionFamily(db,identity,allowed,false);const familyId=member.familyId!;
  for(let n=0;n<3;n++)await saveMenuRecipe(db,identity,allowed,{...recipe(n),ingredientList: { lines: ['2 cups rice', 'salt to taste'], yield: null }});
  await db.execute('UPDATE menu_recipes SET ingredient_list=NULL');
  const fingerprint=databaseFingerprint(fixture.url);let calls=0;
  const run=(extra:Record<string,unknown>={})=>backfillIngredients(runtime,allowed,{familyId,limit:2,apply:false,databaseFingerprint:fingerprint,...extra},{loadHtml:async source=>{calls++;return html(source);}});
  const before=await db.all('SELECT * FROM menu_recipes ORDER BY id');
  const dry=await run();assert.equal(dry.candidates.length,2);assert.equal(calls,0);assert.deepEqual(await db.all('SELECT * FROM menu_recipes ORDER BY id'),before);
  await assert.rejects(run({apply:true,expectedDatabase:'0'.repeat(64)}));assert.equal(calls,0);
  const first=await run({apply:true,expectedDatabase:fingerprint});assert.equal(first.available,2);assert.equal(calls,2);assert.ok(first.nextAfter);
  const second=await run({apply:true,expectedDatabase:fingerprint,after:first.nextAfter});assert.equal(second.available,1);assert.equal(calls,3);
  assert.equal((await run({apply:true,expectedDatabase:fingerprint})).attempted,0);
  const after=await db.all('SELECT * FROM menu_recipes ORDER BY id');
  assert.deepEqual(after.map(({ingredient_list,...row})=>{assert.ok(ingredient_list);return row;}),before.map(({ingredient_list,...row})=>{assert.equal(ingredient_list,null);return row;}));
  assert.deepEqual((await listMenuRecipes(db,identity,allowed)).entries[0].recipe.ingredientList,{lines:['2 cups rice','salt to taste'],yield:'4 servings'});
 }finally{await runtime.close();await db.close();await fixture.cleanup();}
});
test('failed/unavailable rows remain retryable; concurrent removal and admission loss cannot write stale results',async()=>{
 const fixture=await testDatabase();const db=await fixture.open();
 try{
  const member=await provisionFamily(db,identity,allowed,false);const familyId=member.familyId!,fingerprint=databaseFingerprint(fixture.url);
  const saved=await saveMenuRecipe(db,identity,allowed,{...recipe(1),ingredientList: { lines: ['2 cups rice', 'salt to taste'], yield: null }});
  await db.execute('UPDATE menu_recipes SET ingredient_list=NULL');
  const options={familyId,limit:10,apply:true,databaseFingerprint:fingerprint,expectedDatabase:fingerprint};
  const fail=await backfillIngredients(db,allowed,options,{loadHtml:async()=>null});assert.equal(fail.failed,1);
  const absent=await backfillIngredients(db,allowed,options,{loadHtml:async()=>'<html></html>'});assert.equal(absent.unavailable,1);
  const raced=await backfillIngredients(db,allowed,options,{loadHtml:async source=>{await db.execute('DELETE FROM menu_recipes WHERE id=$1',[saved.entry.id]);return html(source);}});assert.equal(raced.skipped,1);
  const saved2=await saveMenuRecipe(db,identity,allowed,{...recipe(2),ingredientList: { lines: ['2 cups rice', 'salt to taste'], yield: null }});
  await db.execute('UPDATE menu_recipes SET ingredient_list=NULL WHERE id=$1',[saved2.entry.id]);
  const revoked=await backfillIngredients(db,allowed,options,{loadHtml:async source=>{await db.execute('UPDATE app_users SET verified_email=$1 WHERE google_subject=$2',['revoked@gmail.com',identity.googleSubject]);return html(source);}});assert.equal(revoked.skipped,1);
  assert.equal((await db.one<{value:unknown}>('SELECT ingredient_list AS value FROM menu_recipes WHERE id=$1',[saved2.entry.id]))?.value,null);
  await assert.rejects(backfillIngredients(db,[],options));await assert.rejects(backfillIngredients(db,['malformed'],options));
 }finally{await db.close();await fixture.cleanup();}
});
test('parent abort settles an ignoring source, stops new work and reports only the completed cursor',async()=>{
 const fixture=await testDatabase();const db=await fixture.open();
 try{
  const member=await provisionFamily(db,identity,allowed,false);for(let n=0;n<2;n++)await saveMenuRecipe(db,identity,allowed,{...recipe(n),ingredientList: { lines: ['2 cups rice', 'salt to taste'], yield: null }});
  await db.execute('UPDATE menu_recipes SET ingredient_list=NULL');
  const parent=new AbortController();let calls=0,settled=false;const fingerprint=databaseFingerprint(fixture.url);
  await assert.rejects(backfillIngredients(db,allowed,{familyId:member.familyId!,limit:2,apply:true,databaseFingerprint:fingerprint,expectedDatabase:fingerprint,signal:parent.signal},{loadHtml:async source=>{calls++;parent.abort(new Error('test stop'));await new Promise(resolve=>setTimeout(resolve,30));settled=true;return html(source);}}),error=>error instanceof IngredientBackfillAborted&&error.report.nextAfter===null&&error.report.attempted===0);
  assert.equal(calls,1);assert.equal(settled,true);assert.equal((await db.one<{n:number}>('SELECT count(*) AS n FROM menu_recipes WHERE ingredient_list IS NOT NULL'))?.n,0);
 }finally{await db.close();await fixture.cleanup();}
});

test('source mutation or concurrent enrichment cannot overwrite existing data, and an expired batch never fetches',async()=>{
 const fixture=await testDatabase();const db=await fixture.open();
 try{
  const member=await provisionFamily(db,identity,allowed,false);const saved=await saveMenuRecipe(db,identity,allowed,{...recipe(8),ingredientList: { lines: ['2 cups rice', 'salt to taste'], yield: null }});const fingerprint=databaseFingerprint(fixture.url);
  await db.execute('UPDATE menu_recipes SET ingredient_list=NULL WHERE id=$1',[saved.entry.id]);
  const options={familyId:member.familyId!,limit:1,apply:true,databaseFingerprint:fingerprint,expectedDatabase:fingerprint};
  const changed=await backfillIngredients(db,allowed,options,{loadHtml:async source=>{await db.execute('UPDATE menu_recipes SET source_url=$2 WHERE id=$1',[saved.entry.id,'https://example.test/new-source']);return html(source);}});assert.equal(changed.skipped,1);
  const existing={lines:['Existing list'],yield:null};
  const concurrent=await backfillIngredients(db,allowed,options,{loadHtml:async source=>{await db.execute('UPDATE menu_recipes SET ingredient_list=$2 WHERE id=$1',[saved.entry.id,JSON.stringify(existing)]);return html(source);}});assert.equal(concurrent.skipped,1);
  assert.deepEqual((await listMenuRecipes(db,identity,allowed)).entries[0].recipe.ingredientList,existing);
  let calls=0;await assert.rejects(backfillIngredients(db,allowed,{...options,deadlineAt:Date.now()-1},{loadHtml:async()=>{calls++;return null;}}),error=>error instanceof IngredientBackfillAborted);assert.equal(calls,0);
 }finally{await db.close();await fixture.cleanup();}
});

 test('ready-state race is skipped and synthetic families cannot become operator targets',async()=>{
 const fixture=await testDatabase();const db=await fixture.open();
 try{
  const member=await provisionFamily(db,identity,allowed,false);
  const pending=await saveMenuRecipeUrl(db,identity,allowed,'https://example.test/state-race',Date.now()+60000);
  const job=await claimMenuRecipeCuration(db,pending.entry.id,pending.generation!,allowed);assert.ok(job);
  await completeMenuRecipeCuration(db,job,allowed,{...recipe(1),sourceUrl:job.sourceUrl});
  const fingerprint=databaseFingerprint(fixture.url);
  const result=await backfillIngredients(db,allowed,{familyId:member.familyId!,limit:1,apply:true,databaseFingerprint:fingerprint,expectedDatabase:fingerprint},{loadHtml:async source=>{await db.execute("UPDATE menu_recipe_curations SET state='failed',lease=NULL WHERE entry_id=$1",[pending.entry.id]);return html(source);}});
  assert.equal(result.skipped,1);assert.equal((await db.one<{value:unknown}>('SELECT ingredient_list AS value FROM menu_recipes WHERE id=$1',[pending.entry.id]))?.value,null);
 }finally{await db.close();await fixture.cleanup();}
 const verification=await verificationFixture();
 try{
  let calls=0;const fingerprint=databaseFingerprint(verification.fixture.url);
  await assert.rejects(backfillIngredients(verification.db,allowed,{familyId:verification.familyId,limit:1,apply:true,databaseFingerprint:fingerprint,expectedDatabase:fingerprint},{loadHtml:async()=>{calls++;return null;}}));assert.equal(calls,0);
 }finally{await verification.close();}
 });

test('operator CLI rejects invalid invocation/configuration and target mismatch without private output or connecting',async()=>{
 const {spawnSync}=await import('node:child_process');const family='00000000-0000-4000-8000-000000000001';
 for(const [args,url] of [[['--family','invalid'],'postgresql://private:password@127.0.0.1:1/unavailable'],[['--family',family],'postgresql://private:password@remote.example/db'],[['--family',family,'--apply','--expect-database','0'.repeat(64)],'postgresql://private:password@127.0.0.1:1/unavailable']] as const){
  const child=spawnSync(process.execPath,['--import','tsx','scripts/backfill-menu-ingredients.ts',...args],{env:{...process.env,INGREDIENTS_OPERATOR_DATABASE_URL:url},encoding:'utf8'});
  assert.equal(child.status,1);assert.equal(child.stdout,'');assert.equal(child.stderr.trim(),'Ingredient backfill failed or stopped; no private details printed.');assert.doesNotMatch(child.stderr,/private:password|postgresql:|remote.example/);
 }
});
