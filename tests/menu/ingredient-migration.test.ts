import assert from 'node:assert/strict';
import { test } from 'node:test';
import { randomUUID } from 'node:crypto';
import { compatibility } from '../../lib/db/compatibility.ts';
import { connectDatabase, openDatabase } from '../../lib/db/connection.ts';
import { migrateDatabase } from '../../lib/db/migrate.ts';
import { testDatabase } from '../family/database.ts';
const id='53171c2f-ee6d-4622-83d8-f0c8165367d7';
test('nine-to-ten upgrade adds only nullable ingredients and preserves existing metadata and snapshots',async()=>{
 const fixture=await testDatabase(false);const db=connectDatabase(fixture.url);
 const old={...compatibility,migrations:compatibility.migrations.filter(row=>row.id!==id),required:compatibility.required.filter(value=>value!==id),profiles:compatibility.profiles.filter(row=>!row.applied.includes(id))};
 try{
  await migrateDatabase(fixture.url,{manifest:old});
  const family=randomUUID(),user=randomUUID(),menu=randomUUID(),plan=randomUUID();
  const recipe={title:'Retained dinner',sourceUrl:'https://example.test/dinner',imageUrl:null,summary:'Original.',time:null,category:'main'};
  await db.execute('INSERT INTO families VALUES ($1,1)',[family]);
  await db.execute('INSERT INTO app_users (id,google_subject,verified_email,family_id,created_at) VALUES ($1,$2,$3,$4,1)',[user,'ingredient-upgrade','upgrade@gmail.com',family]);
  await db.execute("INSERT INTO menu_recipes (id,family_id,source_url,title,summary,saved_at,category,category_overridden) VALUES ($1,$2,$3,$4,$5,1,'main',true)",[menu,family,recipe.sourceUrl,recipe.title,recipe.summary]);
  await db.execute("INSERT INTO meal_plan_weeks(id,family_id,week_start,meals,created_at) VALUES($1,$2,'2026-11-29',$3,1)",[plan,family,JSON.stringify([recipe])]);
  await db.execute('INSERT INTO meal_plan_approvals VALUES ($1,$2,1,1)',[plan,user]);
  await db.execute('INSERT INTO meal_plan_suggestions(id,plan_id,user_id,base_revision,day_index,menu_recipe_id,recipe,created_at) VALUES($1,$2,$3,1,0,$4,$5,1)',[randomUUID(),plan,user,menu,JSON.stringify(recipe)]);
  const tables=['menu_recipes','meal_plan_weeks','meal_plan_approvals','meal_plan_suggestions','__drizzle_migrations','__app_migrations'];
  const before=await Promise.all(tables.map(table=>db.all(`SELECT * FROM ${table} ORDER BY 1`)));
  await assert.rejects(openDatabase(fixture.url,{ownerTooling:true}),/Storage unavailable/);
  await migrateDatabase(fixture.url);
  const opened=await fixture.open();await opened.close();
  for(let index=0;index<tables.length;index++){
   const rows=await db.all(`SELECT * FROM ${tables[index]} ORDER BY 1`);
   if(tables[index]==='menu_recipes')assert.deepEqual(rows,before[index].map(row=>({...row,ingredient_list:null})));
   else if(tables[index]==='__app_migrations')assert.deepEqual(rows.filter(row=>row.id!==id),before[index]);
   else assert.deepEqual(rows,before[index]);
  }
  await migrateDatabase(fixture.url);
  await assert.rejects(openDatabase(fixture.url,{ownerTooling:true,manifest:old}),/Storage unavailable/);
  await assert.rejects(db.execute("UPDATE menu_recipes SET ingredient_list='[]'"),{code:'23514'});
  await assert.rejects(db.execute('UPDATE menu_recipes SET ingredient_list=$1',[JSON.stringify({lines:['x'.repeat(13000)],yield:null})]),{code:'23514'});
 }finally{await db.close();await fixture.cleanup();}
});

test('restricted runtime ingredient UPDATE is column-only while source editing, DDL and TEMP stay denied',async()=>{
 const {restrictedMenuDatabase}=await import('./database.ts');const fixture=await restrictedMenuDatabase();const owner=await fixture.open();const runtime=await openDatabase(fixture.runtimeUrl);
 try{
  const family=randomUUID(),menu=randomUUID();await owner.execute('INSERT INTO families VALUES ($1,1)',[family]);
  await owner.execute("INSERT INTO menu_recipes(id,family_id,source_url,title,summary,saved_at) VALUES($1,$2,'https://example.test/ingredients','Dinner','Cook.',1)",[menu,family]);
  const permissions=await runtime.one("SELECT has_table_privilege(current_user,'menu_recipes','UPDATE') AS broad,has_column_privilege(current_user,'menu_recipes','ingredient_list','UPDATE') AS ingredients,has_column_privilege(current_user,'menu_recipes','source_url','UPDATE') AS source");
  assert.deepEqual(permissions,{broad:false,ingredients:true,source:false});
  await runtime.execute('UPDATE menu_recipes SET ingredient_list=$2 WHERE id=$1',[menu,JSON.stringify({lines:['1 cup rice'],yield:null})]);
  await assert.rejects(runtime.execute("UPDATE menu_recipes SET source_url='https://example.test/changed' WHERE id=$1",[menu]),{code:'42501'});
  for(const sql of ['UPDATE menu_recipes SET id=id','UPDATE menu_recipes SET family_id=family_id','UPDATE menu_recipes SET saved_at=saved_at','CREATE TABLE public.forbidden_ingredients(id text)','CREATE TEMP TABLE forbidden_ingredients(id text)'])await assert.rejects(runtime.execute(sql),{code:'42501'});
 }finally{await runtime.close();await owner.close();await fixture.cleanup();}
});
