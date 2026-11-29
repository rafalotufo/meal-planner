// Real Chrome and owned native PostgreSQL; recommendation responses are UI fixtures.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { openChrome } from '../auth/chrome.ts';
import { startServer } from '../auth/server.ts';
import { restrictedMenuDatabase } from './database.ts';

const fixture = await restrictedMenuDatabase();
let browser: Awaited<ReturnType<typeof openChrome>> | undefined;
let server: Awaited<ReturnType<typeof startServer>> | undefined;
let owner: Awaited<ReturnType<typeof fixture.open>> | undefined;
let failed = false;
try {
  browser = await openChrome();
  server = await startServer({ DATABASE_URL: fixture.runtimeUrl }, true, false, process.env.MENU_TEST_BUILD_DIRECTORY);
  await browser.google(server.origin, 'test-code');
  await browser.recipes(server.origin);
  await browser.navigate(`${server.origin}/sign-in`);
  await browser.click('button');
  await browser.waitFor("location.pathname === '/' && Boolean(document.querySelector('#recipe-query'))", 'member home');
  const ingredientLines = [['4 bell peppers','1 pound beef','1 cup tomato sauce'],['1 cup arborio rice','1 cup mushrooms','2 cups stock'],['12 jumbo pasta shells','1 pound Italian sausage','1 cup ricotta','1 cup marinara'],['4 carrots','1 tablespoon olive oil'],['1 pound pasta','2 cups tomatoes'],['1 can chickpeas','2 cups broth'],['1 baguette','2 cloves garlic','2 tablespoons butter']];
  const recipes = ['Sloppy Joe Stuffed Peppers', 'Mushroom Risotto', 'Italian Sausage & Ricotta Stuffed Shells', 'Roasted Carrots', 'Tomato Pasta', 'Chickpea Stew', 'Garlic Bread'].map((title, index) => ({ title, sourceUrl: `https://example.test/discovery-seed-${index}`, imageUrl: null, summary: `${title} prepared for a family meal.`, time: null, ingredientList: {lines:ingredientLines[index],yield:'4 servings'} }));
  assert.deepEqual(await browser.evaluate(`Promise.all(${JSON.stringify(recipes)}.map(async recipe => (await fetch('/api/menu',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(recipe)})).status))`), Array(7).fill(200));
  await browser.navigate(`${server.origin}/menu`);
  await browser.waitFor("document.querySelectorAll('[data-menu-entry]').length === 7", 'saved seeds');
  const discoveryRequests = () => browser!.requests.filter(url => new URL(url).search === '?discover=recipes').length;
  assert.equal(await browser.evaluate("document.querySelectorAll('[data-discovery-checkbox]').length"), 0, 'ordinary menu has no checkboxes');
  assert.equal(await browser.evaluate("Boolean(document.querySelector('[data-start-discovery]'))"), true, 'menu offers explicit discovery');
  await browser.click('[data-start-discovery]');
  await browser.waitFor("document.querySelectorAll('[data-discovery-checkbox]').length === 7", 'selection mode checkboxes');
  assert.equal(await browser.evaluate("document.activeElement.hasAttribute('data-discovery-checkbox')"), true, 'activation focuses a native checkbox');
  const accessibility = await browser.send<{nodes:{role?:{value:string};name?:{value:string}}[]}>('Accessibility.getFullAXTree');
  assert.ok(accessibility.nodes.some(node => node.role?.value === 'checkbox' && node.name?.value === 'Select Sloppy Joe Stuffed Peppers'), 'native checkbox has recipe-specific accessible name');
  for (const type of ['keyDown', 'keyUp']) await browser.send('Input.dispatchKeyEvent', {type,key:' ',code:'Space',windowsVirtualKeyCode:32});
  assert.equal(await browser.evaluate("document.querySelectorAll('[data-discovery-checkbox]:checked').length"), 1, 'Space toggles the focused checkbox');
  assert.equal(await browser.evaluate("document.activeElement.matches(':focus-visible')"), true, 'keyboard checkbox focus stays visible');
  for (const type of ['keyDown', 'keyUp']) await browser.send('Input.dispatchKeyEvent', {type,key:' ',code:'Space',windowsVirtualKeyCode:32});
  assert.equal(await browser.evaluate("document.querySelector('[data-find-discovery]').disabled"), true, 'empty selection cannot submit');
  assert.equal(await browser.evaluate("Boolean(document.querySelector('#recipe-url'))"), false, 'selection focuses on saved recipes');
  assert.equal(await browser.evaluate("document.querySelectorAll('[data-remove-recipe],[data-category-select]').length"), 0, 'selection has no editing controls');
  assert.equal(await browser.evaluate("Boolean(document.querySelector('nav[aria-label=\"Menu pages\"]'))"), false, 'page navigation is hidden while choosing');
  assert.equal(await browser.evaluate("Boolean(document.querySelector('[data-discovery-instructions]').compareDocumentPosition(document.querySelector('[data-discovery-actions]')) & Node.DOCUMENT_POSITION_FOLLOWING) && Boolean(document.querySelector('[data-discovery-actions]').compareDocumentPosition(document.querySelector('[data-menu-entry]')) & Node.DOCUMENT_POSITION_FOLLOWING)"), true, 'instructions, actions and cards follow required DOM order');
  for (let index = 0; index < 6; index++) await browser.click(`[data-menu-entry]:nth-child(${index + 1}) [data-discovery-checkbox]`);
  assert.equal(await browser.evaluate("document.querySelectorAll('[data-discovery-checkbox]:checked').length"), 6);
  assert.equal(await browser.evaluate("document.querySelectorAll('[data-discovery-checkbox]:disabled').length"), 1, 'seventh recipe is unavailable at the six-recipe cap');
  await browser.click('[data-cancel-discovery]');
  await browser.waitFor("Boolean(document.querySelector('[data-start-discovery]')) && !document.querySelector('[data-discovery-checkbox]')", 'cancel restores menu');
  assert.equal(await browser.evaluate("document.activeElement.hasAttribute('data-start-discovery')"), true, 'cancel restores focus');
  await browser.click('[data-start-discovery]');
  await browser.click('[data-discovery-checkbox][aria-label="Select Sloppy Joe Stuffed Peppers"]');
  await browser.click('[data-discovery-checkbox][aria-label="Select Italian Sausage & Ricotta Stuffed Shells"]');
  assert.equal(discoveryRequests(), 0, 'selecting favourites sends no discovery request');
  const selected = await browser.evaluate<{id:string;title:string}[]>("Array.from(document.querySelectorAll('[data-discovery-checkbox]:checked'),input=>({id:input.value,title:input.closest('[data-menu-entry]').querySelector('h4').textContent}))");
  const orderedSeeds = ['Sloppy Joe Stuffed Peppers', 'Italian Sausage & Ricotta Stuffed Shells'].map(title => selected.find(seed => seed.title === title)!);
  const response = { seeds: orderedSeeds, recommendations: [
    { recipe: { title: 'Beef Taco Skillet', sourceUrl: 'https://example.test/discovery-beef-tacos', imageUrl: null, summary: 'Beef, beans and warm corn tortillas.', time: {kind:'total',text:'20 minutes'}, ingredientList:null }, seedId: orderedSeeds[0].id, reason: 'Savoury beef carries over from the stuffed peppers into a different meal.' },
    { recipe: { title: 'Sausage Pasta Skillet', sourceUrl: 'https://example.test/discovery-sausage-pasta', imageUrl: null, summary: 'Sausage and pasta with a creamy tomato sauce.', time: {kind:'total',text:'10 minutes'}, ingredientList:{lines:['1 pound sausage','1 pound pasta','1 cup tomatoes','1 cup cream'],yield:'4 servings'} }, seedId: orderedSeeds[1].id, reason: 'Rich sausage and creamy pasta offer a different preparation from stuffed shells.' },
  ] };
  for (const width of [320, 1440]) {
    await browser.viewport(width);
    await browser.evaluate("document.querySelector('[data-discovery-instructions]').scrollIntoView({block:'start'})");
    await browser.screenshot(`org/reviews/recipe-discovery-main-integration-selection-${width}.png`);
  }
  browser.replyNext('/api/menu?discover=recipes', 200, response, 1500);
  await browser.click('[data-find-discovery]');
  await browser.waitFor("Boolean(document.querySelector('[data-discovery-loading]'))", 'finding state');
  assert.equal(await browser.evaluate("document.querySelectorAll('[data-discovery-checkbox]').length"), 0, 'loading replaces selection grid');
  await browser.click('[data-change-discovery]');
  await browser.waitFor("document.querySelectorAll('[data-discovery-checkbox]:checked').length === 2", 'change preserves selection');
  for (let attempt = 0; attempt < 20 && !browser.abortedFixtures.some(url => new URL(url).search === '?discover=recipes'); attempt++) await new Promise(resolve => setTimeout(resolve, 50));
  assert.equal(browser.abortedFixtures.some(url => new URL(url).search === '?discover=recipes'), true, 'change aborts the obsolete request');
  browser.replyNext('/api/menu?discover=recipes', 502, {error:'Private provider failure'});
  await browser.click('[data-find-discovery]');
  await browser.waitFor("Boolean(document.querySelector('[data-retry-discovery]'))", 'recoverable error');
  assert.equal(await browser.evaluate("document.body.innerText.includes('Private provider failure')"), false, 'upstream error never rendered');
  browser.replyNext('/api/menu?discover=recipes', 200, response);
  await browser.click('[data-retry-discovery]');
  await browser.waitFor("document.querySelectorAll('[data-save-recipe]').length === 2", 'shared recommendation results');
  assert.deepEqual(await browser.evaluate("Array.from(document.querySelectorAll('article h4'),heading=>heading.textContent)"), ['Beef Taco Skillet','Sausage Pasta Skillet'], 'shared cards display different prepared meals');
  assert.equal(await browser.evaluate("document.body.innerText.includes('Sloppy Joe Stuffed Peppers') && document.body.innerText.includes('Italian Sausage & Ricotta Stuffed Shells')"), true, 'both selected recipe contexts remain visible');
  assert.equal(await browser.evaluate("document.querySelectorAll('[data-recommendation-reason]').length"), 2, 'result connections are shown');
  assert.equal(await browser.evaluate("Boolean(document.querySelector('select')) && Boolean(document.querySelector('button[aria-pressed]'))"), true, 'real shared filter and sort controls');
  const missingSelector = '[data-save-recipe][aria-label="Add to menu: Beef Taco Skillet"]';
  assert.equal(await browser.evaluate(`document.querySelector('${missingSelector}').disabled`),true,'missing ingredient result stays visible but cannot be saved');
  assert.equal(await browser.evaluate(`document.querySelector('${missingSelector}').closest('article').innerText.includes('Ingredient list not found. This recipe cannot be added to your menu.')`),true,'unavailable save explains the missing published list');
  const saveRequests = () => browser!.requestDetails.filter(item=>new URL(item.url).pathname==='/api/menu'&&!new URL(item.url).search&&item.postData).length;
  const beforeDisabledClick=saveRequests();await browser.click(missingSelector);
  assert.equal(saveRequests(),beforeDisabledClick,'disabled missing-ingredient button sends no save');
  for (const width of [320, 1440]) {
    await browser.viewport(width);
    await browser.evaluate("document.querySelector('#notebook-title').scrollIntoView({block:'start'})");
    await browser.screenshot(`org/reviews/recipe-discovery-main-integration-results-${width}.png`);
    await browser.evaluate(`document.querySelector('${missingSelector}').closest('article').scrollIntoView({block:'center'})`);
    await browser.screenshot(`org/reviews/recipe-discovery-main-integration-missing-ingredients-${width}.png`);
  }
  await browser.click('button[aria-pressed="false"]');
  await browser.waitFor("document.querySelectorAll('[data-save-recipe]').length === 1", 'shared pasta filter');
  await browser.click('button[aria-pressed="false"]');
  await browser.waitFor("document.querySelectorAll('[data-save-recipe]').length === 2", 'all results restored');
  const documentNode = await browser.send<{root:{nodeId:number}}>('DOM.getDocument');
  const sortNode = await browser.send<{nodeId:number}>('DOM.querySelector', {nodeId:documentNode.root.nodeId,selector:'select'});
  await browser.send('DOM.focus',{nodeId:sortNode.nodeId});
  for (const type of ['keyDown','keyUp']) await browser.send('Input.dispatchKeyEvent',{type,key:'q',code:'KeyQ',windowsVirtualKeyCode:81,text:type==='keyDown'?'q':undefined});
  await browser.waitFor("document.querySelector('select').value === 'quickest'", 'native shared sort control');
  assert.equal(await browser.evaluate("document.querySelector('article h4').textContent"), 'Sausage Pasta Skillet', 'quickest result sorts first');
  await browser.waitFor("!document.querySelector('[data-save-recipe]').disabled", 'membership lookup completes');
  await browser.click('[data-save-recipe]');
  await browser.waitFor("document.querySelector('[data-save-recipe]').textContent === 'Added to menu'", 'result saves through actual menu endpoint');
  const savedPayload = browser.requestDetails.filter(item => new URL(item.url).pathname === '/api/menu' && !new URL(item.url).search && item.postData).at(-1);
  assert.ok(savedPayload?.postData);
  assert.equal(Object.hasOwn(JSON.parse(savedPayload.postData), 'reason'), false, 'rationale is never persisted');
  assert.equal(Object.hasOwn(JSON.parse(savedPayload.postData), 'seedId'), false, 'seed attribution is never persisted');
  await browser.click('[data-back-menu]');
  await browser.waitFor("document.querySelectorAll('[data-menu-entry]').length === 8 && !document.querySelector('[data-discovery-checkbox]')", 'back refreshes ordinary saved menu');
  owner = await fixture.open();
  const pendingEntry = await owner.one<{id:string}>('SELECT id FROM menu_recipes WHERE source_url=$1',['https://example.test/discovery-seed-6']);
  assert.ok(pendingEntry);
  const now = Date.now();
  await owner.execute("INSERT INTO menu_recipe_curations(entry_id,state,generation,scheduled_at,expires_at,google_subject,verified_email,credential_expires_at) VALUES($1,'pending',$2,$3,$4,'fixture-subject','fixture@example.test',$4)",[pendingEntry.id,randomUUID(),now,now+30000]);
  await browser.navigate(`${server.origin}/menu`);
  await browser.waitFor("Boolean(document.querySelector('[data-start-discovery]'))", 'fresh pending menu');
  await browser.click('[data-start-discovery]');
  assert.equal(await browser.evaluate("document.querySelectorAll('[data-discovery-checkbox]').length"), 7, 'not-ready recipe cannot be selected');
  assert.equal(await browser.evaluate("document.body.innerText.includes('Recipe details must be ready before selection.')"), true);
  await browser.click('[data-discovery-checkbox][aria-label="Select Sloppy Joe Stuffed Peppers"]');
  await browser.click('[data-discovery-checkbox][aria-label="Select Italian Sausage & Ricotta Stuffed Shells"]');
  await owner.execute('DELETE FROM menu_recipes WHERE source_url=$1',['https://example.test/discovery-seed-0']);
  await browser.waitFor("document.querySelectorAll('[data-discovery-checkbox]:checked').length === 1 && document.body.innerText.includes('Some selected recipes are no longer available')", 'refresh prunes removed seed and announces it');
  const unexpected = browser.errors.filter(error => !/Failed to load resource: the server responded with a status of (404|502)\b/.test(error));
  assert.deepEqual(unexpected, []);
  console.log('Chrome discovery variety: distinct beef-taco/sausage-pasta cards, normal absence, activation/order/cap/cancel/focus, mixed tastes, cancellation/retry, shared results/filter/save, missing-ingredient disabled explanation/no-save, transient rationale,320/1440 no overflow passed.');
} catch (error) {
  failed = true;
  if (browser) {
    await browser.screenshot('org/reviews/recipe-discovery-main-integration-browser-failure.png');
    console.error(await browser.evaluate('document.body.innerText'));
  }
  throw error;
} finally {
  const services = await Promise.allSettled([server?.stop(), browser?.close(),owner?.close()]);
  const database = await Promise.allSettled([fixture.cleanup()]);
  if ([...services,...database].some(result => result.status === 'rejected')) {
    if (!failed) throw new Error('Discovery browser fixture cleanup failed');
    console.error('Discovery browser fixture cleanup failed after the primary test failure.');
  }
}
