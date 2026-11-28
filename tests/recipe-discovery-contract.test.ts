import assert from 'node:assert/strict';
import test from 'node:test';
import { parseDiscoveryIds, parseDiscoveryResponse, readDiscoveryResponse } from '../lib/recipes/discovery-contract.js';
const id = 'a53f8c90-2345-4789-9234-abcd01234567';
const recipe = {title:'Karaage',summary:'Fry seasoned chicken.',sourceUrl:'https://example.test/karaage',imageUrl:null,time:null};
test('discovery selection is one to six unique exact UUIDs',()=>{
 assert.deepEqual(parseDiscoveryIds([id]),[id]);
 for(const value of [[],[id,id],['bad'],Array(7).fill(id),null,'id'])assert.equal(parseDiscoveryIds(value),null);
});
test('discovery validates exact response, original seed order, grounded recipe shape and attribution',()=>{
 const value={seeds:[{id,title:'Wings'}],recommendations:[{recipe,seedId:id,reason:'Crisp savoury chicken.'}]};
 assert.ok(parseDiscoveryResponse(value,[id]));
 for(const bad of [{...value,extra:1},{...value,seeds:[{id,title:'\ud800'}]},{...value,recommendations:[{recipe,seedId:'foreign',reason:'x'}]},{...value,recommendations:[value.recommendations[0],value.recommendations[0]]},{...value,recommendations:[{recipe:{...recipe,seedId:id},seedId:id,reason:'x'}]},{...value,recommendations:[{recipe,seedId:id,reason:'x'.repeat(301)}]}])assert.equal(parseDiscoveryResponse(bad,[id]),null);
 assert.equal(parseDiscoveryResponse(value,['b53f8c90-2345-4789-9234-abcd01234567']),null);
});
test('discovery response reader is bounded, fatal UTF8 and abortable without waiting for cancel',async()=>{
 assert.deepEqual(await readDiscoveryResponse(Response.json({ok:true}),new AbortController().signal),{ok:true});
 await assert.rejects(readDiscoveryResponse(new Response(new Uint8Array(262145)),new AbortController().signal));
 await assert.rejects(readDiscoveryResponse(new Response(Uint8Array.of(255)),new AbortController().signal));
 const controller=new AbortController();let canceled=false;
 const body=new ReadableStream<Uint8Array>({cancel(){canceled=true;return new Promise<void>(()=>{});}});
 const pending=readDiscoveryResponse(new Response(body),controller.signal);controller.abort();
 await assert.rejects(pending);assert.equal(canceled,true);assert.equal(body.locked,false);
});
test('eleven maximum legal snapshots and six maximum titles fit the browser response budget',async()=>{
 const ids=Array.from({length:6},(_,n)=>id.slice(0,-1)+n),seeds=ids.map(id=>({id,title:'漢'.repeat(160)}));
 const recommendations=Array.from({length:11},(_,n)=>({seedId:ids[n%6],reason:'漢'.repeat(300),recipe:{title:'漢'.repeat(160),summary:'漢'.repeat(600),sourceUrl:`https://example.test/${n}/`+'a'.repeat(2000),imageUrl:'https://example.test/'+'b'.repeat(2000),time:{kind:'total',text:'漢'.repeat(80)},ingredientList:{lines:Array(8).fill('\\'.repeat(500)),yield:null}}}));
 const value={seeds,recommendations};assert.ok(parseDiscoveryResponse(value,ids));assert.ok(Buffer.byteLength(JSON.stringify(value))<262144);
 const read=await readDiscoveryResponse(Response.json(value),new AbortController().signal);assert.ok(parseDiscoveryResponse(read,ids));
});
