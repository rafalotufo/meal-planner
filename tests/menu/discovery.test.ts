import assert from 'node:assert/strict';
import test from 'node:test';
import { randomUUID } from 'node:crypto';
import { provisionFamily } from '../../lib/family-store.ts';
import { listMenuRecipes, saveMenuRecipe, saveMenuRecipeUrl } from '../../lib/menu/store.ts';
import { resolveDiscoverySeeds, createDiscoveryHandler } from '../../lib/menu/discovery.ts';
import { createSearchHandler } from '../../lib/recipes/search.ts';
import { RequestBudget } from '../../lib/recipes/request-budget.ts';
import { restrictedMenuDatabase } from './database.ts';
const identity={googleSubject:'discovery-owner',email:'discovery.member@gmail.com',emailVerified:true as const};
const allowed=[identity.email];
const recipe={title:'Wings',summary:'Fry seasoned chicken.',sourceUrl:'https://example.test/wings',imageUrl:null,time:null,ingredientList:{lines:['2 chicken wings','1 cup flour'],yield:'4 servings'}};
test('discovery preserves ingredient-gated saves and readable legacy NULL snapshots',async()=>{
 const fixture=await restrictedMenuDatabase(),db=await fixture.open();
 try{
  await provisionFamily(db,identity,allowed,false);
  const ingredientList={lines:['2 chicken wings','1 cup flour'],yield:'4 servings'};
  const saved=await saveMenuRecipe(db,identity,allowed,{...recipe,ingredientList});
  assert.deepEqual(saved.entry.recipe.ingredientList,ingredientList);
  const noList={title:'Unavailable ingredients',summary:'A readable recipe without a complete published list.',sourceUrl:'https://example.test/discovery-no-ingredients',imageUrl:null,time:null};
  for(const value of [noList,{...noList,ingredientList:null},{...noList,ingredientList:{lines:[],yield:null}}])await assert.rejects(saveMenuRecipe(db,identity,allowed,value),{status:400});
  assert.equal(Number((await db.one<{n:string}>('SELECT count(*) AS n FROM menu_recipes'))?.n),1,'forged unavailable saves never write');
  // Represent an older readable row in this owned fixture, not a new-save bypass.
  await db.execute('UPDATE menu_recipes SET ingredient_list=NULL WHERE id=$1',[saved.entry.id]);
  const menu=await listMenuRecipes(db,identity,allowed);assert.equal(menu.entries.length,1);assert.equal(menu.entries[0].recipe.ingredientList,undefined);
  const [legacy]=await resolveDiscoverySeeds(db,identity,allowed,[saved.entry.id]);assert.equal(legacy.recipe.title,recipe.title);assert.equal(legacy.recipe.ingredientList,undefined);
  await assert.rejects(saveMenuRecipe(db,identity,allowed,{...recipe,ingredientList:null}),{status:400});
  assert.equal(Number((await db.one<{n:string}>('SELECT count(*) AS n FROM menu_recipes'))?.n),1);
 }finally{await db.close();await fixture.cleanup();}
});
test('discovery resolves only current ready same-family seeds in requested order without writes',async()=>{
 const fixture=await restrictedMenuDatabase();const db=await fixture.open();
 try{
  await provisionFamily(db,identity,allowed,false);
  const first=(await saveMenuRecipe(db,identity,allowed,recipe)).entry;
  const second=(await saveMenuRecipe(db,identity,allowed,{...recipe,title:'Risotto',summary:'Simmer rice with mushrooms and stock.',sourceUrl:'https://example.test/risotto',ingredientList:{lines:['1 cup arborio rice','2 cups stock','1 cup mushrooms'],yield:'2 servings'}})).entry;
  assert.deepEqual((await resolveDiscoverySeeds(db,identity,allowed,[second.id,first.id])).map(seed=>seed.recipe.title),['Risotto','Wings']);
  for(const ids of [[first.id,randomUUID()],[first.id,first.id],[],['bad']])await assert.rejects(resolveDiscoverySeeds(db,identity,allowed,ids),{status:400});
  await assert.rejects(resolveDiscoverySeeds(db,identity,[],[first.id]),{status:403});
  await assert.rejects(resolveDiscoverySeeds(db,identity,{bad:true},[first.id]),/Authentication unavailable/);
  const other={...identity,googleSubject:'discovery-other',email:'other.discovery@gmail.com'};
  await provisionFamily(db,other,[other.email],false);
  await assert.rejects(resolveDiscoverySeeds(db,other,[other.email],[first.id]),{status:400});
  const count=await db.one<{n:string}>('SELECT count(*) AS n FROM menu_recipes');assert.equal(Number(count?.n),2);
  const pending=(await saveMenuRecipeUrl(db,identity,allowed,'https://example.test/pending',Date.now()+60000)).entry;
  for(const state of ['pending','processing','failed']){
   await db.execute('UPDATE menu_recipe_curations SET state=$2,lease=$3 WHERE entry_id=$1',[pending.id,state,state==='processing'?randomUUID():null]);
   await assert.rejects(resolveDiscoverySeeds(db,identity,allowed,[pending.id]),{status:400});
  }
  await db.execute("UPDATE menu_recipe_curations SET state='pending',lease=NULL,scheduled_at=$2,expires_at=$3 WHERE entry_id=$1",[pending.id,Date.now()-10000,Date.now()-1]);
  await assert.rejects(resolveDiscoverySeeds(db,identity,allowed,[pending.id]),{status:400});
  await db.execute('DELETE FROM menu_recipes WHERE id=$1',[first.id]);
  await assert.rejects(resolveDiscoverySeeds(db,identity,allowed,[first.id]),{status:400});
 }finally{await db.close();await fixture.cleanup();}
});
test('discovery full deadline cancels stalled intake and frees admission before any database/provider work',async()=>{
 const origin='http://127.0.0.1:3000',budget=new RequestBudget();let effects=0,canceled=false;
 const handler=createDiscoveryHandler({origin:()=>origin,allowed,budget,timeoutMs:10,getDatabase:async()=>{effects++;throw new Error('must not read');},getProvider:()=>{effects++;throw new Error('must not configure');}});
 const body=new ReadableStream<Uint8Array>({cancel(){canceled=true;return new Promise<void>(()=>{});}});
 const response=await handler(new Request(origin+'/api/menu?discover=recipes',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body,duplex:'half'} as RequestInit),identity);
 assert.equal(response.status,504);assert.equal(effects,0);assert.equal(canceled,true);assert.equal(body.locked,false);
 const first=budget.acquire(),second=budget.acquire();first();second();
});
test('discovery handler resolves trusted seeds, rejects denied input before effects and shares admission with search',async()=>{
 const fixture=await restrictedMenuDatabase();const db=await fixture.open();let calls=0;
 try{
  await provisionFamily(db,identity,allowed,false);const entry=(await saveMenuRecipe(db,identity,allowed,recipe)).entry;
  const origin='http://127.0.0.1:3000',budget=new RequestBudget();
  const handler=createDiscoveryHandler({getDatabase:async()=>db,allowed,origin:()=>origin,budget,getProvider:()=>({discover:async seeds=>{calls++;assert.deepEqual(seeds,[{id:entry.id,recipe:entry.recipe}]);return [{recipe:{...recipe,title:'Karaage',summary:'Marinate chicken in soy sauce, coat with potato starch and fry.',sourceUrl:'https://example.test/karaage',ingredientList:{lines:['1 pound chicken thighs','2 tablespoons soy sauce','1 cup potato starch'],yield:'4 servings'}},seedId:entry.id,reason:'Crisp savoury chicken.'}];}})});
  const request=(ids:unknown)=>new Request(origin+'/api/menu?discover=recipes',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify({recipeIds:ids})});
  const success=await handler(request([entry.id]),identity);assert.equal(success.status,200);assert.equal((await success.json()).recommendations[0].recipe.title,'Karaage');assert.equal(calls,1);
  for(const ids of [[],[entry.id,entry.id],[randomUUID()]])assert.equal((await handler(request(ids),identity)).status,400);
  assert.equal(calls,1);
  const denied=createDiscoveryHandler({getDatabase:async()=>db,allowed:[],origin:()=>origin,getProvider:()=>{throw new Error('Must not configure paid work');}});
  assert.equal((await denied(request([entry.id]),identity)).status,403);
  const release=budget.acquire(),release2=budget.acquire();
  const search=createSearchHandler({budget,getProvider:()=>({search:async()=>[]})});
  assert.equal((await handler(request([entry.id]),identity)).status,429);
  assert.equal((await search(new Request(origin+'/api/recipes/search',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:'{"query":"chicken"}'}))).status,429);
  release();release2();assert.equal((await handler(request([entry.id]),identity)).status,200);
 }finally{await db.close();await fixture.cleanup();}
});
