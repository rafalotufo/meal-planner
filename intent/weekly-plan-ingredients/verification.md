# Confirmed weekly plan ingredients — local verification

- Date:2026-11-27 (America/Toronto)
- Implementer: senior-developer
- Application source: `ba65da4`; final strict-test assertion ordering: `de8b92b`
- Design: `d0adba0`, independently approved `2a44845`
- Narrow permission amendment: architect `40db2a7`, independently approved `315cdcb`
- Status: local implementation, required validation, and independent security/code review complete; owner-approved local main merge complete; existing-database/release gates remain
- Independent security: `org/reviews/security-weekly-plan-ingredients-001.md` (`bf63939`), approved;47 focused tests passed
- Independent code review: `org/reviews/code-weekly-plan-ingredients-001.md` (`bd4074b`), approved;23 focused tests passed and isolated mutation killed

## Implemented behavior

Complete source-associated structured ingredient lines and reliable published
yield are retained during Brave and URL curation, stored with saved recipes, and
snapshotted for generated/replacement meals. Confirmation performs database work
only and displays published ingredient lists grouped by recipe. Missing metadata
has an explicit notice; no quantities, servings or ingredients are invented.
Finalized snapshots remain independent of subsequent menu changes/deletion.

Existing saved recipes have an explicit bounded operator backfill, default
read-only dry-run, mandatory exact family and apply target fingerprint, stable
cursor, retryable NULL rows and per-recipe outcomes. It preserves unrelated saved
metadata/category overrides and all plans. Current admission/ready/source checks,
source-pool/body-spanning leases,3second source/60second batch deadlines, abort
settling and generic private-error handling are covered. SIGINT/SIGTERM abort
rather than bypassing cleanup. See `backfill-runbook.md` for concrete proposed
execution and separate existing-database authority.

## Actual final commands and output

Node `v24.15.0`, pnpm `10.33.0`; root installed frozen locked dependencies.
All final commands below exited0. No tests were skipped, cancelled or marked todo.
The full application matrix ran after the reviewed ingredient-column grant and
raw legacy-preservation fixes, against owned random disposable native PostgreSQL
databases and isolated servers/profiles. Provider keys were empty in test servers;
publisher/provider behavior used existing test-process-only fixtures.

| Command | Actual result |
|---|---|
| `pnpm run lint` | ESLint, max-warnings0; exit0 |
| `pnpm run typecheck` | Next route types generated; strict tsc exit0 |
| `pnpm run build` | Runtime migration metadata matches SQL/journal; optimized Next16.4.6 webpack build and all18 static pages generated; exit0 |
| `pnpm test` | tests123; pass123; fail0; skipped0 |
| `pnpm run test:migrations` | tests71; pass71; fail0; skipped0 |
| `pnpm run test:plans` | tests42; pass42; fail0; skipped0 |
| `pnpm run test:menu` | tests93; pass93; fail0; skipped0 |
| `pnpm run test:family` | tests35; pass35; fail0; skipped0 |
| `pnpm run test:auth` | tests16; pass16; fail0; skipped0 |
| `node --import tsx --test tests/verification/*.test.ts` | tests30; pass30; fail0; skipped0 |
| `node --import tsx --test tests/deployment/*.test.ts` | tests44; pass44; fail0; skipped0 |
| `python3 -m unittest discover -s tests` | Ran7 tests; OK |
| `node --import tsx tests/plans/browser.ts` | Full real Chrome flow exit0 |
| `node --import tsx tests/plans/curation-browser.ts` | Combined curation/plans real Chrome flow exit0 |
| `node --import tsx tests/menu/curation-browser.ts` | URL-menu curation real Chrome flow exit0 |
| `python3 scripts/check_plan_sync.py --base 9c16d52 --head HEAD --plan intent/weekly-plan-ingredients/plan.md` | exit0 |
| `node --import tsx lib/db/verify-runtime-metadata.ts` | Reviewed runtime migration metadata matches SQL and journal |
| `git diff --check` | exit0 |
| `python3 scripts/scan_secrets.py --staged` |0 findings |

Total:454 passing TypeScript/Node tests,7 passing Python workflow tests, and3
passing real Chrome flows. The verification suite includes actual unfinished-body
deadline/Production-denial and compiled-source-isolation checks; no helper pass is
inferred from Preview or missing provider coverage.

## Test-first and correction evidence

1. New ingredient tests first failed because the ingredient module did not exist.
   Shared extraction/validation then passed, including exact8192byte acceptance,
   8193byte rejection,100line/500character limits, Unicode, inert text, source
   association and unavailable rather than silently clipped arrays. Source and
   curator tests prove deterministic list propagation without extra provider work.
2. New persistence test first failed with `ingredientList` undefined instead of
   the saved list. Bound JSON storage/projections then passed. The actual new
   PostgreSQL catalog was captured using `catalogSignature` on an owned disposable
   nine-to-ten fixture, not guessed. Upgrade tests preserve prior menu metadata,
   plans, approvals, suggestions and both ledger histories; repeat migration and
   incompatible old/new runtime checks pass.
3. New old-draft confirmation test first failed with missing ingredient data.
   Database-only enrichment then passed, preserving nonnull snapshots and remaining
   frozen after current-menu edits/deletion. A further raw legacy reproduction
   caught category:null insertion and title/summary normalization when serializing
   parsed meals. Finalization now copies validated raw JSON and changes only the
   ingredientList field; the regression preserves absent category and unrelated
   original text exactly. Existing admission/revision/synthetic guards still run.
4. Operator tests first failed with a missing implementation. Final tests cover
   dry-run, exact target matching, bounded resume/retry, restricted-runtime writes,
   metadata preservation, unavailable/transport outcomes, source/state/enrichment/
   removal races, current admission loss, synthetic family rejection, parent abort
   waiting for an ignoring source, expired batch no-fetch, and sanitized CLI errors.
5. Browser assertions were added before the UI. An initial overlong test fixture
   line correctly failed strict validation; the fixture was corrected to455chars.
   The genuine pre-UI red then reached a confirmed week and failed the grouped
   ingredient/yield/escaping assertion because the section was absent. Final UI
   and all retained regression assertions pass in actual Chrome.
6. Full menu validation exposed a design assumption error:86/91 passed, with5
   URL-curation failures from PostgreSQL42501. Existing menu UPDATE rights were
   column-specific. No broad grant was added. Architect and independent reviewer
   approved only `menu_recipes.ingredient_list: [UPDATE]` in the NEW ten-identity
   profile. Historical profiles/SQL/grants remain unchanged. Final restricted-role
   tests prove table UPDATE false, ingredient UPDATE true, actual id/family/source/
   savedAt edits denied and DDL/TEMP denied. Final full menu suite93/93 passes.
7. A new metadata assertion caused strict TypeScript narrowing of a dynamic grant
   record; reordering the assertions restored correct typing without suppression,
   casts or removing checks. Final strict typecheck passes.

## Real browser observations and images

Final three flows ran against the rebuilt coherent application. Weekly checks
cover draft absence, explicit confirmation, quantities/yield, one group per
planned recipe, unavailable recipes, hostile markup as escaped text, long-line
wrapping, no horizontal overflow, reload/history, existing category quotas,
original action indices, real slot7 swaps, modal body bounds, keyboard/focus,
retained results, stale conflicts and thumbnail fallbacks. Combined and menu
curation flows retain actual save/curate/retry/pending/removal behavior.

Final acceptance images:

- `org/reviews/weekly-plan-ingredients-list-320.png`
- `org/reviews/weekly-plan-ingredients-list-1440.png`

Both implementer and root inspected those actual final images: readable heading
and published-quantity note, recipe links, yield and lists, truthful unavailable
notices, inert visible hostile text and bounded wrapping. The feature-prefixed
browser artifacts total45 PNGs; original historical screenshot filenames were
preserved. Additional screenshots cover the existing modal/category/curation
regressions at320/390/1440 and intermediate viewport sizes.

## Scope and operational limits

Only complete structured Recipe ingredient arrays are supported; HTML-only or
missing/invalid/oversize lists remain unavailable. Existing saved recipes are not
populated merely by installing this code. Actual development/hosted migration and
backfill execution were NOT performed. Existing finalized history is not rewritten.
Target preflight must reconcile its actual required migration chain; hosted targets
must not be assumed to already have the locally merged nine-identity schema.

No push, merge, deployment, release, hosted grant, paid provider request or existing
data import occurred. A future migration/backfill/cutover must receive exact-target
scope and follow staging-first/Production gates. An older runtime is incompatible
with the new schema; preserve data and use only a reviewed compatible correction.
