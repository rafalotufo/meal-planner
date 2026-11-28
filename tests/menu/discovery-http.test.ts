import assert from 'node:assert/strict';
import { createServer, request as httpRequest } from 'node:http';
import { randomUUID } from 'node:crypto';
import test from 'node:test';
import { CookieJar, startServer } from '../auth/server.ts';
import { signInWithGoogle, provision } from '../auth/flow.ts';
import { post } from '../family/http.ts';
import { restrictedMenuDatabase } from './database.ts';
import { parseDiscoveryResponse } from '../../lib/recipes/discovery-contract.ts';

test('real guarded discovery HTTP runs one fixture pipeline, protects all methods and saves only recipe snapshot',async()=>{
 const counts={planner:0,brave:0,curator:0,source:0};
 const publisher=createServer(async(req,res)=>{
  const path=req.url??'';let text='';for await(const part of req)text+=part;
  const json=(value:unknown)=>{res.setHeader('Content-Type','application/json');res.end(JSON.stringify(value));};
  if(path==='/brave'){counts.brave++;json({web:{results:[{url:'https://recipes.example.test/crispy-chicken'},{url:'https://recipes.example.test/herb-salad'}]}});return;}
  if(path==='/model'){
   const body=JSON.parse(text),input=JSON.parse(body.input);let value:unknown;
   if(body.text.format.name==='recipe_discovery_plan'){counts.planner++;value={interests:input.seeds.map((seed:{id:string},n:number)=>({seedId:seed.id,searchTerms:n?'chickpea herb salad':'chicken karaage'}))};}
   else{counts.curator++;const salad=input.source.sourceUrl.endsWith('herb-salad'),seed=input.seeds[salad?Math.min(1,input.seeds.length-1):0];value={accepted:true,title:input.source.titles[0],summary:salad?'Toss chickpeas with lemon and herbs.':'Fry chicken until crisp.',methodExcerpt:salad?'Toss chickpeas with lemon and herbs.':'Fry chicken until crisp.',ingredientExcerpt:salad?'1 can chickpeas':'2 chicken thighs',category:salad?'side':'main',seedId:seed.id,seedExcerpt:seed.title,reason:salad?'Bright herbs may suit your salad preference.':'Crisp chicken may suit your wings preference.'};}
   json({status:'completed',output:[{type:'message',content:[{type:'output_text',text:JSON.stringify(value)}]}]});return;
  }
  counts.source++;const salad=path.endsWith('herb-salad');
  res.setHeader('Content-Type','text/html; charset=utf-8');res.end(`<html><head><script type="application/ld+json">${JSON.stringify({'@type':'Recipe',url:'https://recipes.example.test'+path,name:salad?'Herb chickpea salad':'Crispy chicken karaage',recipeIngredient:salad?['1 can chickpeas','1 lemon']:['2 chicken thighs','1 cup flour'],recipeInstructions:salad?'Toss chickpeas with lemon and herbs.':'Fry chicken until crisp.'})}</script></head><body><main><h1>${salad?'Herb chickpea salad':'Crispy chicken karaage'}</h1></main></body></html>`);
 });
 await new Promise<void>(resolve=>publisher.listen(0,'127.0.0.1',resolve));const address=publisher.address();assert.ok(address&&typeof address!=='string');
 const fixture=await restrictedMenuDatabase();let server:Awaited<ReturnType<typeof startServer>>|undefined;
 try{
  server=await startServer({DATABASE_URL:fixture.runtimeUrl,CURATION_FIXTURE_ORIGIN:`http://127.0.0.1:${address.port}`},true,false,undefined,[new URL('./discovery-network.ts',import.meta.url).pathname]);
  const jar=new CookieJar();await signInWithGoogle(server.origin,jar);assert.equal((await provision(server.origin,jar)).status,200);
  const seed=(n:number)=>({title:n?'Lemon lentils':'Fried wings',summary:n?'Bright lentil salad.':'Crisp savoury chicken.',sourceUrl:`https://recipes.example.test/seed-${n}`,imageUrl:null,time:null});
  const entries=[];for(let n=0;n<2;n++)entries.push((await(await post(server.origin,jar,'/api/menu',seed(n))).json()).entry);
  const path='/api/menu?discover=recipes',body={recipeIds:entries.map(entry=>entry.id)};
  const response=await post(server.origin,jar,path,body);assert.equal(response.status,200);
  for(const [key,value]of[['x-frame-options','DENY'],['x-content-type-options','nosniff'],['referrer-policy','no-referrer']])assert.equal(response.headers.get(key),value);
  assert.match(response.headers.get('cache-control')??'',/private.*no-store/);
  const result=parseDiscoveryResponse(await response.json(),body.recipeIds);assert.ok(result);assert.equal(result.recommendations.length,2);assert.deepEqual(result.recommendations.map(item=>item.seedId),body.recipeIds);assert.deepEqual(counts,{planner:1,brave:1,curator:2,source:2});
  const before={...counts};
  assert.equal((await post(server.origin,new CookieJar(),path,body)).status,401);
  assert.equal((await jar.request(server.origin,path,{method:'GET'})).status,400);
  for(const method of ['PUT','PATCH','DELETE','OPTIONS'])assert.equal((await jar.request(server.origin,path,{method})).status,405);
  const wrongHost=await new Promise<number>((resolve,reject)=>{const req=httpRequest(server!.origin+path,{method:'POST',headers:{Host:'wrong.example',Cookie:jar.header(),'Content-Type':'application/json',Origin:server!.origin}},res=>{res.resume();res.on('end',()=>resolve(res.statusCode!));});req.on('error',reject);req.end(JSON.stringify(body));});
  assert.equal(wrongHost,421);
  assert.equal((await jar.request(server.origin,path,{method:'POST',headers:{Origin:'https://attacker.test','Content-Type':'application/json'},body:JSON.stringify(body)})).status,403);
  for(const value of [{recipeIds:[]},{recipeIds:[randomUUID()]},{...body,familyId:'forged'},{recipeIds:[entries[0].id,entries[0].id]}])assert.equal((await post(server.origin,jar,path,value)).status,400);
  for(const query of ['?discover=recipes&discover=recipes','?discover=recipes&lookup=saved','?discover=wrong'])assert.equal((await post(server.origin,jar,'/api/menu'+query,body)).status,400);
  const foreign=new CookieJar();await signInWithGoogle(server.origin,foreign,'second-member');await provision(server.origin,foreign);assert.equal((await post(server.origin,foreign,path,body)).status,400);
  assert.deepEqual(counts,before,'invalid or foreign requests never start model/source effects');
  const page=await(await jar.request(server.origin,'/api/menu')).json();assert.equal(page.entries.length,2,'discovery itself never saves');
  assert.equal((await post(server.origin,jar,'/api/menu',result.recommendations[0].recipe)).status,200);
  const saved=await(await jar.request(server.origin,'/api/menu')).json();assert.equal(saved.entries.length,3);assert.equal('seedId' in saved.entries[0].recipe,false);assert.equal('reason' in saved.entries[0].recipe,false);
  const owner=await fixture.open();try{await owner.execute("DELETE FROM app_users WHERE google_subject='fixture-user'");}finally{await owner.close();}
  assert.equal((await post(server.origin,jar,path,body)).status,403);
  assert.deepEqual(counts,before,'lost current family admission cannot start effects');
 }finally{await server?.stop();await fixture.cleanup();await new Promise<void>((resolve,reject)=>publisher.close(error=>error?reject(error):resolve()));}
});
