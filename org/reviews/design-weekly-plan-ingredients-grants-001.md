# Independent design amendment review — ingredient UPDATE grant

- Reviewer: reviewer
- Date: 2026-11-27
- Reviewed amendment: `40db2a7319a421fb9a66852b6bc1ba88f72b9b10`
- Artifacts: `intent/weekly-plan-ingredients/grant-amendment.md`, sibling spec migration section and plan slice2
- Verdict: **Approved**, narrowly for the new ten-identity profile correction and its local regression tests

## Finding and correction

The original design and my initial review incorrectly assumed existing menu table
grants covered the added column. The prior nine-identity profile actually grants
SELECT/INSERT/DELETE on menu_recipes, with UPDATE on named metadata columns only.
The implemented ten-identity profile copied those entries without granting
UPDATE(ingredient_list). This explains the reported five PostgreSQL42501 URL
curation failures; those failures must remain meaningful regression evidence.
This amendment supersedes the mistaken grant statement in the initial review.

The reviewed change permits exactly one new grant-map entry:
`"menu_recipes.ingredient_list": ["UPDATE"]`, only in the new ten-identity profile.
No prior profile, existing grant, migration SQL/hash/catalog, table-wide privilege,
role capability or security check changes are approved.

## Evidence and approval bounds

- Baseline `0606db6:drizzle/postgresql/compatibility.json` contains the narrow
  table/column split above. Current latest profile has the same split and lacks
  the new column key before correction.
- `lib/db/security.ts:75–78` already maps a dotted profile key to an explicit
  column GRANT. Lines45–52 reject unexpected ACLs; lines62–68 check actual
  role-qualified column/table privileges. No validator exception is needed.
- `lib/db/migrate.ts:35–39` applies declared grants only through the existing
  explicit migration/grant operation, then validates. The reviewed SQL remains
  column/constraint DDL only.
- Amended spec lines125–137 and plan slice2 require restricted runtime success
  on the ingredient column while retaining id/family_id/source_url/saved_at,
  broad UPDATE, DDL and TEMP denial. Explicitly assert
  `has_table_privilege('mp_runtime','menu_recipes','UPDATE') = false` and
  `has_column_privilege('mp_runtime','menu_recipes','ingredient_list','UPDATE') = true`.
  Test a real ingredient update and forbidden protected-column updates, preserve
  historical profile maps exactly, and rerun all menu cases including the five
  failures plus migration/security and packaged-metadata coverage.

No application implementation or tests are changed by this review. Actual
post-correction command output remains the implementer's responsibility. This
approval gives no development/hosted migration or grant execution, merge,
deployment or release authority.

Validation: amendment/source inspection; `git diff --check` passed. Staged secret
scan recorded with this review commit. No passing regression rerun is claimed.
