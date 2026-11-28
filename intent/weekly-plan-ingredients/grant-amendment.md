# Ingredient-column runtime grant correction

- Author: architect
- Date: 2026-11-27
- Status: Approved
- Independent review: `org/reviews/design-weekly-plan-ingredients-grants-001.md` (source `40db2a7`, review `315cdcb`)
- Applies to: sibling spec V1 migration section and plan slice2

The original design incorrectly assumed that existing menu grants covered UPDATE
of the new nullable column. Actual compatibility profiles grant SELECT, INSERT
and DELETE on menu_recipes, with UPDATE on specific metadata columns only. The
current ten-identity profile copied those grants and therefore lacks UPDATE on
ingredient_list. `lib/db/security.ts` lines75–79 already applies declared
column-specific grants without needing a code change.

Implementation evidence reported by senior-developer: full menu suite86/91 passed;
five URL-curation cases failed with PostgreSQL42501 (insufficient privilege).
Inspection of current nine- and ten-identity profiles confirms neither includes
menu_recipes.ingredient_list. `completeMenuRecipeCuration` now includes this column
in its ordinary update, making the missing privilege visible through real runtime
operations. This is a design correction, not a reason to weaken those tests.

The exact permitted correction is one entry, solely in the new ten-identity
profile's grants map:

```json
"menu_recipes.ingredient_list": ["UPDATE"]
```

Preserve every prior profile/grant, historical SQL/hash/journal, current catalog,
other column restrictions and identity requirements. Add no table-wide UPDATE,
new role authority, GRANT inside migration SQL, security-validator exception or
existing-database grant execution. The normal explicit migration/grant tool will
apply the new reviewed profile only when separately authorized for a target.

Verification must demonstrate successful ingredient-only UPDATE using the real
restricted runtime role and continued42501 denial for id, family_id, source_url,
saved_at and table-wide UPDATE; retain DDL/TEMP denial and historical grant
preservation. Rerun all menu tests, migration/security coverage and packaged
metadata checks. No development or hosted grant/migration operation is authorized
by this document. Independent review must approve this amendment before the
senior developer changes the new profile or tests.
