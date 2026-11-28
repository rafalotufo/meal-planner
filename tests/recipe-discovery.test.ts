import assert from 'node:assert/strict';
import test from 'node:test';
import { createDiscoveryProvider } from '../lib/recipes/discovery.js';
import { buildDiscoveryQuery, projectDiscoverySeeds } from '../lib/recipes/discovery-planner.js';
import { prepareDiscoveryCuration, curateRecommendation } from '../lib/recipes/curation.js';
import { parseRecipeSource } from '../lib/recipes/source.js';
import { sourceHtml, curated, response } from './recipe-brave-fixtures.js';
const seeds=[{id:'a53f8c90-2345-4789-9234-abcd01234567',recipe:{title:'Fried Wings',summary:'Crispy savoury chicken.',sourceUrl:'https://example.test/wings',imageUrl:null,time:null}},{id:'b53f8c90-2345-4789-9234-abcd01234567',recipe:{title:'Lemon Lentils',summary:'Bright lentil salad.',sourceUrl:'https://example.test/lentils',imageUrl:null,time:null}}];
test('one semantic discovery covers distinct seeds, excludes seeds before fetch and interleaves grounded results',async()=>{
 let brave=0,models=0,loads=0;const inputQueries:string[]=[];
 const provider=createDiscoveryProvider({apiKey:'fixture',braveKey:'fixture',transport:async(url,init)=>{
  if(String(url).includes('api.search.brave.com')){brave++;assert.match(new URL(String(url)).searchParams.get('q')!,/ OR /);return Response.json({web:{results:[{url:seeds[0].recipe.sourceUrl},{url:'https://example.test/new-chicken'},{url:'https://example.test/new-salad'}]}});}
  models++;const body=JSON.parse(String(init?.body)),input=JSON.parse(body.input);inputQueries.push(body.text.format.name);
  if(body.text.format.name==='recipe_discovery_plan')return Response.json(response({interests:seeds.map((seed,n)=>({seedId:seed.id,directions:n?['herb salads','bright legumes']:['crispy chicken','savory bites']}))}));
  if(body.text.format.name==='recipe_discovery_groups')return Response.json(response({groups:input.candidates.map((_:unknown,index:number)=>({indices:[index]}))}));
  const n=input.source.sourceUrl.endsWith('salad')?1:0;
  return Response.json(response(curated({title:n?'Herb salad':'Crispy chicken',seedId:seeds[n].id,seedExcerpt:seeds[n].recipe.title,reason:n?'Bright herbs may suit your lentil salad preference.':'Crisp chicken may suit your wings preference.'})));
 },loadHtml:async(url)=>{loads++;assert.notEqual(url,seeds[0].recipe.sourceUrl);return sourceHtml(url,url.endsWith('salad')?'Herb salad':'Crispy chicken');}});
 const result=await provider.discover(seeds,{signal:new AbortController().signal,deadlineAt:Date.now()+60000});
 assert.equal(brave,1);assert.equal(models,4);assert.equal(loads,2);assert.deepEqual(result.map(item=>item.seedId),seeds.map(seed=>seed.id));assert.equal(result[0].recipe.title,'Crispy chicken');assert.equal('seedId' in result[0].recipe,false);assert.equal(inputQueries.filter(name=>name==='recipe_discovery_plan').length,1);
});
test('six maximal Unicode seeds and source retain actual quoted curation within joint byte ceiling',async()=>{
 const maximal=Array.from({length:6},(_,n)=>({id:`a53f8c90-2345-4789-9234-abcd0123456${n}`,recipe:{...seeds[0].recipe,title:'漢'.repeat(160),summary:'漢😀"\\\n'.repeat(100),ingredientList:{lines:Array(8).fill('ingredient '.repeat(45)),yield:null}}}));
 const parsed=parseRecipeSource(sourceHtml(),'https://recipes.example.com/chicken');assert.equal(parsed.kind,'recipe');if(parsed.kind!=='recipe')throw new Error('fixture');
 const source={...parsed.recipe,ingredients:'2 chicken breasts '.padEnd(6000,'漢'),method:'Coat chicken in breadcrumbs and bake until cooked through. '.padEnd(12000,'漢'),context:'漢'.repeat(4000)};
 const projected=projectDiscoverySeeds(maximal),query=buildDiscoveryQuery(projected,{interests:projected.map(seed=>({seedId:seed.id,directions:['漢'.repeat(32),'語'.repeat(32)]}))});
 const prepared=prepareDiscoveryCuration(source,query,'fixture',projected);assert.ok(prepared);assert.ok(Buffer.byteLength(JSON.parse(prepared.body).input)<=32768);
 const card=await curateRecommendation(source,prepared,{apiKey:'fixture',signal:new AbortController().signal,transport:async()=>Response.json(response(curated({seedId:maximal[0].id,seedExcerpt:'漢'.repeat(20),reason:'A savoury adjacent dish.'})))},maximal);
 assert.equal(card?.recipe.title,'Crispy chicken');assert.deepEqual(card?.recipe.ingredientList,source.ingredientList);
});
test('discovery rejects fabricated seed excerpts, omitted evidence and technical empty outcomes',async()=>{
 const parsed=parseRecipeSource(sourceHtml(),'https://recipes.example.com/chicken');if(parsed.kind!=='recipe')throw new Error('fixture');
 const prepared=prepareDiscoveryCuration(parsed.recipe,'chicken','fixture',projectDiscoverySeeds(seeds))!;
 await assert.rejects(curateRecommendation(parsed.recipe,prepared,{apiKey:'fixture',signal:new AbortController().signal,transport:async()=>Response.json(response(curated({seedId:seeds[0].id,seedExcerpt:'Invented smoky seasoning'})))},seeds),/SEARCH_FAILED/);
 const provider=createDiscoveryProvider({apiKey:'fixture',braveKey:'fixture',transport:async(url)=>String(url).includes('brave.com')?Response.json({web:{results:[{url:'https://example.test/a'}]}}):Response.json(response({interests:seeds.map(seed=>({seedId:seed.id,directions:['crispy chicken','savory vegetables']}))})),loadHtml:async()=>null});
 await assert.rejects(provider.discover(seeds,{signal:new AbortController().signal,deadlineAt:Date.now()+60000}),/SEARCH_FAILED/);
});
test('discovery reserves planner and grouping plus at most ten curators without multiplying searches per seed',async()=>{
 let models=0,brave=0;
 const provider=createDiscoveryProvider({apiKey:'fixture',braveKey:'fixture',transport:async(url,init)=>{
  if(String(url).includes('brave.com')){brave++;return Response.json({web:{results:Array.from({length:20},(_,n)=>({url:`https://example.test/new-${n}`}))}});}
  models++;const body=JSON.parse(String(init?.body)),input=JSON.parse(body.input);
  if(body.text.format.name==='recipe_discovery_groups')return Response.json(response({groups:input.candidates.map((_:unknown,index:number)=>({indices:[index]}))}));
  return Response.json(response(input.source?curated({seedId:seeds[0].id,seedExcerpt:seeds[0].recipe.title}):{interests:seeds.map(seed=>({seedId:seed.id,directions:['crispy chicken','savory vegetables']}))}));
 },loadHtml:async url=>sourceHtml(url)});
 const result=await provider.discover(seeds,{signal:new AbortController().signal,deadlineAt:Date.now()+60000});assert.equal(models,12);assert.equal(brave,1);assert.equal(result.length,10);
});
test('a rejected discovery sibling cannot disguise technical failure, and invalid planner never calls Brave',async()=>{
 let brave=0;
 for(const invalidPlan of [false,true]){
  const provider=createDiscoveryProvider({apiKey:'fixture',braveKey:'fixture',transport:async(url,init)=>{
   if(String(url).includes('brave.com')){brave++;return Response.json({web:{results:[{url:'https://example.test/rejected'},{url:'https://example.test/failed'}]}});}
   const body=JSON.parse(String(init?.body)),input=JSON.parse(body.input);
   if(body.text.format.name==='recipe_discovery_groups')return Response.json(response({groups:input.candidates.map((_:unknown,index:number)=>({indices:[index]}))}));
   return Response.json(response(input.source?curated({accepted:false,title:null,summary:null,methodExcerpt:null,ingredientExcerpt:null,seedId:null,seedExcerpt:null}):invalidPlan?{interests:[]}:{interests:seeds.map(seed=>({seedId:seed.id,directions:['crispy chicken','savory vegetables']}))}));
  },loadHtml:async url=>url.endsWith('failed')?null:sourceHtml(url)});
  await assert.rejects(provider.discover(seeds,{signal:new AbortController().signal,deadlineAt:Date.now()+60000}),/SEARCH_FAILED/);
 }
 assert.equal(brave,1);
});
test('curator cannot use source suffix omitted from the supplied discovery projection',async()=>{
 const parsed=parseRecipeSource(sourceHtml(),'https://recipes.example.com/chicken');if(parsed.kind!=='recipe')throw new Error('fixture');
 const source={...parsed.recipe,method:'漢'.repeat(9000)+'secret omitted suffix'};
 const prepared=prepareDiscoveryCuration(source,'crispy chicken','fixture',projectDiscoverySeeds(seeds))!;
 await assert.rejects(curateRecommendation(source,prepared,{apiKey:'fixture',signal:new AbortController().signal,transport:async()=>Response.json(response(curated({methodExcerpt:'secret omitted suffix',seedId:seeds[0].id,seedExcerpt:seeds[0].recipe.title})))},seeds),/SEARCH_FAILED/);
});
