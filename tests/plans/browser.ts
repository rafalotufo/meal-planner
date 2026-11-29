// Owned real Chrome/server/database; only Google transport is a test fixture.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { provisionFamily } from '../../lib/family-store.ts';
import { openChrome } from '../auth/chrome.ts';
import { startServer } from '../auth/server.ts';
import { restrictedMenuDatabase } from '../menu/database.ts';
import { generateDuePlans } from '../../lib/plans/generate.ts';
import { actOnPlan, readPlans } from '../../lib/plans/store.ts';
import { saveMenuRecipe } from '../../lib/menu/store.ts';
import type { MenuRecipe } from '../../lib/menu/types.ts';
import { torontoClock, addDays } from '../../lib/plans/calendar.ts';
const fixture=await restrictedMenuDatabase();
let browser:Awaited<ReturnType<typeof openChrome>>|undefined;
let server:Awaited<ReturnType<typeof startServer>>|undefined;
let db:Awaited<ReturnType<typeof fixture.open>>|undefined;
try{
 browser=await openChrome();server=await startServer({DATABASE_URL:fixture.runtimeUrl,MEAL_PLAN_DRAFT_DAY:'Wednesday'},true);db=await fixture.open();
 await browser.google(server.origin,'test-code');await browser.navigate(server.origin+'/sign-in');await browser.click('button');
 await browser.waitFor("location.pathname === '/' && Boolean(document.querySelector('#recipe-query'))",'verified member home');
 const user=await db.one<{googleSubject:string;email:string}>('SELECT google_subject AS "googleSubject",verified_email AS email FROM app_users LIMIT 1');assert.ok(user);
 const identity={...user,emailVerified:true as const};const allowed=[user.email];
 await browser.recipes(server.origin);
 const liveBrowser=browser;
 async function key(key:string,code:string,windowsVirtualKeyCode:number,modifiers=0){await liveBrowser.send('Input.dispatchKeyEvent',{type:'keyDown',key,code,windowsVirtualKeyCode,modifiers,...(key==='Enter'?{text:'\r',unmodifiedText:'\r'}:{})});await liveBrowser.send('Input.dispatchKeyEvent',{type:'keyUp',key,code,windowsVirtualKeyCode,modifiers});}
 async function openPicker(day:number){await liveBrowser.click(`[data-plan-suggest="${day}"]`);await liveBrowser.waitFor("Boolean(document.querySelector('dialog[open]')) && document.activeElement.id==='swap-search'",'modal opens with search focus');await liveBrowser.waitFor("document.querySelector('dialog [aria-busy]')?.getAttribute('aria-busy')==='false'",'bounded menu load');}
 async function searchPicker(text:string){await liveBrowser.click('#swap-search');await liveBrowser.evaluate("document.querySelector('#swap-search').select()");await liveBrowser.send('Input.insertText',{text});await liveBrowser.waitFor(`document.querySelector('#swap-search').value===${JSON.stringify(text)} && document.querySelector('dialog [aria-busy]')?.getAttribute('aria-busy')==='false'`,'search results settle');}
 async function choose(title:string){await liveBrowser.click(`[data-swap-choice][aria-label=${JSON.stringify(title)}]`);await liveBrowser.waitFor(`document.querySelector('[data-swap-choice][aria-label='+${JSON.stringify(JSON.stringify(title))}+']')?.getAttribute('aria-pressed')==='true'`,'selected recipe');}
 async function menuFixture(mode:string,delay=0){await liveBrowser.evaluate(`(()=>{const original=window.__swapOriginalFetch??window.fetch.bind(window);window.__swapOriginalFetch=original;window.__swapCancelled=false;window.__swapBodyStarted=false;let used=false;window.fetch=async(input,init)=>{const path=new URL(typeof input==='string'?input:input.url,location.href).pathname;if(used||path!=='/api/menu'||(init?.method??'GET')!=='GET')return original(input,init);used=true;const mode=${JSON.stringify(mode)},delay=${delay};if(mode==='status401'||mode==='status403')return new Response('{}',{status:Number(mode.slice(6))});if(mode==='empty')return new Response(JSON.stringify({entries:[],nextCursor:null}),{status:200});if(mode==='malformed')return new Response(JSON.stringify({entries:[{bad:true}],nextCursor:null}),{status:200});if(mode==='oversized'||mode==='utf8')return new Response(new ReadableStream({start(c){c.enqueue(mode==='oversized'?new Uint8Array(1048577):new Uint8Array([255]));},cancel(){window.__swapCancelled=true;}}));const real=await original(input,init);const text=await real.text();if(mode==='lateHeaders'){await new Promise(r=>setTimeout(r,delay));return new Response(text);}return new Response(new ReadableStream({start(c){window.__swapBodyStarted=true;c.enqueue(new TextEncoder().encode(text.slice(0,10)));setTimeout(()=>{try{c.enqueue(new TextEncoder().encode(text.slice(10)));c.close();}catch{}},delay);},cancel(){window.__swapCancelled=true;}}));};})()`);}
 async function restoreFetch(){await liveBrowser.evaluate("if(window.__swapOriginalFetch){window.fetch=window.__swapOriginalFetch;delete window.__swapOriginalFetch;}");}

 await browser.navigate(server.origin+'/plans');await browser.waitFor("Boolean(document.querySelector('#history-week'))");
 for(const width of [320,1440]){
  await browser.viewport(width);
  assert.equal(await browser.evaluate("document.querySelector('#history-week').tagName==='SELECT' && document.querySelector('#history-week').disabled && document.querySelector('#history-week').value==='' && document.querySelector('#history-week').form.querySelector('button').disabled && document.body.innerText.includes('No retained plans are available yet.') && !document.querySelector('input[type=date]')"),true,'truthful empty retained-week controls');
  await browser.evaluate("document.querySelector('#planned-history').scrollIntoView({block:'start'})");await browser.screenshot(`org/reviews/retained-plan-week-dropdown-empty-${width}.png`);
 }

 for(let n=0;n<54;n++)await saveMenuRecipe(db,identity,allowed,{ingredientList: { lines: ['2 cups rice', 'salt to taste'], yield: null }, title:n===53?'Long saved dinner '+ 'hearty'.repeat(23):'Family supper '+n,sourceUrl:'https://example.test/weekly/'+n,imageUrl:n===53?'https://images.recipe-fixture.test/photo.svg':n===52?'https://images.recipe-fixture.test/missing.svg':null,summary:'A saved family dinner.',time:null,category:'main'});
 await db.execute('UPDATE menu_recipes SET ingredient_list=NULL'); // Preserve legacy missing-list plan/browser coverage.
 async function recipeCards(expectedWeek: string, count = 7) {
  assert.equal(await browser!.evaluate(`document.querySelectorAll('article').length===${count} && document.querySelectorAll('article h3').length===${count} && !document.querySelector('article time,article [datetime]')`),true,'actual number of recipe-title cards without date elements');
  assert.equal(await browser!.evaluate("Array.from(document.querySelectorAll('article')).every(card=>!(/Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|\\d{4}-\\d{2}-\\d{2}/.test(card.innerText)))"),true,'recipe cards have no weekday/date assignment labels');
  assert.equal(await browser!.evaluate("(() => { const content=document.querySelector('main').cloneNode(true); content.querySelector('section[aria-labelledby=planned-history]')?.remove(); return !content.querySelector('time,[datetime]') && !/\\d{4}-\\d{2}-\\d{2}/.test(content.textContent); })()"),true,'no numeric dates or date elements outside history controls');
  assert.equal(await browser!.evaluate(`document.querySelector('#history-week')?.value===${JSON.stringify(expectedWeek)}`),true,'history selector retains selected-week context');
  assert.equal(await browser!.evaluate(`new Set(Array.from(document.querySelectorAll('article > a')).map(link=>link.href)).size===${count}`),true,'all displayed recipe URLs distinct');
  assert.equal(await browser!.evaluate(`document.querySelector('main > div > p')?.textContent===${JSON.stringify(`${count} ${count===1?'recipe':'recipes'} for the week`)}`),true,'heading uses actual singular/plural recipe count');
 }
 async function primaryThumbnails(meals: MenuRecipe[]) {
  assert.equal(await browser!.evaluate("document.querySelectorAll('article > [aria-hidden=true]').length"),meals.length,'every planned recipe reserves a thumbnail frame');
  for (const [index,meal] of meals.entries()) {
   const card=`article[data-plan-index="${index}"]`, frame=card+' > [aria-hidden=true]';
   await browser!.evaluate(`document.querySelector(${JSON.stringify(frame)}).scrollIntoView({block:'center'})`);
   if (meal.imageUrl && !meal.imageUrl.endsWith('/missing.svg')) {
    await browser!.waitFor(`(()=>{const image=document.querySelector(${JSON.stringify(frame+' img')});return image?.complete && image.naturalWidth>0;})()`,'primary snapshot photo loaded');
    assert.equal(await browser!.evaluate(`(()=>{const image=document.querySelector(${JSON.stringify(frame+' img')});return image.getAttribute('src')===${JSON.stringify(meal.imageUrl)} && image.getAttribute('loading')==='lazy' && image.getAttribute('referrerpolicy')==='no-referrer' && image.getAttribute('alt')==='' && getComputedStyle(image).objectFit==='cover';})()`),true,'direct decorative lazy no-referrer photo');
   } else {
    await browser!.waitFor(`(()=>{const frame=document.querySelector(${JSON.stringify(frame)});return !frame.querySelector('img') && frame.textContent==='Photo unavailable';})()`,'missing or broken primary photo fallback');
   }
   assert.equal(await browser!.evaluate(`(()=>{const frame=document.querySelector(${JSON.stringify(frame)}),r=frame.getBoundingClientRect();return r.height===128 && r.width>0 && r.left>=0 && r.right<=innerWidth && !frame.querySelector('[tabindex],a,button') && document.querySelector(${JSON.stringify(card+' h3')}).textContent===${JSON.stringify(meal.title)};})()`),true,'stable128px frame and usable recipe title');
  }
  await browser!.evaluate('scrollTo(0,0)');
 }
 const local=torontoClock(new Date());const due=new Date(local.date+'T23:00:00Z');
 await generateDuePlans(db,allowed,local.day,due);
 let view=await readPlans(db,identity,allowed,{},due);const id=view.plan!.id;const week=view.plan!.weekStart;
 // Deterministic owned snapshots: all photo outcomes, independent of weekly hashing.
 const initialMeals=(await db.all<{recipe:MenuRecipe}>("SELECT jsonb_build_object('title',title,'sourceUrl',source_url,'imageUrl',NULL,'summary',summary,'time',NULL) AS recipe FROM menu_recipes WHERE source_url=ANY($1::text[]) ORDER BY source_url",[Array.from({length:7},(_,n)=>'https://example.test/weekly/'+(n+10))])).map(row=>row.recipe);
 assert.equal(initialMeals.length,7);
 initialMeals[0].imageUrl='https://images.recipe-fixture.test/missing.svg';initialMeals[1].imageUrl='https://images.recipe-fixture.test/photo.svg';initialMeals[2].imageUrl='https://images.recipe-fixture.test/missing.svg';
 await db.execute('UPDATE meal_plan_weeks SET meals=$1 WHERE id=$2',[JSON.stringify(initialMeals),id]);

 await browser.navigate(server.origin+'/plans');
 await browser.waitFor("Boolean(document.querySelector('[data-plan-approve]')) && Object.keys(document.querySelector('[data-plan-approve]')).some(k=>k.startsWith('__reactProps$'))",'hydrated weekly controls');
 assert.equal(await browser.evaluate("document.querySelector('main').innerText.includes('Wednesday after 09:00 America/Toronto')"),true,'plan schedule reflects hosted Wednesday configuration');
 assert.equal(await browser.evaluate("document.querySelectorAll('main').length===1 && document.querySelectorAll('h1').length===1 && document.querySelectorAll('article').length===7"),true);
 assert.equal(await browser.evaluate("/away|attendance/i.test(document.querySelector('main').innerText)"),false);
 assert.deepEqual(await browser.evaluate("Array.from(document.querySelectorAll('[data-plan-category] > h2')).map(h=>h.textContent)"),['Main dishes','Sides','Veggies','Unclassified'],'separate category sections preserve legacy snapshots');
 await recipeCards(week);
 await primaryThumbnails(initialMeals);
 for(const width of [320,1440]){await browser.viewport(width);await primaryThumbnails(initialMeals);await browser.screenshot(`org/reviews/weekly-plan-ingredients-draft-${width}.png`);}

 const initialSuggestions=(await db.one<{n:number}>('SELECT count(*) AS n FROM meal_plan_suggestions'))?.n;
 // Keep the successful display snapshot through physical typing and body loading.
 await openPicker(0);await choose('Family supper 50');
 const choiceIds=()=>liveBrowser.evaluate<string[]>("Array.from(document.querySelectorAll('[data-swap-choice]')).map(choice=>choice.getAttribute('data-swap-choice'))");
 const retainedIds=await choiceIds();assert.ok(retainedIds.length>0);
 await menuFixture('lateBody',650);await browser.click('#swap-search');await browser.send('Input.insertText',{text:'F'});await browser.evaluate('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))');
 console.log(`Retained-results baseline: ${retainedIds.length} populated choices; ${ (await choiceIds()).length } choices while typing F.`);
 assert.deepEqual(await choiceIds(),retainedIds,'typing/debounce must retain every displayed choice ID');
 assert.equal(await browser.evaluate("Array.from(document.querySelectorAll('[data-swap-choice],nav[aria-label=\"Recipe search pages\"] button')).every(control=>control.disabled)&&document.querySelector('[data-swap-confirm]').disabled&&!document.querySelector('[aria-pressed=true]')"),true,'retained old actions disabled and selection cleared immediately');
 assert.equal(await browser.evaluate("!document.querySelector('dialog').innerText.includes('Updating')&&document.querySelector('dialog [aria-busy]').getAttribute('aria-busy')==='true'&&document.querySelector('dialog').innerText.includes('Showing previous results for all saved recipes')"),true,'quiet busy state describes the retained snapshot without visible updating copy');
 await browser.send('Input.insertText',{text:'a'});assert.deepEqual(await choiceIds(),retainedIds,'successive typing keeps the same display');await browser.waitFor('window.__swapBodyStarted');assert.deepEqual(await choiceIds(),retainedIds,'fetch headers alone cannot replace the display');assert.equal(await browser.evaluate("document.querySelector('[data-swap-confirm]').disabled"),true);
 await browser.waitFor("document.querySelector('dialog [aria-busy]').getAttribute('aria-busy')==='false'");assert.notDeepEqual(await choiceIds(),retainedIds,'validated latest response atomically replaces the display');assert.equal(await browser.evaluate("!document.querySelector('[aria-pressed=true]')&&Array.from(document.querySelectorAll('[data-swap-choice]')).every(control=>!control.disabled)"),true);await restoreFetch();
 const priorErrorIds=await choiceIds();await menuFixture('malformed');await searchPicker('Family supper 0');assert.deepEqual(await choiceIds(),priorErrorIds,'ordinary error keeps prior successful cards');assert.equal(await browser.evaluate("Boolean(document.querySelector('dialog [role=alert]'))&&Array.from(document.querySelectorAll('[data-swap-choice],nav[aria-label=\"Recipe search pages\"] button')).every(control=>control.disabled)&&document.querySelector('[data-swap-confirm]').disabled"),true);await browser.click('dialog [role=alert] button');await browser.waitFor("document.querySelectorAll('[data-swap-choice]').length===1&&!document.querySelector('dialog [role=alert]')");await restoreFetch();
 for(const mode of ['status401','status403']){await menuFixture(mode);await searchPicker(mode==='status401'?'Family supper':'family SUPPER');assert.equal((await choiceIds()).length,0,'access loss clears confidential retained cards');assert.equal(await browser.evaluate(`Boolean(document.querySelector('dialog a[href="${mode==='status401'?'/sign-in':'/onboarding'}"]'))&&document.querySelector('[data-swap-confirm]').disabled`),true);await browser.click('dialog [role=alert] button');await browser.waitFor("document.querySelectorAll('[data-swap-choice]').length>0&&!document.querySelector('dialog [role=alert]')");await restoreFetch();}
 await browser.click('nav[aria-label="Recipe search pages"] button:last-child');await browser.waitFor("document.querySelector('dialog [aria-busy]').getAttribute('aria-busy')==='false'&&Boolean(document.querySelector('nav[aria-label=\"Recipe search pages\"] button'))");
 await searchPicker('Family supper 0');const lastQuery=browser.requests.filter(url=>new URL(url).pathname==='/api/menu'&&new URL(url).searchParams.get('q')==='Family supper 0').at(-1);assert.ok(lastQuery);assert.equal(new URL(lastQuery).searchParams.has('after'),false,'changed query never reuses the displayed old page cursor');
 await menuFixture('empty');await searchPicker('No titles here');assert.equal((await choiceIds()).length,0,'validated empty success replaces old cards');await restoreFetch();await browser.click('[data-swap-cancel]');

 // Compare physical dialog geometry, including the immediate reset/debounce frame.
 for(const [width,height] of [[320,1000],[768,1000],[1024,1000],[1440,1000],[320,568]]){
  await browser.send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});await openPicker(0);
  const rect=()=>liveBrowser.evaluate<{x:number;y:number;width:number;height:number}>("(()=>{const r=document.querySelector('dialog').getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height};})()");
  const baseline=await rect();let maxDelta=0;
  async function stable(state:string){await liveBrowser.evaluate('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))');const actual=await rect();const delta=Math.max(...(['x','y','width','height'] as const).map(key=>Math.abs(actual[key]-baseline[key])));maxDelta=Math.max(maxDelta,delta);console.log('Modal geometry',JSON.stringify({viewport:[width,height],state,baseline,actual,delta}));assert.equal(delta<=1,true,`stable dialog frame ${width}x${height} ${state}; delta=${delta}`);assert.equal(actual.x>=0&&actual.y>=0&&actual.x+actual.width<=width&&actual.y+actual.height<=height,true,'frame remains viewport bounded');assert.equal(await liveBrowser.evaluate('document.documentElement.scrollWidth<=innerWidth'),true);}
  await stable('populated');await menuFixture('lateBody',650);await browser.click('#swap-search');await browser.send('Input.insertText',{text:'F'});await stable('typing F/debounce');await browser.send('Input.insertText',{text:'a'});await stable('typing Fa/debounce');await browser.waitFor('window.__swapBodyStarted');await stable('loading delayed body');await browser.waitFor("document.querySelector('dialog [aria-busy]').getAttribute('aria-busy')==='false'");await stable('populated matches');await restoreFetch();
  await searchPicker('no such saved title');await stable('no matches');
  await menuFixture('empty');await browser.click('dialog button.underline');await browser.waitFor("document.querySelector('dialog [aria-busy]').getAttribute('aria-busy')==='false' && document.querySelector('#swap-search').value===''");await stable('empty saved page');await restoreFetch();
  await menuFixture('malformed');await searchPicker('F');await stable('load error');await browser.click('dialog [role=alert] button');await browser.waitFor("document.querySelectorAll('[data-swap-choice]').length>0");await stable('retry results');await restoreFetch();
  await browser.click('dialog button.underline');await browser.waitFor("document.querySelector('dialog [aria-busy]').getAttribute('aria-busy')==='false' && document.querySelector('#swap-search').value===''");await choose('Long saved dinner '+ 'hearty'.repeat(23));await stable('long-title selected');await browser.evaluate("document.querySelector('[data-swap-confirm]').scrollIntoView({block:'nearest'})");await stable('selected footer scrolled');assert.equal(await browser.evaluate("(()=>{const r=document.querySelector('[data-swap-confirm]').getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight;})()"),true,'footer reachable');
  console.log(`Stable frame ${width}x${height}: maximum delta ${maxDelta}px`);await browser.click('[data-swap-cancel]');
 }

 await openPicker(0);assert.equal(await browser.evaluate("document.querySelector('[data-swap-confirm]').disabled"),true);
 for(const width of [320,1440]){await browser.viewport(width);assert.equal(await browser.evaluate("(()=>{const r=document.querySelector('dialog').getBoundingClientRect(),c=document.querySelector('[aria-label=\"Close recipe picker\"]').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight&&c.width>=44&&c.height>=44;})()"),true);await browser.screenshot(`org/reviews/weekly-plan-ingredients-swap-picker-browse-${width}.png`);}
 assert.equal(await browser.evaluate("document.querySelector('dialog img')?.getAttribute('referrerpolicy')"),'no-referrer');await browser.waitFor("document.querySelectorAll('dialog img').length===1",'saved image and null/broken fallbacks');
 assert.equal(await browser.evaluate("document.querySelectorAll('dialog img').length"),1);assert.equal(await browser.evaluate("document.querySelector('dialog').innerText.includes('Photo unavailable')"),true);
 await searchPicker('Family supper 0');assert.equal(await browser.evaluate("Boolean(document.querySelector('[data-swap-choice][aria-label=\"Family supper 0\"]'))"),true,'title search reaches beyond first50');await key('Enter','Enter',13);
 await key('Tab','Tab',9);assert.equal(await browser.evaluate("document.activeElement.hasAttribute('data-swap-choice')"),true,'Tab reaches native recipe choice');await key('Enter','Enter',13);await browser.waitFor("document.querySelector('[data-swap-choice]')?.getAttribute('aria-pressed')==='true'",'Enter selects native recipe button without posting');await key('Tab','Tab',9);assert.equal(await browser.evaluate("document.querySelector('dialog').contains(document.activeElement)"),true,'native Tab focus containment');await key('Tab','Tab',9,8);assert.equal(await browser.evaluate("document.querySelector('dialog').contains(document.activeElement)"),true,'native ShiftTab containment');
 await searchPicker('no such saved title');assert.equal(await browser.evaluate("document.querySelector('[data-swap-confirm]').disabled"),true,'query change immediately clears selection');assert.equal(await browser.evaluate("document.querySelector('dialog').innerText.includes('No saved recipe titles match')"),true);
 await browser.click('[data-swap-cancel]');await browser.waitFor("!document.querySelector('dialog[open]') && document.activeElement.hasAttribute('data-plan-suggest')",'cancel returns trigger focus');
 await openPicker(0);await key('Escape','Escape',27);await browser.waitFor("!document.querySelector('dialog[open]')",'Escape dismisses');
 await openPicker(0);await browser.send('Input.dispatchMouseEvent',{type:'mousePressed',x:2,y:2,button:'left',clickCount:1});await browser.send('Input.dispatchMouseEvent',{type:'mouseReleased',x:2,y:2,button:'left',clickCount:1});await browser.waitFor("!document.querySelector('dialog[open]')",'deliberate backdrop dismisses');
 assert.equal((await db.one<{n:number}>('SELECT count(*) AS n FROM meal_plan_suggestions'))?.n,initialSuggestions,'selection/search Enter/dismissals send no mutation');
 for(const mode of ['malformed','oversized','utf8','status401','status403']){await menuFixture(mode);await openPicker(0);await browser.waitFor("Boolean(document.querySelector('dialog [role=alert]'))",'invalid response/access becomes recoverable error');assert.equal(await browser.evaluate("document.querySelector('[data-swap-confirm]').disabled && document.querySelectorAll('[data-swap-choice]').length===0"),true);if(mode==='status401'||mode==='status403')assert.equal(await browser.evaluate(`Boolean(document.querySelector('dialog a[href="${mode==='status401'?'/sign-in':'/onboarding'}"]'))`),true);await browser.click('dialog [role=alert] button');await browser.waitFor("document.querySelectorAll('[data-swap-choice]').length>0",'Retry recovers with real protected HTTP');await browser.click('[data-swap-cancel]');await restoreFetch();}
 for(const mode of ['lateHeaders','lateBody']){await menuFixture(mode,650);await browser.click('[data-plan-suggest="0"]');await browser.waitFor("Boolean(document.querySelector('#swap-search'))",'race modal open');if(mode==='lateBody')await browser.waitFor('window.__swapBodyStarted','fetch resolved while body pending');await searchPicker('Family supper 0');await browser.waitFor("Boolean(document.querySelector('[data-swap-choice][aria-label=\"Family supper 0\"]'))",'new query wins race');await browser.evaluate('new Promise(resolve=>setTimeout(resolve,750))');assert.equal(await browser.evaluate("document.querySelectorAll('[data-swap-choice]').length===1 && document.querySelector('#swap-search').value==='Family supper 0' && !document.querySelector('dialog [role=alert]')"),true,'late success/error/finally cannot overwrite newer query');await browser.click('[data-swap-cancel]');await restoreFetch();}
 await menuFixture('lateBody',650);await browser.click('[data-plan-suggest="0"]');await browser.waitFor('window.__swapBodyStarted');await browser.click('[data-swap-cancel]');await openPicker(1);await searchPicker('Family supper 0');await browser.evaluate('new Promise(resolve=>setTimeout(resolve,750))');assert.equal(await browser.evaluate("document.querySelector('#swap-search').value==='Family supper 0' && document.querySelectorAll('[data-swap-choice]').length===1"),true,'dismiss/reopen gets a fresh instance');await browser.click('[data-swap-cancel]');await restoreFetch();
 await browser.click('[data-plan-approve]');await browser.waitFor("document.querySelector('[data-plan-approve]')?.textContent==='You approved'",'persisted approval');
 assert.equal((await readPlans(db,identity,allowed,{},due)).approvals,1);
 const suggestionsBefore=await db.one<{n:number}>('SELECT count(*) AS n FROM meal_plan_suggestions');
 await openPicker(0);await choose('Long saved dinner '+ 'hearty'.repeat(23));
 for(const width of [320,1440]){await browser.viewport(width);if(width===320)await browser.send('Emulation.setDeviceMetricsOverride',{width,height:568,deviceScaleFactor:1,mobile:false});await browser.evaluate("document.querySelector('[data-swap-confirm]').scrollIntoView({block:'nearest'})");assert.equal(await browser.evaluate("(()=>{const r=document.querySelector('[data-swap-confirm]').getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&document.documentElement.scrollWidth<=innerWidth;})()"),true,'selected long-title footer reachable on short mobile viewport');await browser.screenshot(`org/reviews/weekly-plan-ingredients-swap-picker-selected-${width}.png`);}
 assert.equal((await db.one<{n:number}>('SELECT count(*) AS n FROM meal_plan_suggestions'))?.n,suggestionsBefore?.n,'selection alone never posts');
 await browser.evaluate("(()=>{const original=window.fetch.bind(window);window.__swapOriginalFetch=original;window.__swapPostResolved=false;let used=false;window.fetch=async(input,init)=>{const response=await original(input,init);if(!used&&(init?.method==='POST')&&new URL(input,location.href).pathname.startsWith('/api/plans/')){used=true;window.__swapPostResolved=true;await new Promise(resolve=>setTimeout(resolve,850));}return response;};})()");
 const postRequests=()=>browser!.requests.filter(url=>new URL(url).pathname===`/api/plans/${id}`).length;const beforeDouble=postRequests();
 const point=await browser.evaluate<{x:number;y:number}>("(()=>{const r=document.querySelector('[data-swap-confirm]').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};})()");
 for(const clickCount of [1,2]){await browser.send('Input.dispatchMouseEvent',{type:'mousePressed',...point,button:'left',clickCount});await browser.send('Input.dispatchMouseEvent',{type:'mouseReleased',...point,button:'left',clickCount});}
 await browser.waitFor('window.__swapPostResolved','real POST completed before delayed response');await browser.click('[data-swap-cancel]');await openPicker(1);assert.equal(await browser.evaluate("document.querySelector('[data-swap-confirm]').disabled"),true,'new instance starts unselected while global mutation remains guarded');
 await browser.evaluate('new Promise(resolve=>setTimeout(resolve,950))');assert.equal(await browser.evaluate("Boolean(document.querySelector('dialog[open]')) && document.querySelector('#swap-search').value==='' && !document.querySelector('dialog [role=alert]')"),true,'old mutation completion cannot close/reset/error newer dialog');assert.equal(postRequests()-beforeDouble,1,'rapid repeated confirmation sends one POST');await restoreFetch();
 await choose('Long saved dinner '+ 'hearty'.repeat(23));await browser.click('[data-swap-confirm]');await browser.waitFor("!document.querySelector('dialog[open]') && document.querySelectorAll('[data-plan-accept]').length===2",'two explicit modal suggestions saved');
 view=await readPlans(db,identity,allowed,{},due);const retained=view.suggestions.find(suggestion=>suggestion.day===1)!;assert.ok(retained);
 await browser.click('[data-plan-accept]');await browser.waitFor("document.body.innerText.includes('revision 2') && document.querySelector('[data-plan-approve]')?.textContent==='Looks good'",'accepted swap clears approvals');
 assert.equal((await readPlans(db,identity,allowed,{},due)).approvals,0);
 await primaryThumbnails((await readPlans(db,identity,allowed,{},due)).plan!.meals); // Previously broken slot0 now loads the accepted valid image.
 await browser.waitFor("document.querySelectorAll('[data-plan-accept]').length===1 && Boolean(document.querySelector('article[data-plan-index=\"1\"] [data-plan-accept]'))",'other recipe suggestion survives accepted swap');
 assert.deepEqual((await readPlans(db,identity,allowed,{},due)).suggestions,[retained]);
 for(const width of [320,1440]){await browser.viewport(width);await browser.screenshot(`org/reviews/weekly-plan-ingredients-swap-${width}.png`);}
 await browser.click('article[data-plan-index=\"1\"] [data-plan-accept]');await browser.waitFor("document.querySelector('[role=alert]')?.textContent.includes('already in this plan')",'duplicate acceptance blocked with useful reject guidance');
 assert.deepEqual((await readPlans(db,identity,allowed,{},due)).suggestions,[retained]);
 await browser.click('article[data-plan-index=\"1\"] [data-plan-reject]');await browser.waitFor("!document.querySelector('[data-plan-accept]')",'retained conflicting suggestion remains rejectable');
 await openPicker(1);await choose('Family supper 52');await browser.click('[data-swap-confirm]');await browser.waitFor("!document.querySelector('dialog[open]') && Boolean(document.querySelector('article[data-plan-index=\"1\"] [data-plan-accept]'))",'distinct modal suggestion saved');
 await browser.click('article[data-plan-index=\"1\"] [data-plan-accept]');await browser.waitFor("document.body.innerText.includes('revision 3') && !document.querySelector('[data-plan-accept]')",'distinct replacement accepted through real HTTP');
 await recipeCards(week);
 await primaryThumbnails((await readPlans(db,identity,allowed,{},due)).plan!.meals); // Accepted404 replacement settles to fallback.
 // An open picker captures revision3 while another device accepts a real swap.
 await openPicker(0);await choose('Family supper 50');
 view=await readPlans(db,identity,allowed,{},due);const replacement=view.menu.entries.find(entry=>!view.plan!.meals.some(meal=>meal.sourceUrl===entry.recipe.sourceUrl))!;
 await actOnPlan(db,identity,allowed,id,{action:'suggest',revision:3,day:1,menuRecipeId:replacement.id},due);
 view=await readPlans(db,identity,allowed,{},due);await actOnPlan(db,identity,allowed,id,{action:'accept',revision:3,suggestionId:view.suggestions[0].id},due);
 await browser.click('[data-swap-confirm]');await browser.waitFor("document.querySelector('dialog [role=alert]')?.textContent.includes('Refresh')",'captured stale picker revision gets409 and remains open');
 await browser.click('dialog [role=alert] button');await browser.waitFor("!document.querySelector('dialog[open]') && document.body.innerText.includes('revision 4')",'picker recovery refreshes current revision');
 // Legacy menuAfter does not constrain the modal: newest and older pages use full-menu GET.
 view=await readPlans(db,identity,allowed,{},due);assert.ok(view.menu.nextCursor);
 await browser.navigate(server.origin+'/plans?week='+week+'&menuAfter='+encodeURIComponent(view.menu.nextCursor));await openPicker(0);
 assert.equal(await browser.evaluate("Boolean(document.querySelector('[data-swap-choice][aria-label=\"Family supper 49\"]'))"),true,'modal starts newest independently of legacy server menu cursor');
 await browser.click('nav[aria-label="Recipe search pages"] button:last-child');await browser.waitFor("Boolean(document.querySelector('nav[aria-label=\"Recipe search pages\"] button')) && document.querySelectorAll('[data-swap-choice]').length <= 4",'modal older saved dinner choices');
 assert.equal(await browser.evaluate('new URL(location.href).searchParams.get("week")'),week);await browser.click('[data-swap-cancel]');
 assert.equal(await browser.evaluate("Boolean(document.querySelector('[data-plan-ingredients]'))"),false,'draft does not expose confirmed ingredients');
 const ingredients={lines:['2 cups rice','salt to taste','<img src=x onerror=alert(1)>','Long '+ 'ingredient'.repeat(45)],yield:'4 servings'};
 const beforeConfirm=(await readPlans(db,identity,allowed,{week},due)).plan!;
 await db.execute('UPDATE menu_recipes SET ingredient_list=$2 WHERE family_id=(SELECT family_id FROM app_users LIMIT 1) AND source_url=$1',[beforeConfirm.meals[0].sourceUrl,JSON.stringify(ingredients)]);
 await browser.click('[data-plan-finalize]');await browser.waitFor("Boolean(document.querySelector('[data-plan-confirm]'))",'inline final confirmation');
 assert.equal(await browser.evaluate("document.body.innerText.includes('Later edits are unavailable')"),true);
 await browser.click('[data-plan-confirm]');await browser.waitFor("document.body.innerText.includes('Final · Planned meals') && !document.querySelector('[data-plan-finalize]')",'confirmed immutable week');
 await browser.navigate(server.origin+'/plans?week='+week);await browser.waitFor("document.body.innerText.includes('Final · Planned meals')",'final survives reload');
 assert.equal((await readPlans(db,identity,allowed,{week},due)).plan?.status,'final');
 assert.equal(await browser.evaluate("document.querySelector('[data-plan-ingredients]')?.textContent.includes('2 cups rice') && document.querySelector('[data-plan-ingredients]')?.textContent.includes('Published yield: 4 servings') && !document.querySelector('[data-plan-ingredients] img')"),true,'confirmed grouped list preserves quantities/yield and escapes hostile text');
 assert.equal(await browser.evaluate("document.querySelectorAll('[data-ingredient-recipe]').length === document.querySelectorAll('article').length && document.querySelector('[data-plan-ingredients]').textContent.includes('Ingredients unavailable for this recipe')"),true,'unavailable recipes remain visible');
 for(const width of [320,1440]){await browser.viewport(width);await browser.evaluate("document.querySelector('[data-plan-ingredients]').scrollIntoView({block:'start'})");assert.equal(await browser.evaluate('document.documentElement.scrollWidth<=innerWidth'),true);await browser.screenshot(`org/reviews/weekly-plan-ingredients-list-${width}.png`);}

 await recipeCards(week);
 for(const width of [320,1440]){await browser.viewport(width);await primaryThumbnails((await readPlans(db,identity,allowed,{week},due)).plan!.meals);await browser.screenshot(`org/reviews/weekly-plan-ingredients-final-${width}.png`);}
 // Genuine retained planned history created only in this owned fixture/process.
 const pastDate=addDays(local.date,-70);const past=new Date(pastDate+'T23:00:00Z');await generateDuePlans(db,allowed,torontoClock(past).day,past);
 const old=(await db.one<{id:string;week:string}>('SELECT id,week_start::text AS week FROM meal_plan_weeks WHERE week_start<$1::date ORDER BY week_start LIMIT 1',[week]))!;
 await actOnPlan(db,identity,allowed,old.id,{action:'finalize',revision:1},past);
 const historical=initialMeals.map(meal=>({...meal,category:null}));const legacy=[historical[0],historical[0],historical[1],historical[2],historical[2],historical[3],historical[0]];await db.execute('UPDATE meal_plan_weeks SET meals=$1 WHERE id=$2',[JSON.stringify(legacy),old.id]);
 await db.execute('DELETE FROM menu_recipes WHERE source_url=ANY($1::text[])',[historical.map(meal=>meal.sourceUrl)]);
 await browser.navigate(server.origin+'/plans');await browser.waitFor(`Boolean(document.querySelector('a[href="/plans?week=${old.week}"]'))`,'finalized history link');
 await browser.click(`a[href="/plans?week=${old.week}"]`);await browser.waitFor(`location.search.includes('${old.week}') && document.querySelectorAll('article').length===4`,'retained planned history');
 assert.equal(await browser.evaluate("Boolean(document.querySelector('[data-plan-suggest]'))"),false);
 await recipeCards(old.week,4);
 await primaryThumbnails([historical[0],historical[1],historical[2],historical[3]]);
 assert.equal(await browser.evaluate("document.querySelector('[role=note]')?.textContent.includes('original 7 entries')"),true,'honest legacy final display note');
 assert.deepEqual((await db.one<{meals:unknown}>('SELECT meals FROM meal_plan_weeks WHERE id=$1',[old.id]))?.meals,legacy,'legacy raw history unchanged by display');
 for(const width of [320,1440]){await browser.viewport(width);await primaryThumbnails([historical[0],historical[1],historical[2],historical[3]]);await browser.evaluate("document.querySelector('[data-plan-category=unclassified]').scrollIntoView({block:'start'})");await browser.screenshot(`org/reviews/weekly-plan-ingredients-history-${width}.png`);}
 await browser.click('#history-week');await browser.send('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});await browser.send('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
 assert.equal(await browser.evaluate("document.activeElement.matches(':focus-visible')"),true,'native keyboard focus remains visible');
 for(const [index,count] of [1,2,6,7].entries()){
  await db.execute('DELETE FROM menu_recipes');for(let n=0;n<count;n++)await saveMenuRecipe(db,identity,allowed,{ingredientList: { lines: ['2 cups rice', 'salt to taste'], yield: null }, title:'Small-menu recipe '+n,sourceUrl:'https://example.test/small/'+n,imageUrl:null,summary:'Distinct saved recipe.',time:null,category:n<4?'main':n<6?'side':'veggie'});
  const clock=new Date(addDays(local.date,7*(index+1))+'T23:00:00Z');await generateDuePlans(db,allowed,torontoClock(clock).day,clock);const small=(await readPlans(db,identity,allowed,{},clock)).plan!;
  await browser.navigate(server.origin+'/plans?week='+small.weekStart);await browser.waitFor(`document.querySelectorAll('article').length===${count} && Boolean(document.querySelector('[data-plan-finalize]'))`,'variable-card plan');await recipeCards(small.weekStart,count);await primaryThumbnails(small.meals);
  assert.deepEqual(await browser.evaluate("Array.from(document.querySelectorAll('[data-plan-category]')).map(section=>section.querySelectorAll('article').length)"),[Math.min(count,4),Math.min(Math.max(count-4,0),2),Math.max(count-6,0)],'short category pools retain honest separate counts');
  assert.equal(await browser.evaluate("document.querySelector('main').textContent.includes('Current target: 4') && document.querySelector('main').textContent.includes('Save or classify more')"),true,'partial plan explains current target and Menu recovery');
  for(const width of [320,1440]){await browser.viewport(width);if(count===1||count===6)await browser.screenshot(`org/reviews/weekly-plan-ingredients-small-${count}-${width}.png`);}
  await openPicker(0);assert.equal(await browser.evaluate("document.querySelector('dialog').innerText.includes('already in your plan') && document.querySelector('[data-swap-confirm]').disabled"),true,'all-planned menu still opens meaningful picker');await browser.click('[data-swap-cancel]');
  await browser.click('[data-plan-finalize]');await browser.waitFor("Boolean(document.querySelector('[data-plan-confirm]'))",'variable-count confirmation');assert.equal(await browser.evaluate(`document.querySelector('#confirm-warning').textContent.includes(${JSON.stringify('Confirm '+count+' planned '+(count===1?'recipe':'recipes')+'?')})`),true,'confirmation count accurate');
  await browser.click('section[aria-label="Confirm planned meals"] button:last-child');
 }
 // New generated composition, with category reads beyond unrelated saves and an actual eighth-slot swap.
 await db.execute('DELETE FROM menu_recipes');
 const extras=[];
 for(const category of ['side','veggie','main'] as const)for(let n=0;n<(category==='main'?54:3);n++)extras.push(await saveMenuRecipe(db,identity,allowed,{ingredientList: { lines: ['2 cups rice', 'salt to taste'], yield: null }, title:`Classified ${category} ${n}`,sourceUrl:`https://example.test/classified/${category}/${n}`,imageUrl:null,summary:'A classified saved recipe.',time:null,category}));
 const fullClock=new Date(addDays(local.date,42)+'T23:00:00Z');
 await generateDuePlans(db,allowed,torontoClock(fullClock).day,fullClock);
 const full=(await readPlans(db,identity,allowed,{},fullClock)).plan!;
 assert.equal(full.meals.length,8);assert.deepEqual(full.meals.map(meal=>meal.category),['main','main','main','main','side','side','veggie','veggie']);
 await browser.navigate(server.origin+'/plans?week='+full.weekStart);await browser.waitFor("document.querySelectorAll('article').length===8 && Boolean(document.querySelector('[data-plan-suggest=\"7\"]'))",'full classified plan and eighth global index');
 assert.deepEqual(await browser.evaluate("Array.from(document.querySelectorAll('[data-plan-category]')).map(section=>({category:section.getAttribute('data-plan-category'),title:section.querySelector('h2').textContent,count:section.querySelectorAll('article').length}))"),[{category:'main',title:'Main dishes',count:4},{category:'side',title:'Sides',count:2},{category:'veggie',title:'Veggies',count:2}]);
 await recipeCards(full.weekStart,8);await primaryThumbnails(full.meals);
 for(const width of [320,1440]){await browser.viewport(width);await browser.evaluate('scrollTo(0,0)');await browser.screenshot(`org/reviews/weekly-plan-ingredients-full-${width}.png`);await browser.evaluate("document.querySelector('[data-plan-category=veggie]').scrollIntoView({block:'start'})");await browser.screenshot(`org/reviews/weekly-plan-ingredients-veggies-${width}.png`);}
 await browser.click('[data-plan-approve]');await browser.waitFor("document.querySelector('[data-plan-approve]')?.textContent==='You approved'",'full plan approval saved');
 const veggieReplacement=extras.find(result=>result.entry.recipe.category==='veggie'&&!full.meals.some(meal=>meal.sourceUrl===result.entry.recipe.sourceUrl))!.entry;
 await openPicker(7);
 assert.equal(await browser.evaluate("document.querySelector('#swap-context').textContent.includes('Veggie')"),true,'picker explains required slot category');
 assert.equal(await browser.evaluate("document.querySelectorAll('[data-swap-choice]').length"),1,'server category filtering sees veggie beyond54newer mains');
 await searchPicker(veggieReplacement.recipe.title);
 const filteredRequest=browser.requests.filter(value=>{const url=new URL(value);return url.pathname==='/api/menu'&&url.searchParams.get('q')===veggieReplacement.recipe.title;}).at(-1);assert.ok(filteredRequest);assert.equal(new URL(filteredRequest).searchParams.get('category'),'veggie','search retains slot category');
 await choose(veggieReplacement.recipe.title);await browser.click('[data-swap-confirm]');await browser.waitFor("Boolean(document.querySelector('article[data-plan-index=\"7\"] [data-plan-accept]')) && !document.querySelector('dialog[open]')",'eighth global slot suggestion saved');
 await browser.click('article[data-plan-index="7"] [data-plan-accept]');await browser.waitFor("document.body.innerText.includes('revision 2') && document.querySelector('[data-plan-approve]')?.textContent==='Looks good'",'eighth slot accepted and approval reset');
 const acceptedFull=await readPlans(db,identity,allowed,{week:full.weekStart},fullClock);assert.equal(acceptedFull.plan!.meals[7].sourceUrl,veggieReplacement.recipe.sourceUrl);assert.equal(acceptedFull.approvals,0);assert.deepEqual(acceptedFull.plan!.meals.map(meal=>meal.category),full.meals.map(meal=>meal.category));
 await browser.click('[data-plan-approve]');await browser.waitFor("document.querySelector('[data-plan-approve]')?.textContent==='You approved'",'classified revision reapproved');
 // All retained weeks, including drafts and weeks beyond the12recent history links.
 const family=await db.one<{id:string}>('SELECT family_id AS id FROM app_users WHERE google_subject=$1',[identity.googleSubject]);assert.ok(family);
 const olderWeeks=Array.from({length:15},(_,n)=>addDays(week,-7*(n+20)));
 for(const [index,oldWeek] of olderWeeks.entries())await db.execute('INSERT INTO meal_plan_weeks (id,family_id,week_start,revision,status,meals,created_at,finalized_at) VALUES ($1,$2,$3,1,$4,$5,1,$6)',[randomUUID(),family.id,oldWeek,index===14?'draft':'final',JSON.stringify([initialMeals[0]]),index===14?null:2]);
 const otherIdentity={googleSubject:'dropdown-foreign',email:'dropdown.foreign@gmail.com',emailVerified:true as const};
 const otherMember=await provisionFamily(db,otherIdentity,[otherIdentity.email],false);assert.ok(otherMember);
 const foreignWeek=addDays(full.weekStart,700),missingWeek=addDays(full.weekStart,707);
 await db.execute('INSERT INTO meal_plan_weeks (id,family_id,week_start,revision,status,meals,created_at) VALUES ($1,$2,$3,1,\'draft\',$4,1)',[randomUUID(),otherMember.familyId,foreignWeek,JSON.stringify([initialMeals[0]])]);
 const expectedWeeks=(await readPlans(db,identity,allowed,{},due)).availableWeeks;
 const oldest=expectedWeeks.at(-1)!;
 for(const width of [320,1440]){
  await browser.navigate(server.origin+'/plans?week='+missingWeek);await browser.waitFor("Boolean(document.querySelector('#history-week'))");await browser.viewport(width);
  assert.equal(await browser.evaluate("document.querySelector('#history-week').value==='' && document.querySelector('#history-week option:checked').textContent==='Choose a retained week' && !document.querySelector('#history-week').disabled"),true,'missing requested week requires real choice');
  assert.deepEqual(await browser.evaluate("Array.from(document.querySelectorAll('#history-week option')).map(option=>option.value).filter(Boolean)"),expectedWeeks);
  assert.equal(await browser.evaluate(`!document.querySelector('#history-week option[value="${foreignWeek}"]') && !document.querySelector('#history-week option[value="${missingWeek}"]') && document.querySelector('label[for=history-week]').textContent==='Open a retained week (Sunday)' && document.querySelector('#history-week').form.method==='get'`),true,'labelled family-bound native GET select');
  await browser.send('Page.bringToFront');await browser.evaluate("document.querySelector('#history-week').focus()");
  for(const text of `Week of ${oldest}`){await browser.send('Input.dispatchKeyEvent',{type:'keyDown',key:text,text,unmodifiedText:text,windowsVirtualKeyCode:text.toUpperCase().charCodeAt(0)});await browser.send('Input.dispatchKeyEvent',{type:'keyUp',key:text,windowsVirtualKeyCode:text.toUpperCase().charCodeAt(0)});}
  assert.equal(await browser.evaluate("document.querySelector('#history-week').value"),oldest,'native keyboard reaches oldest retained draft beyond12');
  await key('Tab','Tab',9);assert.equal(await browser.evaluate("document.activeElement.textContent"),'Open week');await key('Enter','Enter',13);
  await browser.waitFor(`location.search==='?week=${oldest}' && document.querySelector('#history-week')?.value==='${oldest}' && document.querySelectorAll('article').length===1`,'keyboard GET opens retained plan');
  assert.equal(await browser.evaluate(`!document.querySelector('nav[aria-label="Recent planned weeks"] a[href="/plans?week=${oldest}"]')`),true,'old draft independent of limited final-history links');
  await browser.evaluate("document.querySelector('#history-week').focus()");
  await browser.evaluate("document.querySelector('#history-week').scrollIntoView({block:'center'})");
  await browser.waitFor("(()=>{const el=document.querySelector('#history-week'),r=el.getBoundingClientRect();return document.activeElement===el && getComputedStyle(el).outlineStyle!=='none' && r.height>=44 && r.left>=0 && r.right<=innerWidth && r.top>=0 && r.bottom<=innerHeight && document.documentElement.scrollWidth<=innerWidth;})()",'retained week focus and layout settle after navigation');
  assert.equal(await browser.evaluate("(()=>{const el=document.querySelector('#history-week'),r=el.getBoundingClientRect();return document.activeElement===el && getComputedStyle(el).outlineStyle!=='none' && r.height>=44 && r.left>=0 && r.right<=innerWidth && document.documentElement.scrollWidth<=innerWidth;})()"),true,'visible focus and44px bounded control');
  await browser.screenshot(`org/reviews/retained-plan-week-dropdown-populated-${width}.png`);
 }
 console.log('Retained week dropdown Chrome320/1440: empty/missing states, complete sorted own-family draft/final choices beyond12, native keyboard oldest selection and explicit GET, selected plan, visible focus and no overflow passed.');
 console.log('Classified planning Chrome320/1440: generated4/2/2, separate semantic groups, current-target shortage guidance, legacy Unclassified, filtered source beyond54mains, real slot7 suggest/accept and approval reset passed.');
 assert.deepEqual(browser.errors.filter(error=>!/Failed to load resource: the server responded with a status of (401|403|404|409|503)\b/.test(error)),[]);
 console.log('Primary plan thumbnails: valid/null/404 snapshots,128px frames, lazy/no-referrer/decorative images, accepted broken-to-valid and404 replacements, draft/final/history320/1440 passed.');
 console.log('Searchable modal: full-menu search/paging, thumbnails/fallback, native keyboard selection/focus/dismissal, explicit single POST, bounded/invalid UTF8 payloads, retry/access, pre-header/post-fetch-body supersession, close/reopen GET and mutation races, captured stale409 recovery passed.');
 console.log('Chrome320/1440: seven dinners, labels/focus/no overflow, unique1/2/6/7 counts, real approve/two-card suggest/accept/retain/duplicate409/reject/distinct/reset, stale conflict refresh, paged menu, confirmation, immutable retained history passed.');
}catch(error){if(browser)console.error('Weekly browser diagnostic:',await browser.evaluate("({feedback:document.querySelector('[role=alert],[role=status]')?.textContent,active:document.activeElement?.outerHTML?.slice(0,300),selection:document.querySelector('#swap-0')?.value})"));throw error;}finally{if(browser)await browser.evaluate("if(window.__swapOriginalFetch)window.fetch=window.__swapOriginalFetch;").catch(()=>{});await browser?.close();await server?.stop();await db?.close();await fixture.cleanup();}
