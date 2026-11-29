// Real shared cards and menu persistence; Google/search/photos use isolated fixtures.
import assert from 'node:assert/strict';
import { openChrome } from '../auth/chrome.ts';
import { startServer } from '../auth/server.ts';
import { restrictedMenuDatabase } from './database.ts';
import type { Recipe } from '../../lib/recipes/types.ts';

const recipes: Recipe[] = [
  { title: 'Lemony chickpea supper', imageUrl: 'https://images.recipe-fixture.test/photo.svg' },
  { title: 'Recipe without a photo', imageUrl: null },
  { title: 'Recipe with a failed photo', imageUrl: 'https://images.recipe-fixture.test/missing.svg' },
].map((recipe, index) => ({ ...recipe, sourceUrl: `https://example.test/recipe/${index}`, summary: 'Warm chickpeas with lemon and herbs.', time: null, ingredientList: { lines: ['2 cups chickpeas', '1 lemon'], yield: null } }));
const fixture = await restrictedMenuDatabase();
let browser: Awaited<ReturnType<typeof openChrome>> | undefined;
let server: Awaited<ReturnType<typeof startServer>> | undefined;
try {
  browser = await openChrome();
  server = await startServer({ DATABASE_URL: fixture.runtimeUrl }, true);
  await browser.google(server.origin, 'test-code');
  await browser.recipes(server.origin, recipes);
  await browser.navigate(`${server.origin}/sign-in`);
  await browser.click('button');
  await browser.waitFor("location.pathname === '/' && Boolean(document.querySelector('#recipe-query'))");
  await browser.click('#recipe-query');
  await browser.send('Input.insertText', { text: 'chickpeas' });
  await browser.click('button[type="submit"]');
  await browser.waitFor("document.querySelectorAll('article').length === 3 && document.querySelector('[data-save-recipe]')?.textContent === 'Add to menu'");
  // RED fails here against the prior compiled component, before application edits.
  assert.equal(await browser.evaluate("document.querySelectorAll('article h4 a').length"), 3, 'every recipe title is a source link');
  await browser.waitFor("document.querySelectorAll('article img').length === 1 && document.querySelector('article img').complete", 'loaded, absent and failed photo states');
  const sourceLinks = 'article a[target="_blank"]';
  assert.equal(await browser.evaluate(`document.querySelectorAll('${sourceLinks}').length`), 6);
  assert.equal(await browser.evaluate("document.body.innerText.includes('View recipe')"), false);
  for (const recipe of recipes) {
    const links: { href: string; rel: string; name: string; imageArea: boolean; controls: number }[] = await browser.evaluate(`Array.from(document.querySelectorAll('article')).find(a=>a.querySelector('h4').textContent.startsWith(${JSON.stringify(recipe.title)})).querySelectorAll('a[target="_blank"]').values().toArray().map(a=>({href:a.href,rel:a.rel,name:a.getAttribute('aria-label')||a.textContent,imageArea:a.parentElement.tagName==='ARTICLE',controls:a.querySelectorAll('button,select').length}))`);
    assert.equal(links.length, 2);
    for (const link of links) {
      assert.equal(link.href, recipe.sourceUrl);
      assert.match(link.rel, /noopener/); assert.match(link.rel, /noreferrer/);
      assert.ok(link.name.includes(recipe.title)); assert.ok(link.name.includes('opens in a new tab'));
      assert.equal(link.controls, 0, 'card actions are outside source links');
    }
    assert.equal(links[0].imageArea, true);
  }
  // Cancel only fixture link navigation; native mouse/keyboard events still fire.
  await browser.evaluate("document.addEventListener('click',event=>{const link=event.target.closest('article a[target=\"_blank\"]');if(link){event.preventDefault();document.body.dataset.activatedSource=link.href;}})");
  const imageSelector = 'article:first-of-type > a';
  await browser.click(imageSelector);
  assert.equal(await browser.evaluate('document.body.dataset.activatedSource'), recipes[0].sourceUrl);
  await browser.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
  await browser.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
  assert.equal(await browser.evaluate("document.activeElement.matches('h4 a:focus-visible')"), true, 'Tab reaches the visible title link');
  await browser.screenshot('org/reviews/recipe-card-links-title-focus.png');
  await browser.evaluate("delete document.body.dataset.activatedSource");
  await browser.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
  await browser.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
  assert.equal(await browser.evaluate('document.body.dataset.activatedSource'), recipes[0].sourceUrl, 'Enter activates title source link');
  await browser.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, modifiers: 8 });
  await browser.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, modifiers: 8 });
  assert.equal(await browser.evaluate("document.activeElement.matches('article > a:focus-visible')"), true, 'Shift+Tab returns to the image link');
  assert.equal(await browser.evaluate("getComputedStyle(document.activeElement, '::after').outlineStyle"), 'solid');
  for (const width of [320, 1440]) {
    await browser.viewport(width);
    await browser.screenshot(`org/reviews/recipe-card-links-search-${width}.png`);
  }
  await browser.click('[data-save-recipe]');
  await browser.waitFor("document.querySelector('[data-save-recipe]').textContent === 'Added to menu'", 'independent save succeeds');
  await browser.navigate(`${server.origin}/menu`);
  await browser.waitFor("document.querySelectorAll('article').length === 1 && Boolean(document.querySelector('[data-remove-recipe]'))");
  assert.equal(await browser.evaluate("document.querySelectorAll('article a[target=\"_blank\"]').length"), 2, 'saved menu reuses both source links');
  assert.equal(await browser.evaluate("document.querySelector('article h4 a').href"), recipes[0].sourceUrl);
  assert.equal(await browser.evaluate("document.querySelectorAll('article a button, article a select').length"), 0);
  for (const width of [320, 1440]) {
    await browser.viewport(width);
    await browser.evaluate("document.querySelector('article').scrollIntoView({block:'start'})");
    await browser.screenshot(`org/reviews/recipe-card-links-menu-${width}.png`);
  }
  const unexpected = browser.errors.filter(error => !/Failed to load resource: the server responded with a status of 404\b/.test(error));
  assert.deepEqual(unexpected, []);
  console.log('Recipe card links Chrome PASS: loaded/missing/failed photos, source URLs, new-tab security/names, native mouse/keyboard activation, visible focus, independent real save/menu controls, 320/1440 layout.');
} finally {
  const results = await Promise.allSettled([server?.stop(), browser?.close()]);
  const cleanup = await Promise.allSettled([fixture.cleanup()]);
  if ([...results, ...cleanup].some(result => result.status === 'rejected')) throw new Error('Recipe card link fixture cleanup failed');
}
