import assert from 'node:assert/strict';
import test from 'node:test';
import { randomUUID } from 'node:crypto';
import { provisionFamily } from '../../lib/family-store.ts';
import { saveMenuRecipe } from '../../lib/menu/store.ts';
import { resolveDiscoverySeeds } from '../../lib/menu/discovery.ts';
import { restrictedMenuDatabase } from './database.ts';
const identity={googleSubject:'discovery-owner',email:'discovery.member@gmail.com',emailVerified:true as const};
const allowed=[identity.email];
const recipe={title:'Wings',summary:'Fry seasoned chicken.',sourceUrl:'https://example.test/wings',imageUrl:null,time:null};
test('discovery resolves only current ready same-family seeds in requested order without writes',async()=>{
 const fixture=await restrictedMenuDatabase();const db=await fixture.open();
 try{
  await provisionFamily(db,identity,allowed,false);
  const first=(await saveMenuRecipe(db,identity,allowed,recipe)).entry;
  const second=(await saveMenuRecipe(db,identity,allowed,{...recipe,title:'Risotto',sourceUrl:'https://example.test/risotto'})).entry;
  assert.deepEqual((await resolveDiscoverySeeds(db,identity,allowed,[second.id,first.id])).map(seed=>seed.recipe.title),['Risotto','Wings']);
  for(const ids of [[first.id,randomUUID()],[first.id,first.id],[],['bad']])await assert.rejects(resolveDiscoverySeeds(db,identity,allowed,ids),{status:400});
  await assert.rejects(resolveDiscoverySeeds(db,identity,[],[first.id]),{status:403});
  await assert.rejects(resolveDiscoverySeeds(db,identity,{bad:true},[first.id]),/Authentication unavailable/);
  const other={...identity,googleSubject:'discovery-other',email:'other.discovery@gmail.com'};
  await provisionFamily(db,other,[other.email],false);
  await assert.rejects(resolveDiscoverySeeds(db,other,[other.email],[first.id]),{status:400});
  const count=await db.one<{n:string}>('SELECT count(*) AS n FROM menu_recipes');assert.equal(Number(count?.n),2);
  await db.execute('DELETE FROM menu_recipes WHERE id=$1',[first.id]);
  await assert.rejects(resolveDiscoverySeeds(db,identity,allowed,[first.id]),{status:400});
 }finally{await db.close();await fixture.cleanup();}
});
