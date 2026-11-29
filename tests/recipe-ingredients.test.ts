import assert from 'node:assert/strict';
import test from 'node:test';
import { extractIngredientList, parseIngredientList } from '../lib/recipes/ingredients.js';

test('complete source ingredient lines retain quantities, order, repeated components and published yield', () => {
  assert.deepEqual(extractIngredientList({ recipeIngredient: ['<b>2 cups</b> flour', '1 tbsp oil', '1 tbsp oil', 'salt &amp; pepper, to taste'], recipeYield: ['4 servings'] }), {
    lines: ['2 cups flour', '1 tbsp oil', '1 tbsp oil', 'salt & pepper, to taste'], yield: '4 servings',
  });
  assert.deepEqual(extractIngredientList({ recipeIngredient: ['1 egg'], recipeYield: ['2', '4'] }), { lines: ['1 egg'], yield: null });
});
test('ingredient extraction never presents clipped, incomplete or invalid arrays as a complete list', () => {
  for (const recipeIngredient of [undefined, '1 egg', [], [''], ['1 egg', 2], ['1 egg', '\u0000'], ['\ud800'], ['x'.repeat(501)], Array(101).fill('salt'), Array(100).fill('x'.repeat(100))]) {
    assert.equal(extractIngredientList({ recipeIngredient }), null);
  }
  assert.equal(extractIngredientList({ recipeIngredient: ['<script>salt</script>'] }), null);
});
test('wire validation is exact, bounded by canonical UTF-8 bytes and preserves original inert text', () => {
  const value = { lines: ['<img src=x onerror=alert(1)>', '1 🍋'], yield: null };
  assert.deepEqual(parseIngredientList(value), value);
  for (const invalid of [null, { lines: ['salt'] }, { ...value, extra: true }, { ...value, yield: 4 }, { lines: [' '], yield: null }, { lines: ['\ud800'], yield: null }, { lines: Array(20).fill('米'.repeat(150)), yield: null }]) assert.equal(parseIngredientList(invalid), null);
});

test('canonical ingredient payload accepts exactly8192 UTF-8 bytes and rejects8193 without clipping',()=>{
 const list={lines:Array(16).fill('x'.repeat(500)) as string[],yield:'x'};
 list.yield+='x'.repeat(8192-Buffer.byteLength(JSON.stringify(list)));
 assert.equal(Buffer.byteLength(JSON.stringify(list)),8192);assert.ok(parseIngredientList(list));
 assert.equal(parseIngredientList({...list,yield:list.yield+'x'}),null);
});
