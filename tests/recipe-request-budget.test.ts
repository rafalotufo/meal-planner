import assert from 'node:assert/strict';
import test from 'node:test';
import { RequestBudget } from '../lib/recipes/request-budget.js';
test('shared request budget caps simultaneous handlers and release is exactly once',()=>{
 const budget=new RequestBudget();const first=budget.acquire(),second=budget.acquire();
 assert.throws(()=>budget.acquire(),/SEARCH_BUSY/);first();first();const third=budget.acquire();assert.throws(()=>budget.acquire(),/SEARCH_BUSY/);second();third();
});
test('rolling accepted reservation excludes invalid work and recovers at minute boundary',()=>{
 let now=0;const budget=new RequestBudget(()=>now);
 const release=budget.acquire();release();
 for(let n=0;n<20;n++){const done=budget.acquire();budget.accept();done();}
 assert.throws(()=>budget.acquire(),/SEARCH_BUSY/);now=60000;const done=budget.acquire();budget.accept();done();
});
