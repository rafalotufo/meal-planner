import assert from 'node:assert/strict';
import test from 'node:test';
import { projectDiscoverySeeds, buildDiscoveryQuery, planDiscovery } from '../lib/recipes/discovery-planner.js';
import { discoveryQuery } from '../lib/recipes/brave.js';
import { BoundedPool } from '../lib/recipes/concurrency.js';
import { response } from './recipe-brave-fixtures.js';
const seeds=Array.from({length:6},(_,n)=>({id:`a53f8c90-2345-4789-9234-abcd0123456${n}`,recipe:{title:'漢'.repeat(160),summary:'漢😀"\\\n'.repeat(70),sourceUrl:`https://example.test/${n}`,imageUrl:null,time:null,ingredientList:{lines:Array(8).fill('whole observed ingredient 漢😀'),yield:null}}}));
test('seed projection preserves full IDs/titles, Unicode and whole observations within serialized reservations',()=>{
 const projected=projectDiscoverySeeds(seeds);assert.equal(projected.length,6);
 for(let n=0;n<6;n++){assert.equal(projected[n].id,seeds[n].id);assert.equal(projected[n].title,seeds[n].recipe.title);assert.ok(seeds[n].recipe.summary.startsWith(projected[n].summary));assert.ok(projected[n].summary.isWellFormed());assert.ok(Buffer.byteLength(JSON.stringify(projected[n]))<=1000);assert.ok(Buffer.byteLength(JSON.stringify(projected[n].summary))<=256);for(const line of projected[n].ingredientLines)assert.ok(seeds[n].recipe.ingredientList.lines.includes(line));}
 assert.ok(Buffer.byteLength(JSON.stringify({seeds:projected}))<=6144);
 const query=buildDiscoveryQuery(projected,{interests:projected.map(seed=>({seedId:seed.id,directions:['漢'.repeat(32),'語'.repeat(32)]}))});
 assert.equal(discoveryQuery(query),query);assert.equal(query.split(' OR ').length,12);assert.ok(query.length<=512);assert.ok(query.split(/\s+/).length<=59);assert.ok(Buffer.byteLength(JSON.stringify(query))<=1536);assert.equal(query.includes('"'),false);
});
test('planner requires every seed once and rejects URL/operator/injection output without fallback',()=>{
 const projected=projectDiscoverySeeds(seeds.slice(0,2));
 for(const terms of ['https://evil.test','chicken OR beef','x:evil','"chicken"','a '.repeat(7),'\ud800','chicken -spicy','-spicy','chicken - spicy','stir--fry',"chef''s",'rice-',"chef'",'four word search phrase','漢'.repeat(33)])assert.throws(()=>buildDiscoveryQuery(projected,{interests:projected.map(seed=>({seedId:seed.id,directions:[terms,'savory rice']}))}),/SEARCH_FAILED/);
 for(const directions of [['crispy chicken','Crispy chicken'],['Ｃｈｉｃｋｅｎ','Chicken'],['crispy  chicken','crispy chicken'],['rice'],['rice','chicken','beef']])assert.throws(()=>buildDiscoveryQuery(projected,{interests:projected.map(seed=>({seedId:seed.id,directions}))}),/SEARCH_FAILED/);
 for(const interests of [[],[{seedId:projected[0].id,directions:['chicken','rice']}],[{seedId:'foreign',directions:['salad','beans']},{seedId:projected[1].id,directions:['rice','stir-fry']}]])assert.throws(()=>buildDiscoveryQuery(projected,{interests}),/SEARCH_FAILED/);
 assert.match(buildDiscoveryQuery(projected,{interests:projected.map(seed=>({seedId:seed.id,directions:['stir-fry',"chef's vegetables"]}))}),/^stir-fry recipe OR chef's vegetables recipe/);
});
test('one tool-free planner uses trusted endpoint strict schema and parent cancellation',async()=>{
 const projected=projectDiscoverySeeds(seeds.slice(0,2));let calls=0;
 const transport:typeof fetch=async(url,init)=>{calls++;assert.equal(String(url),'https://api.openai.com/v1/responses');const body=JSON.parse(String(init?.body));assert.equal(body.store,false);assert.equal(body.tools,undefined);assert.equal(body.max_output_tokens,1200);assert.equal(body.text.format.strict,true);assert.equal(JSON.parse(body.input).seeds[0].sourceUrl,undefined);return Response.json(response({interests:projected.map(seed=>({seedId:seed.id,directions:['crispy chicken','savory vegetables']}))}));};
 const result=await planDiscovery(projected,{apiKey:'fixture',model:'fixture',signal:new AbortController().signal,deadlineAt:Date.now()+60000,transport});assert.match(result.query,/ OR /);assert.equal(calls,1);
 const controller=new AbortController();controller.abort(new Error('stopped'));await assert.rejects(planDiscovery(projected,{apiKey:'fixture',model:'fixture',signal:controller.signal,deadlineAt:Date.now()+60000,transport}),/stopped/);assert.equal(calls,1);
});
test('aborted planner does not release underlying model lease before transport settles',async()=>{
 const pool=new BoundedPool(1,0),controller=new AbortController();let finish:(value:Response)=>void=()=>{};
 const transport:typeof fetch=()=>new Promise(resolve=>{finish=resolve;});
 const projected=projectDiscoverySeeds(seeds.slice(0,1));
 const pending=planDiscovery(projected,{apiKey:'fixture',model:'fixture',signal:controller.signal,deadlineAt:Date.now()+60000,transport,pool});
 controller.abort(new Error('stop'));await assert.rejects(pending,/stop/);
 await assert.rejects(pool.run(new AbortController().signal,async()=>1),/SEARCH_BUSY/);
 finish(Response.json(response({interests:[{seedId:projected[0].id,directions:['rice','beans']}]})));
 await new Promise(resolve=>setImmediate(resolve));assert.equal(await pool.run(new AbortController().signal,async()=>1),1);
});
test('planner deadline includes queue wait and queued expiry starts no transport',async t=>{
 t.mock.timers.enable({apis:['setTimeout']});
 const pool=new BoundedPool(1,1),controller=new AbortController();let release:()=>void=()=>{},calls=0;
 const active=pool.run(controller.signal,()=>new Promise<void>(resolve=>{release=resolve;}));
 const pending=planDiscovery(projectDiscoverySeeds(seeds.slice(0,1)),{apiKey:'fixture',model:'fixture',signal:new AbortController().signal,deadlineAt:Date.now()+60000,pool,transport:async()=>{calls++;throw new Error('must not start');}});
 const rejected=assert.rejects(pending,/SEARCH_TIMEOUT/);t.mock.timers.tick(8000);await rejected;release();await active;assert.equal(calls,0);
});
test('absolute planner deadline rejects an expired queue lease even before timer dispatch',async()=>{
 let now=0,calls=0,release:()=>void=()=>{};const pool=new BoundedPool(1,1);
 const active=pool.run(new AbortController().signal,()=>new Promise<void>(resolve=>{release=resolve;}));
 const projected=projectDiscoverySeeds(seeds.slice(0,1));
 const pending=planDiscovery(projected,{apiKey:'fixture',model:'fixture',signal:new AbortController().signal,deadlineAt:60000,pool,now:()=>now,transport:async()=>{calls++;return Response.json(response({interests:[{seedId:projected[0].id,directions:['rice','beans']}]}));}});
 const result=assert.rejects(pending,/SEARCH_TIMEOUT/);now=8001;release();await active;await result;assert.equal(calls,0);
});
