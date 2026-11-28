import assert from 'node:assert/strict';
import test from 'node:test';
import { createDiscoveryProvider } from '../lib/recipes/discovery.js';
import { response } from './recipe-brave-fixtures.js';
import type { DiscoverySeed } from '../lib/recipes/discovery-contract.js';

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
function fixture(dishes:Dish[],seeds:DiscoverySeed[]){
 const urls=dishes.map((_,n)=>`https://publisher-${n}.example.test/recipe`),loads:string[]=[];
 const counts={planner:0,groups:0,curators:0,brave:0};
 const transport:typeof fetch=async(url,init)=>{
  if(String(url).includes('api.search.brave.com')){counts.brave++;return Response.json({web:{results:urls.map(url=>({url}))}});}
  const body=JSON.parse(String(init?.body)),input=JSON.parse(body.input);
  if(body.text.format.name==='recipe_discovery_plan'){
   counts.planner++;
   // Initial RED deliberately uses the existing schema, so failures demonstrate
   // duplicate meals/late starvation rather than a planner-schema mismatch.
   return Response.json(response({interests:seeds.map(seed=>({seedId:seed.id,searchTerms:'savory stuffed dinners'}))}));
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
  assert.equal(result.length,6);assert.equal(f.loads.length,20);assert.equal(f.counts.brave,1);assert.ok(f.counts.planner+f.counts.groups+f.counts.curators<=12);
 });
}
test('actual provider returns one honest result when twenty sources are the same stuffed-shell meal',async()=>{
 const f=fixture(duplicates(shells,20),[seed(shells)]),result=await f.discover();assert.equal(result.length,1,'do not pad short lists with another publisher of the same meal');assert.equal(f.loads.length,20);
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
