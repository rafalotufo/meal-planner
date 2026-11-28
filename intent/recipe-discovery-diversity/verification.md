# Recipe discovery variety — verification

- Author: senior-developer, corrective implementation turn 4.
- Date: 2026-11-28.
- Status: Reproduction recorded before application changes; implementation pending.

## Actual pre-fix reproduction

Command: `node --import tsx --test tests/recipe-discovery-diversity.test.ts`

Exit **1**: 4 tests, 0 passed, 4 failed. The fixture calls the actual
`createDiscoveryProvider` and initially returns the existing planner's
`searchTerms` shape, so this fails on meal variety rather than a new schema.

Both customer examples (**Sloppy Joe Stuffed Peppers** and **Italian Sausage &
Ricotta Stuffed Shells**) use twenty observed source pages: fifteen early
publisher/title aliases of one meal, followed by five distinct related dishes.
Both failed `later distinct relevant dishes must survive early publisher duplicates`
with **returned=11, loaded=12, uniqueMeals=1**. Later dishes were never observed.
The twenty-duplicate-only case failed **11 !== 1** rather than returning one
honest result. A mixed curry/salad fixture also failed its later unrelated salad
match assertion. Model fixtures inspect observed candidate titles/ingredients/
methods and provide source-grounded curator quotes; they do not substitute a
standalone deduplication helper for the runtime path.

No application file was changed before this RED command. No real paid provider
call or existing-database operation was used. Full GREEN evidence will follow.
