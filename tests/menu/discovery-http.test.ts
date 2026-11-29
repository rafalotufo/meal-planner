import assert from 'node:assert/strict';
import { createServer, request as httpRequest } from 'node:http';
import { randomUUID } from 'node:crypto';
import test from 'node:test';
import { CookieJar, startServer } from '../auth/server.ts';
import { signInWithGoogle, provision } from '../auth/flow.ts';
import { post } from '../family/http.ts';
import { restrictedMenuDatabase } from './database.ts';
import { parseDiscoveryResponse } from '../../lib/recipes/discovery-contract.ts';

test('real guarded discovery HTTP groups early equivalent meals, retains later dishes and saves only recipe snapshots',async()=>{
 type Dish={key:string;title:string;ingredients:string[];method:string;seed:number};
 const aliases=['Italian Sausage & Ricotta Stuffed Shells','Ricotta and Sausage Stuffed Pasta Shells','Baked Jumbo Shells with Ricotta and Italian Sausage'];
 const dishes:Dish[]=[...Array.from({length:15},(_,index)=>({key:'stuffed-shells',title:aliases[index%aliases.length],ingredients:['12 jumbo pasta shells','1 pound Italian sausage','1 cup ricotta','1 cup marinara'],method:'Brown sausage, mix with ricotta, fill cooked shells, cover with marinara and bake.',seed:1})),
  {key:'beef-tacos',title:'Beef Taco Skillet',ingredients:['1 pound beef','6 corn tortillas','1 cup beans'],method:'Brown beef with beans and serve with warm corn tortillas.',seed:0},
  {key:'sausage-polenta',title:'Creamy Sausage Polenta',ingredients:['1 pound sausage','1 cup polenta','2 cups stock'],method:'Simmer polenta in stock and top with browned sausage.',seed:1},
  {key:'beef-rice',title:'Beef and Cabbage Rice Bowls',ingredients:['1 pound beef','1 cup rice','2 cups cabbage'],method:'Stir-fry beef and cabbage and serve over steamed rice.',seed:0},
  {key:'sausage-soup',title:'Sausage White Bean Soup',ingredients:['1 pound sausage','1 can white beans','3 cups broth'],method:'Brown sausage then simmer with beans and broth.',seed:1},
  {key:'beef-potatoes',title:'Sloppy Joe Baked Potatoes',ingredients:['1 pound beef','2 baked potatoes','1 cup tomato sauce'],method:'Simmer browned beef with tomato sauce and spoon over baked potatoes.',seed:0}];
 const urls=dishes.map((_,index)=>`https://recipes.example.test/dish-${index}`);
 const counts={planner:0,brave:0,grouping:0,curator:0,source:0};
 const publisher=createServer(async(req,res)=>{
  const path=req.url??'';let text='';for await(const part of req)text+=part;
  const json=(value:unknown)=>{res.setHeader('Content-Type','application/json');res.end(JSON.stringify(value));};
  if(path==='/brave'){counts.brave++;json({web:{results:urls.map(url=>({url}))}});return;}
  if(path==='/model'){
   const body=JSON.parse(text),input=JSON.parse(body.input);let value:unknown;
   if(body.text.format.name==='recipe_discovery_plan'){
    counts.planner++;value={interests:input.seeds.map((seed:{id:string},n:number)=>({seedId:seed.id,directions:n?['creamy sausage','baked pasta']:['savory beef','stuffed vegetables']}))};
   }else if(body.text.format.name==='recipe_discovery_groups'){
    counts.grouping++;const groups=new Map<string,number[]>();
    for(const candidate of input.candidates){
     const dish=dishes.find(dish=>dish.title===candidate.title);assert.ok(dish,'grouping uses actual observed principal titles');
     assert.ok(candidate.ingredients.includes(dish.ingredients[0]));assert.ok(candidate.method.includes(dish.method));
     const indices=groups.get(dish.key)??[];indices.push(candidate.index);groups.set(dish.key,indices);
    }
    value={groups:[...groups.values()].map(indices=>({indices}))};
   }else{
    counts.curator++;const dish=dishes[urls.indexOf(input.source.sourceUrl)];assert.ok(dish);
    assert.ok(input.source.ingredients.includes(dish.ingredients[0]));assert.ok(input.source.method.includes(dish.method));
    const seed=input.seeds[dish.seed];value={accepted:true,title:input.source.titles[0],summary:dish.method,methodExcerpt:dish.method,ingredientExcerpt:dish.ingredients[0],category:'main',seedId:seed.id,seedExcerpt:seed.title,reason:'A different savoury dish may fit what you enjoyed in the selected recipe.'};
   }
   json({status:'completed',output:[{type:'message',content:[{type:'output_text',text:JSON.stringify(value)}]}]});return;
  }
  counts.source++;const dish=dishes[urls.indexOf('https://recipes.example.test'+path)];assert.ok(dish,'only observed publisher URLs may be loaded');
  res.setHeader('Content-Type','text/html; charset=utf-8');
  if(dish.key==='beef-potatoes'){res.end(`<html><body><main><h1>${dish.title}</h1><h2>Ingredients</h2><p>${dish.ingredients.join('. ')}</p><h2>Instructions</h2><p>${dish.method}</p></main></body></html>`);return;}
  res.end(`<html><head><script type="application/ld+json">${JSON.stringify({'@type':'Recipe',url:'https://recipes.example.test'+path,name:dish.title,recipeIngredient:dish.ingredients,recipeInstructions:dish.method})}</script></head><body><main><h1>${dish.title}</h1></main></body></html>`);
 });
 await new Promise<void>(resolve=>publisher.listen(0,'127.0.0.1',resolve));const address=publisher.address();assert.ok(address&&typeof address!=='string');
 const fixture=await restrictedMenuDatabase();let server:Awaited<ReturnType<typeof startServer>>|undefined;
 try{
  server=await startServer({DATABASE_URL:fixture.runtimeUrl,CURATION_FIXTURE_ORIGIN:`http://127.0.0.1:${address.port}`},true,false,process.env.MENU_TEST_BUILD_DIRECTORY,[new URL('./discovery-network.ts',import.meta.url).pathname]);
  const jar=new CookieJar();await signInWithGoogle(server.origin,jar);assert.equal((await provision(server.origin,jar)).status,200);
  const seed=(n:number)=>({title:n?'Italian Sausage & Ricotta Stuffed Shells':'Sloppy Joe Stuffed Peppers',summary:n?'Baked pasta shells filled with sausage and ricotta.':'Bell peppers filled with savoury beef and tomato sauce.',sourceUrl:`https://recipes.example.test/seed-${n}`,imageUrl:null,time:null,ingredientList:{lines:n?dishes[0].ingredients:['4 bell peppers','1 pound beef','1 cup tomato sauce'],yield:'4 servings'}});
  const entries=[];for(let n=0;n<2;n++){const saved=await post(server.origin,jar,'/api/menu',seed(n));assert.equal(saved.status,200);entries.push((await saved.json()).entry);}
  const path='/api/menu?discover=recipes',body={recipeIds:entries.map(entry=>entry.id)};
  const response=await post(server.origin,jar,path,body);assert.equal(response.status,200);
  for(const [key,value]of[['x-frame-options','DENY'],['x-content-type-options','nosniff'],['referrer-policy','no-referrer']])assert.equal(response.headers.get(key),value);
  assert.match(response.headers.get('cache-control')??'',/private.*no-store/);
  const result=parseDiscoveryResponse(await response.json(),body.recipeIds);assert.ok(result);assert.equal(result.recommendations.length,6);
  assert.deepEqual(new Set(result.recommendations.map(item=>item.seedId)),new Set(body.recipeIds));
  assert.equal(new Set(result.recommendations.map(item=>dishes[urls.indexOf(item.recipe.sourceUrl)].key)).size,6,'equivalent aliases occupy only one result');
  assert.ok(result.recommendations.some(item=>item.recipe.title==='Creamy Sausage Polenta'),'later relevant dishes survive the early alias pool');
  assert.ok(result.recommendations.some(item=>item.recipe.sourceUrl===urls[0]),'first observed equivalent publisher is retained');
  assert.deepEqual(counts,{planner:1,brave:1,grouping:1,curator:6,source:20});
  const available=result.recommendations.filter(item=>item.recipe.ingredientList),missing=result.recommendations.filter(item=>!item.recipe.ingredientList);
  assert.equal(available.length,5);assert.equal(missing.length,1,'source-evidenced recipe remains visible without a structured published ingredient list');assert.equal(missing[0].recipe.title,'Sloppy Joe Baked Potatoes');
  for(const item of available)assert.deepEqual(item.recipe.ingredientList?.lines,dishes[urls.indexOf(item.recipe.sourceUrl)].ingredients,'save data preserves complete published source lines');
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
  assert.equal((await post(server.origin,jar,'/api/menu',missing[0].recipe)).status,400,'forged unavailable-ingredient save is rejected');
  assert.equal((await(await jar.request(server.origin,'/api/menu')).json()).entries.length,2,'rejected save never writes');
  assert.equal((await post(server.origin,jar,'/api/menu',available[0].recipe)).status,200);
  const saved=await(await jar.request(server.origin,'/api/menu')).json();assert.equal(saved.entries.length,3);assert.equal('seedId' in saved.entries[0].recipe,false);assert.equal('reason' in saved.entries[0].recipe,false);
  const owner=await fixture.open();try{await owner.execute("DELETE FROM app_users WHERE google_subject='fixture-user'");}finally{await owner.close();}
  assert.equal((await post(server.origin,jar,path,body)).status,403);
  assert.deepEqual(counts,before,'lost current family admission cannot start effects');
 }finally{await server?.stop();await fixture.cleanup();await new Promise<void>((resolve,reject)=>publisher.close(error=>error?reject(error):resolve()));}
});
