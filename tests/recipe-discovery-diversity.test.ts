import assert from 'node:assert/strict';
import test from 'node:test';
import { createDiscoveryProvider } from '../lib/recipes/discovery.js';
import { response, sourceHtml } from './recipe-brave-fixtures.js';
import type { DiscoverySeed } from '../lib/recipes/discovery-contract.js';
import { prepareDiversity, parseDiversityGroups, groupDiscoveryCandidates } from '../lib/recipes/discovery-diversity.js';
import { BoundedPool } from '../lib/recipes/concurrency.js';
import type { SourceRecipe } from '../lib/recipes/source.js';

type Dish={key:string;title:string;ingredients:string[];method:string};
const peppers:Dish={key:'joe-peppers',title:'Sloppy Joe Stuffed Peppers',ingredients:['4 bell peppers','1 pound ground beef','1 cup tomato sauce','2 tablespoons ketchup'],method:'Brown beef with tomato sauce and ketchup, fill bell peppers, and bake until tender.'};
const shells:Dish={key:'sausage-shells',title:'Italian Sausage & Ricotta Stuffed Shells',ingredients:['12 jumbo pasta shells','1 pound Italian sausage','1 cup ricotta','1 cup marinara sauce'],method:'Brown sausage, mix with ricotta, fill cooked pasta shells, cover with marinara, and bake.'};
const salad:Dish={key:'chickpea-salad',title:'Lemony Chickpea Herb Salad',ingredients:['1 can chickpeas','1 lemon','1 bunch parsley'],method:'Toss chickpeas with lemon juice and chopped parsley.'};
function duplicates(dish:Dish,count=15):Dish[]{
 const aliases=dish.key==='joe-peppers'?['Sloppy Joe Stuffed Peppers','Beef and Tomato Filled Bell Peppers','Easy Sloppy-Joe Peppers','Cheesy Ground Beef Stuffed Capsicums']:['Italian Sausage & Ricotta Stuffed Shells','Ricotta and Sausage Stuffed Pasta Shells','Baked Jumbo Shells with Ricotta and Italian Sausage','Sausage Ricotta Pasta Shell Bake'];
 return Array.from({length:count},(_,n)=>({...dish,title:aliases[n%aliases.length]}));
}
function seed(dish:Dish,n=0):DiscoverySeed{return {id:`a53f8c90-2345-4789-9234-abcd0123456${n}`,recipe:{title:dish.title,summary:dish.method,sourceUrl:`https://seeds.example.test/${n}`,imageUrl:null,time:null,ingredientList:{lines:dish.ingredients,yield:null}}};}
function html(dish:Dish,url:string){return `<html><head><script type="application/ld+json">${JSON.stringify({'@type':'Recipe',url,name:dish.title,recipeIngredient:dish.ingredients,recipeInstructions:dish.method})}</script></head><body><main><h1>${dish.title}</h1></main></body></html>`;}
function fixture(dishes:Dish[],seeds:DiscoverySeed[],rejectMeal?:string){
 const urls=dishes.map((_,n)=>`https://publisher-${n}.example.test/recipe`),loads:string[]=[];
 const counts={planner:0,groups:0,curators:0,brave:0,bytes:0};
 const transport:typeof fetch=async(url,init)=>{
  if(String(url).includes('api.search.brave.com')){counts.brave++;return Response.json({web:{results:urls.map(url=>({url}))}});}
  const body=JSON.parse(String(init?.body)),input=JSON.parse(body.input);
  counts.bytes+=Buffer.byteLength(body.input)+Buffer.byteLength(JSON.stringify({instructions:body.instructions,schema:body.text.format.schema}));
  if(body.text.format.name==='recipe_discovery_plan'){
   counts.planner++;
   return Response.json(response({interests:seeds.map(seed=>({seedId:seed.id,directions:['savory fillings','baked comfort']}))}));
  }
  if(body.text.format.name==='recipe_discovery_groups'){
   counts.groups++;const groups=new Map<string,number[]>();
   for(const candidate of input.candidates){
    const dish=dishes.find(dish=>dish.title===candidate.title);assert.ok(dish,'grouping sees actual observed principal titles');
    assert.ok(candidate.ingredients.length&&candidate.method.length,'grouping receives observed culinary evidence');
    const indices=groups.get(dish.key)??[];indices.push(candidate.index);groups.set(dish.key,indices);
   }
   return Response.json(response({groups:[...groups.values()].map(indices=>({indices}))}));
  }
  counts.curators++;const dish=dishes[urls.indexOf(input.source.sourceUrl)];assert.ok(dish);assert.ok(input.source.ingredients.includes(dish.ingredients[0]));assert.ok(input.source.method.includes(dish.method));
  if(dish.key===rejectMeal)return Response.json(response({accepted:false,title:null,summary:null,methodExcerpt:null,ingredientExcerpt:null,category:null,seedId:null,seedExcerpt:null,reason:'Insufficient relevance.'}));
  const matched=dish.key==='chickpea-salad'?seeds.at(-1)!:seeds[0];
  return Response.json(response({accepted:true,title:dish.title,summary:dish.method,methodExcerpt:dish.method,ingredientExcerpt:dish.ingredients[0],category:'main',seedId:matched.id,seedExcerpt:matched.recipe.title,reason:'An adjacent savoury dish based on your enjoyed recipe.'}));
 };
 const provider=createDiscoveryProvider({apiKey:'fixture',braveKey:'fixture',transport,loadHtml:async url=>{loads.push(url);const n=urls.indexOf(url);assert.ok(n>=0);return html(dishes[n],url);}});
 return {discover:()=>provider.discover(seeds,{signal:new AbortController().signal,deadlineAt:Date.now()+60000}),loads,counts,key:(url:string)=>dishes[urls.indexOf(url)].key,urls};
}
const pepperAlternatives:Dish[]=[
 {key:'joe-potatoes',title:'Sloppy Joe Baked Potatoes',ingredients:['2 baked potatoes','1 pound beef','1 cup tomato sauce'],method:'Brown beef with tomato sauce and spoon over split baked potatoes.'},
 {key:'beef-tacos',title:'Beef Taco Skillet',ingredients:['1 pound beef','1 cup beans','6 corn tortillas'],method:'Brown beef with beans and serve with warmed corn tortillas.'},
 {key:'beef-meatballs',title:'Tomato Glazed Beef Meatballs',ingredients:['1 pound beef','1 egg','1 cup tomato glaze'],method:'Shape beef and egg into meatballs, bake, and coat with tomato glaze.'},
 {key:'beef-pasta',title:'Beef Ragu Rigatoni',ingredients:['1 pound beef','1 cup tomatoes','12 ounces rigatoni'],method:'Simmer browned beef with tomatoes and toss with cooked rigatoni.'},
 {key:'beef-rice',title:'Beef and Cabbage Rice Bowls',ingredients:['1 pound beef','2 cups cabbage','1 cup rice'],method:'Stir-fry beef and cabbage and serve over steamed rice.'}
];
const shellAlternatives:Dish[]=[
 {key:'sausage-polenta',title:'Creamy Sausage Polenta',ingredients:['1 cup polenta','1 pound sausage','2 cups stock'],method:'Simmer polenta in stock and top with browned sausage.'},
 {key:'sausage-lasagna',title:'Sausage Spinach Lasagna',ingredients:['6 lasagna sheets','1 pound sausage','2 cups spinach'],method:'Layer lasagna sheets with sausage and spinach and bake.'},
 {key:'ricotta-mushrooms',title:'Spinach Ricotta Stuffed Mushrooms',ingredients:['8 large mushrooms','1 cup ricotta','1 cup spinach'],method:'Fill mushrooms with ricotta and spinach and roast.'},
 {key:'sausage-soup',title:'Sausage White Bean Soup',ingredients:['1 pound sausage','1 can white beans','3 cups broth'],method:'Brown sausage and simmer with white beans and broth.'},
 {key:'ricotta-gnocchi',title:'Pan Fried Ricotta Gnocchi',ingredients:['1 cup ricotta','1 cup flour','2 tablespoons butter'],method:'Shape ricotta and flour into gnocchi, boil, then brown in butter.'}
];
for(const [original,alternatives]of [[peppers,pepperAlternatives],[shells,shellAlternatives]] as const){
 test(`actual provider finds later different dishes after fifteen publisher aliases: ${original.title}`,async()=>{
  const f=fixture([...duplicates(original),...alternatives],[seed(original)]),result=await f.discover();
  assert.ok(result.some(item=>f.key(item.recipe.sourceUrl)===alternatives[0].key),`later distinct relevant dishes must survive early publisher duplicates; returned=${result.length}, loaded=${f.loads.length}, uniqueMeals=${new Set(result.map(item=>f.key(item.recipe.sourceUrl))).size}`);
  assert.equal(new Set(result.map(item=>f.key(item.recipe.sourceUrl))).size,result.length,'one useful representative per equivalent meal');
  assert.equal(result.length,6);assert.equal(f.loads.length,20);assert.equal(f.counts.brave,1);assert.ok(f.counts.planner+f.counts.groups+f.counts.curators<=12);assert.ok(f.counts.bytes<=491520);
 });
}
test('actual provider returns one honest result when twenty sources are the same stuffed-shell meal',async()=>{
 const f=fixture(duplicates(shells,20),[seed(shells)]),result=await f.discover();assert.equal(result.length,1,'do not pad short lists with another publisher of the same meal');assert.equal(f.loads.length,20);assert.equal(f.counts.planner,1);assert.equal(f.counts.groups,1);assert.equal(f.counts.curators,1);
});
test('actual provider preserves unrelated salad interests and genuinely different curries',async()=>{
 const curry:Dish={key:'tomato-curry',title:'Tomato Chicken Curry',ingredients:['2 chicken thighs','1 cup tomatoes','1 tablespoon garam masala'],method:'Simmer chicken in tomatoes and garam masala.'};
 const green:Dish={key:'green-curry',title:'Thai Green Chicken Curry',ingredients:['2 chicken thighs','1 cup coconut milk','1 tablespoon green curry paste'],method:'Simmer chicken in coconut milk with green curry paste.'};
 const lentil:Dish={key:'lentil-curry',title:'Red Lentil Coconut Curry',ingredients:['1 cup red lentils','1 cup coconut milk','1 tablespoon curry powder'],method:'Simmer red lentils in coconut milk with curry powder.'};
 const dishes=[...Array.from({length:15},(_,n)=>({...curry,title:n%2?'Easy Tomato Chicken Curry':curry.title})),green,lentil,salad,pepperAlternatives[0],shellAlternatives[0]];
 const f=fixture(dishes,[seed(curry),seed(salad,1)]),result=await f.discover();
 assert.ok(result.some(item=>f.key(item.recipe.sourceUrl)==='chickpea-salad'),'unrelated seed keeps its own match');
 assert.ok(result.some(item=>f.key(item.recipe.sourceUrl)==='green-curry'));assert.ok(result.some(item=>f.key(item.recipe.sourceUrl)==='lentil-curry'));
 assert.equal(new Set(result.map(item=>f.key(item.recipe.sourceUrl))).size,result.length);
});
function source(title='Observed dish'):SourceRecipe{return {sourceUrl:'https://example.test/source',titles:[title],ingredients:'Observed ingredients 漢😀"\\\n'.repeat(100),method:'Observed cooking method 漢😀"\\\n'.repeat(100),context:'',imageUrl:null,time:null};}
test('24 maximal Unicode previews keep full titles, observed safe prefixes and bounded payloads without URLs',()=>{
 const sources=Array.from({length:24},()=>source('漢'.repeat(160))),prepared=prepareDiversity(sources,'fixture');
 const body=JSON.parse(prepared.body),input=JSON.parse(body.input);assert.equal(input.candidates.length,24);assert.ok(Buffer.byteLength(body.input)<=24576);assert.ok(prepared.bytes<=32768);
 for(let n=0;n<24;n++){const preview=input.candidates[n];assert.equal(preview.index,n);assert.equal(preview.title,sources[n].titles[0]);assert.ok(Buffer.byteLength(JSON.stringify(preview))<=1000);assert.ok(Buffer.byteLength(JSON.stringify(preview.ingredients))<=192);assert.ok(Buffer.byteLength(JSON.stringify(preview.method))<=256);assert.ok(sources[n].ingredients.startsWith(preview.ingredients));assert.ok(preview.ingredients.isWellFormed());assert.ok(sources[n].method.startsWith(preview.method));assert.equal(preview.sourceUrl,undefined);}
 assert.throws(()=>prepareDiversity([],'fixture'),/SEARCH_FAILED/);assert.throws(()=>prepareDiversity([...sources,source()],'fixture'),/SEARCH_FAILED/);
});
test('grouping partitions every actual index exactly once and picks earliest representatives regardless of output order',()=>{
 assert.deepEqual(parseDiversityGroups({groups:[{indices:[3,1]},{indices:[2,0]}]},4),[0,1]);
 assert.equal(parseDiversityGroups({groups:Array.from({length:24},(_,n)=>({indices:[23-n]}))},24).length,10);
 for(const value of [{groups:[]},{groups:[{indices:[]}]},{groups:[{indices:[0,0]}]},{groups:[{indices:[0,2]}]},{groups:[{indices:[0]}]},{groups:[{indices:[0,1.5]}]},{groups:[{indices:[0,1],extra:true}]},{groups:[{indices:[0,1]}],url:'https://evil.test'}])assert.throws(()=>parseDiversityGroups(value,2),/SEARCH_FAILED/);
});
test('grouping uses exactly one trusted tool-free strict call and rejects invalid partitions without fallback',async()=>{
 const prepared=prepareDiversity([source(),source('Different dish')],'fixture');let calls=0;
 const transport:typeof fetch=async(url,init)=>{calls++;assert.equal(String(url),'https://api.openai.com/v1/responses');const body=JSON.parse(String(init?.body));assert.equal(body.store,false);assert.equal(body.tools,undefined);assert.equal(body.max_output_tokens,1200);assert.equal(body.text.format.strict,true);return Response.json(response({groups:[{indices:[1]},{indices:[0]}]}));};
 assert.deepEqual(await groupDiscoveryCandidates(prepared,{apiKey:'fixture',signal:new AbortController().signal,deadlineAt:Date.now()+60000,transport}),[0,1]);assert.equal(calls,1);
 for(const value of [response({groups:[{indices:[0]}]}),response({groups:[{indices:[0,1]}]},'incomplete'),{status:'completed',output:[{type:'message',content:[{type:'refusal'}]}]}])await assert.rejects(groupDiscoveryCandidates(prepared,{apiKey:'fixture',signal:new AbortController().signal,deadlineAt:Date.now()+60000,transport:async()=>Response.json(value)}),/SEARCH_FAILED/);
});
test('grouping retains an ignored-abort transport lease and expired queued work starts no call',async()=>{
 const prepared=prepareDiversity([source()],'fixture'),pool=new BoundedPool(1,0),controller=new AbortController();let finish:(value:Response)=>void=()=>{};
 const pending=groupDiscoveryCandidates(prepared,{apiKey:'fixture',signal:controller.signal,deadlineAt:Date.now()+60000,pool,transport:()=>new Promise(resolve=>{finish=resolve;})});controller.abort(new Error('stop'));await assert.rejects(pending,/stop/);
 await assert.rejects(pool.run(new AbortController().signal,async()=>1),/SEARCH_BUSY/);finish(Response.json(response({groups:[{indices:[0]}]})));await new Promise(resolve=>setImmediate(resolve));assert.equal(await pool.run(new AbortController().signal,async()=>1),1);
 const queuedPool=new BoundedPool(1,1);let release:()=>void=()=>{},now=0,calls=0;const active=queuedPool.run(new AbortController().signal,()=>new Promise<void>(resolve=>{release=resolve;}));
 const queued=groupDiscoveryCandidates(prepared,{apiKey:'fixture',signal:new AbortController().signal,deadlineAt:60000,now:()=>now,pool:queuedPool,transport:async()=>{calls++;return Response.json(response({groups:[{indices:[0]}]}));}});const rejected=assert.rejects(queued,/SEARCH_TIMEOUT/);now=8001;release();await active;await rejected;assert.equal(calls,0);
});
test('grouping cancellation holds its body lease until underlying cancellation settles',async()=>{
 const prepared=prepareDiversity([source()],'fixture'),pool=new BoundedPool(1,0),controller=new AbortController();let finishCancel:()=>void=()=>{},bodyStarted:()=>void=()=>{};
 const started=new Promise<void>(resolve=>{bodyStarted=resolve;});
 const body=new ReadableStream<Uint8Array>({start(c){c.enqueue(new TextEncoder().encode('{"status":'));},pull(){bodyStarted();},cancel(){return new Promise<void>(resolve=>{finishCancel=resolve;});}});
 const pending=groupDiscoveryCandidates(prepared,{apiKey:'fixture',signal:controller.signal,deadlineAt:Date.now()+60000,pool,transport:async()=>new Response(body)});await started;controller.abort(new Error('parent stopped'));await assert.rejects(pending,/parent stopped/);
 await assert.rejects(pool.run(new AbortController().signal,async()=>1),/SEARCH_BUSY/);finishCancel();await new Promise(resolve=>setImmediate(resolve));assert.equal(await pool.run(new AbortController().signal,async()=>1),1);
 const aborted=new AbortController();aborted.abort(new Error('already stopped'));let calls=0;
 await assert.rejects(groupDiscoveryCandidates(prepared,{apiKey:'fixture',signal:aborted.signal,deadlineAt:Date.now()+60000,transport:async()=>{calls++;throw new Error('must not call');}}),/already stopped/);assert.equal(calls,0);
});
test('actual provider observes at most24 attempts across collection expansion before ten final curators',async()=>{
 let loads=0,models=0,observed=0;
 const provider=createDiscoveryProvider({apiKey:'fixture',braveKey:'fixture',loadHtml:async url=>{loads++;return url.endsWith('/collection')?'<main><h1>20 chicken recipes</h1>'+Array.from({length:14},(_,n)=>`<a href="/recipes/child-${n}">Chicken recipe ${n}</a>`).join('')+'</main>':sourceHtml(url);},transport:async(url,init)=>{
  if(String(url).includes('brave.com'))return Response.json({web:{results:[{url:'https://example.test/collection'},...Array.from({length:19},(_,n)=>({url:`https://example.test/dish-${n}`}))]}});
  models++;const body=JSON.parse(String(init?.body)),input=JSON.parse(body.input);
  if(body.text.format.name==='recipe_discovery_plan')return Response.json(response({interests:[{seedId:seed(peppers).id,directions:['savory fillings','baked comfort']}]}));
  if(body.text.format.name==='recipe_discovery_groups'){observed=input.candidates.length;return Response.json(response({groups:input.candidates.map((_:unknown,index:number)=>({indices:[index]}))}));}
  return Response.json(response({accepted:true,title:input.source.titles[0],summary:'Bake chicken.',methodExcerpt:'Coat chicken in breadcrumbs and bake until cooked through.',ingredientExcerpt:'2 chicken breasts',category:'main',seedId:seed(peppers).id,seedExcerpt:peppers.title,reason:'A savoury adjacent meal.'}));
 }});
 const result=await provider.discover([seed(peppers)],{signal:new AbortController().signal,deadlineAt:Date.now()+60000});assert.equal(loads,24);assert.equal(observed,23);assert.equal(models,12);assert.equal(result.length,10);
});
test('malformed grouping in actual provider fails without URL-only fallback or final curator work',async()=>{
 let curators=0,groups=0;
 const provider=createDiscoveryProvider({apiKey:'fixture',braveKey:'fixture',loadHtml:async url=>sourceHtml(url),transport:async(url,init)=>{
  if(String(url).includes('brave.com'))return Response.json({web:{results:[{url:'https://example.test/a'},{url:'https://example.test/b'}]}});
  const body=JSON.parse(String(init?.body));
  if(body.text.format.name==='recipe_discovery_plan')return Response.json(response({interests:[{seedId:seed(peppers).id,directions:['savory fillings','baked comfort']}]}));
  if(body.text.format.name==='recipe_discovery_groups'){groups++;return Response.json(response({groups:[{indices:[0]}]}));}
  curators++;throw new Error('must not curate after missing partition index');
 }});
 await assert.rejects(provider.discover([seed(peppers)],{signal:new AbortController().signal,deadlineAt:Date.now()+60000}),/SEARCH_FAILED/);assert.equal(groups,1);assert.equal(curators,0);
});
test('one absolute55second provider budget bounds late grouping and forbids starting curators',async()=>{
 let now=0,curators=0;
 const provider=createDiscoveryProvider({apiKey:'fixture',braveKey:'fixture',now:()=>now,
  // Deliberately ignores its own deadline to stress the outer absolute guard
  // before the fake clock's timer callback can dispatch.
  loadHtml:async url=>{now=53000;return sourceHtml(url);},transport:async(url,init)=>{
   if(String(url).includes('brave.com'))return Response.json({web:{results:[{url:'https://example.test/a'}]}});
   const body=JSON.parse(String(init?.body));
   if(body.text.format.name==='recipe_discovery_plan')return Response.json(response({interests:[{seedId:seed(peppers).id,directions:['savory fillings','baked comfort']}]}));
   if(body.text.format.name==='recipe_discovery_groups'){now=55001;return Response.json(response({groups:[{indices:[0]}]}));}
   curators++;throw new Error('must not start final curation');
  }});
 await assert.rejects(provider.discover([seed(peppers)],{signal:new AbortController().signal,deadlineAt:60000}),/SEARCH_TIMEOUT/);assert.equal(curators,0);
});
test('a rejected representative never refills its meal group from another publisher',async()=>{
 const f=fixture([...duplicates(shells),...shellAlternatives],[seed(shells)],shells.key),result=await f.discover();
 assert.equal(result.length,5);assert.ok(result.every(item=>f.key(item.recipe.sourceUrl)!==shells.key));assert.equal(f.counts.curators,6,'one attempt per selected group, including the failed slot');
});
test('grouping bounds oversized bodies and removes parent-aborted queued work without a call',async()=>{
 const prepared=prepareDiversity([source()],'fixture');let cancelled=false;
 const body=new ReadableStream<Uint8Array>({start(c){c.enqueue(new Uint8Array(1048577));},cancel(){cancelled=true;}});
 await assert.rejects(groupDiscoveryCandidates(prepared,{apiKey:'fixture',signal:new AbortController().signal,deadlineAt:Date.now()+60000,transport:async()=>new Response(body)}),/SEARCH_FAILED/);assert.equal(cancelled,true);
 const pool=new BoundedPool(1,1),controller=new AbortController();let release:()=>void=()=>{},calls=0;
 const active=pool.run(new AbortController().signal,()=>new Promise<void>(resolve=>{release=resolve;}));
 const queued=groupDiscoveryCandidates(prepared,{apiKey:'fixture',signal:controller.signal,deadlineAt:Date.now()+60000,pool,transport:async()=>{calls++;throw new Error('must not call');}});controller.abort(new Error('queued parent stop'));await assert.rejects(queued,/queued parent stop/);release();await active;assert.equal(calls,0);
});
test('an empty observed pool skips grouping instead of making a padding or fallback call',async()=>{
 for(const unsupported of [false,true]){
  let models=0;
  const provider=createDiscoveryProvider({apiKey:'fixture',braveKey:'fixture',loadHtml:async()=>'<main><h1>Cooking advice</h1>No original recipe.</main>',transport:async(url,init)=>{
   if(String(url).includes('brave.com'))return Response.json({web:{results:unsupported?[{url:'https://example.test/advice'}]:[]}});
   models++;const body=JSON.parse(String(init?.body));assert.equal(body.text.format.name,'recipe_discovery_plan');return Response.json(response({interests:[{seedId:seed(peppers).id,directions:['savory fillings','baked comfort']}]}));
  }});
  assert.deepEqual(await provider.discover([seed(peppers)],{signal:new AbortController().signal,deadlineAt:Date.now()+60000}),[]);assert.equal(models,1);
 }
});
test('absolute provider expiry and parent abort override an already accepted discovery sibling',async()=>{
 for(const abortParent of [false,true]){
  let now=0,finish:()=>void=()=>{},waiting:()=>void=()=>{};const started=new Promise<void>(resolve=>{waiting=resolve;}),controller=new AbortController(),reason=new Error('parent stopped after a result');
  const seeds=[seed(peppers)];
  const provider=createDiscoveryProvider({apiKey:'fixture',braveKey:'fixture',now:()=>now,loadHtml:async url=>{now=53000;return sourceHtml(url);},transport:async(url,init)=>{
   if(String(url).includes('brave.com'))return Response.json({web:{results:[{url:'https://example.test/a'},{url:'https://example.test/b'}]}});
   const body=JSON.parse(String(init?.body));
   if(body.text.format.name==='recipe_discovery_plan')return Response.json(response({interests:[{seedId:seeds[0].id,directions:['savory fillings','baked comfort']}]}));
   if(body.text.format.name==='recipe_discovery_groups')return Response.json(response({groups:[{indices:[0]},{indices:[1]}]}));
   const input=JSON.parse(body.input),value=response({accepted:true,title:input.source.titles[0],summary:'Bake chicken.',methodExcerpt:'Coat chicken in breadcrumbs and bake until cooked through.',ingredientExcerpt:'2 chicken breasts',category:'main',seedId:seeds[0].id,seedExcerpt:peppers.title,reason:'A savoury adjacent dish.'});
   if(input.source.sourceUrl.endsWith('/a'))return Response.json(value);
   waiting();return new Promise<Response>(resolve=>{finish=()=>resolve(Response.json(value));});
  }});
  const pending=provider.discover(seeds,{signal:controller.signal,deadlineAt:60000});await started;await new Promise(resolve=>setImmediate(resolve));
  const rejected=assert.rejects(pending,error=>abortParent?error===reason:error instanceof Error&&error.message==='SEARCH_TIMEOUT');
  if(abortParent)controller.abort(reason);else now=55001;
  finish();await rejected;await new Promise(resolve=>setImmediate(resolve));
 }
});
