# Independent code review — confirmed weekly plan ingredients

- Reviewer: reviewer; independent of application/test implementation
- Date:2026-11-27 (America/Toronto)
- Reviewed source: `9c16d52..27c012d`; application `ba65da4`, test correction `de8b92b`
- Inputs: accepted sibling intent, approved spec/plan, approved narrow grant amendment, verification.md and independent security review `bf63939`
- Verdict: **Approved for local implementation. No blocking findings.**
- Gate: human merge and separately scoped existing-database migration/backfill/release remain outstanding

## Correctness and architecture

Complete ingredient data is extracted independently from clipped model evidence
and is attached only from the associated Recipe selected by each existing
curation path (`lib/recipes/ingredients.ts:10–35`, `lib/recipes/source.ts:133–148`,
`lib/recipes/curation.ts:48–51`, `lib/menu/recipe-metadata.ts:128–137`). Whole-list
bounds, published quantities/order/repeated ingredients, reliable optional yield,
Unicode and missing-list behavior match the approved contract. Neither path adds
model/photo/source requests. Exact saved-card keys independently allow category
and ingredientList, and malformed projected data fails closed
(`lib/menu/validation.ts:23–42,75–84`).

Saved storage, generation, suggestions and acceptance project the new field.
Finalization preserves validated raw legacy JSON and enriches only missing
ingredientList from ready same-family exact-source matches inside the existing
member/revision-checked transaction (`lib/plans/store.ts:37–76`). It retains
nonnull snapshots and unrelated fields, performs no network effect and cannot
mutate finalized history. The regression specifically retains absent legacy
category and original title/summary whitespace.

The operator is a bounded separate capability: default no-fetch/no-write dry-run,
exact family and apply fingerprint, current Google admission, serial safe fetches,
source/ready/NULL compare-and-set under the common lock and content-free outcomes
(`lib/menu/ingredient-backfill.ts:19–87`). Parent abort settles a started source,
stops dispatch and reports only completed cursor/outcomes. Remaining NULL rows
remain retryable. CLI errors and stop signals are handled without private output
(`scripts/backfill-menu-ingredients.ts:6–22`). The runbook distinguishes code
availability from executing the migration/backfill on an existing target.

## Security, scope and persistence

No route, authentication, Proxy or synthetic effect authority changed. Existing
bound SQL and safe transport remain authoritative. The native migration is
nullable bounded JSONB only. Independent baseline/current comparison confirmed
all historical migration descriptors and profiles are unchanged; the newest
profile differs from the prior grant map only by
`menu_recipes.ingredient_list: [UPDATE]`. Restricted-role regression demonstrates
the positive ingredient UPDATE plus denied broad/source/id/family/savedAt/DDL/TEMP
operations. The initial grant assumption was corrected under the reviewed
amendment rather than weakening a failing check.

The final-only UI renders escaped text and truthful missing-data messages with
published-quantity/serving copy (`app/plans/plan-controls.tsx:82–94`). Both actual
`weekly-plan-ingredients-list-320.png` and `-1440.png` were inspected: readable
recipe groups/yield, visible inert hostile text, long-line wrapping and bounded
mobile/desktop layout. The picker retains a finite actual-byte/UTF-8/deadline
reader with the reviewed1MiB cap. No dependency or lockfile change was introduced;
implementation paths remain within the approved manifest.

## Independent corroboration

- `node --import tsx --test tests/recipe-ingredients.test.ts tests/menu/ingredient-backfill.test.ts tests/menu/ingredient-migration.test.ts tests/plans/generate.test.ts`: **23 passed**, zero failed/skipped/cancelled, exit0. Only owned random local databases and fixture publisher responses were used.
- Isolated temporary-copy mutation changed the100-line rejection to allow101 in extraction/validation. The existing incomplete-array test failed as intended:4 tests,3 passed,1 failed, exit1. The verified branch was never mutated.
- Historical manifest/profile and newest narrow-grant comparison: passed.
- `python3 scripts/check_plan_sync.py --base 9c16d52 --head HEAD --plan intent/weekly-plan-ingredients/plan.md`: exit0.
- `git diff --check`: exit0. Application/tests/migration source is unchanged from reviewed27c012d; later commits are audit records.
- Implementer evidence for454 Node tests,7 Python tests,3 real Chrome flows and lint/typecheck/build was reviewed, not represented as independently rerun in full. Security review independently corroborated47 focused cases.
- Staged report secret scan: zero findings, recorded with this commit.

No actionable defects or unresolved manifest departures were found. Complete
structured metadata is intentionally required; unavailable sources and old final
snapshots stay honest. Existing databases have not been migrated/backfilled by
this work. This review authorizes neither push/merge nor existing-data operations,
deployment or release.
