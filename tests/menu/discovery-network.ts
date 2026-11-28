// Explicit test-process preload only; never imported by application code.
import assert from 'node:assert/strict';
import './curation-network.ts';
const fixture=new URL(process.env.CURATION_FIXTURE_ORIGIN??'');
assert.equal(fixture.protocol,'http:');assert.equal(fixture.hostname,'127.0.0.1');
const originalFetch=globalThis.fetch;
globalThis.fetch=async(input,options)=>{
 const url=new URL(typeof input==='string'||input instanceof URL?input:input.url);
 if(url.href==='https://api.openai.com/v1/responses')return originalFetch(new URL('/model',fixture),{...options,headers:{'Content-Type':'application/json'}});
 if(url.origin==='https://api.search.brave.com'){
  assert.equal(url.pathname,'/res/v1/web/search');assert.equal(url.searchParams.get('count'),'20');
  return originalFetch(new URL('/brave',fixture),{signal:options?.signal,redirect:'error'});
 }
 // Google fixture handles its exact endpoints and denies all other external egress.
 return originalFetch(input,options);
};
// Only after native source/provider interception and deny-external transport exist.
process.env.OPENAI_API_KEY='discovery-fixture-only';
process.env.BRAVE_SEARCH_API_KEY='discovery-fixture-only';
