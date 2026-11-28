# Confirmed weekly plan ingredients — implementation plan

- Author: architect
- Date: 2026-11-27
- Status: Approved
- Independent review: `org/reviews/design-weekly-plan-ingredients-001.md` (source `d0adba0`, review `2a44845`)
- Grant amendment review: `org/reviews/design-weekly-plan-ingredients-grants-001.md` (source `40db2a7`, review `315cdcb`)
- Inputs: accepted sibling intent (`481700f`, backfill amendment `bd7ba94`) and sibling specification V1
- Gate: independent approval before application/migration implementation

## Files that change

- `lib/recipes/types.ts`
- `lib/recipes/ingredients.ts`
- `lib/recipes/source.ts`
- `lib/recipes/curation.ts`
- `lib/menu/recipe-metadata.ts`
- `lib/menu/validation.ts`
- `lib/menu/body.ts`
- `lib/menu/store.ts`
- `lib/menu/ingredient-backfill.ts`
- `lib/db/schema.ts`
- `lib/plans/generate.ts`
- `lib/plans/store.ts`
- `app/plans/plan-controls.tsx`
- `app/plans/swap-recipe-dialog.tsx`
- `scripts/backfill-menu-ingredients.ts`
- `drizzle/postgresql/53171c2f-ee6d-4622-83d8-f0c8165367d7.sql`
- `drizzle/postgresql/compatibility.json`
- `tests/recipe-ingredients.test.ts`
- `tests/recipe-source.test.ts`
- `tests/recipe-curation.test.ts`
- `tests/recipe-parallel-search.test.ts`
- `tests/recipe-brave-fixtures.ts`
- `tests/menu/recipe-metadata.test.ts`
- `tests/menu/validation.test.ts`
- `tests/menu/body.test.ts`
- `tests/menu/store.test.ts`
- `tests/menu/curation-store.test.ts`
- `tests/menu/curation.test.ts`
- `tests/menu/http.test.ts`
- `tests/menu/ingredient-backfill.test.ts`
- `tests/menu/ingredient-migration.test.ts`
- `tests/plans/generate.test.ts`
- `tests/plans/store.test.ts`
- `tests/plans/http.test.ts`
- `tests/plans/validation.test.ts`
- `tests/plans/migration.test.ts`
- `tests/plans/curation-integration.test.ts`
- `tests/plans/browser.ts`
- `tests/plans/curation-browser.ts`
- `tests/menu/curation-browser.ts`
- `tests/migrations/dependency.test.ts`
- `tests/migrations/security.test.ts`
- `tests/deployment/postgres-metadata.test.ts`
- `tests/verification/integration.test.ts`
- `intent/weekly-plan-ingredients/verification.md`
- `intent/weekly-plan-ingredients/backfill-runbook.md`
- `org/reviews/weekly-plan-ingredients-*.png`

Orchestrator owns graph/loop/status/messages/memory/ledger/review records outside
this application manifest. Other paths need a reasoned plan amendment before edit;
material scope/design departures require independent review. Preserve historical
adapter tests, prior SQL/hash/profile/journal/catalog evidence and all old images.

## Ordered, verified slices

1. **Bounded source ingredients and backward-compatible contract.** Read installed
   Next guides before code, and relevant implementation/test skills. Exact
   Node24.15.0/pnpm10.33.0 and frozen install are verified by root. Write failing
   tests for complete associated structured arrays, published units/order/yield,
   HTML/entity plain-text normalization without slicing, malformed/mixed/empty/
   101-line/501char/8193byte lists and Unicode. Add shared pure IngredientList
   validator/extractor and optional Recipe field. Keep source evidence separate;
   attach deterministic ingredientList only after accepted Brave curation. Add to
   selected direct-URL Recipe metadata. Prove missing structured ingredients leave
   a valid card unavailable, multiple/unrelated Recipe nodes never donate lists,
   no extra provider/source/photo calls and existing output-token/concurrency/
   cancellation budgets unchanged. Extend exact menu validators/body to accept one
   optional field independently from category, preserve absent legacy shapes and
   verify present malformed fields fail. Test worst-case serialized save fits16KiB.
   Run recipe suite and pure menu metadata/validation/body tests.

2. **Nullable persistence and exact schema profile.** Write failing real-DB tests
   against current nine-identity fixture; append native migration
   `53171c2f-ee6d-4622-83d8-f0c8165367d7` per spec. Add nullable JSONB and bounded
   object constraint only. Derive real PostgreSQL catalogSignature from owned
   disposable nine→ten upgrade, append descriptor/hash/required/profile. Preserve
   every existing grant and historical profile, adding only
   `menu_recipes.ingredient_list: ['UPDATE']` to the new ten-identity profile, per
   independently reviewed sibling grant-amendment.md. Existing applyRuntimeGrants
   handles this column grant; no broad UPDATE, SQL GRANT or validator relaxation.
   Add a restricted-runtime successful ingredient-column update and denied
   id/family_id/source_url/saved_at/table-wide updates; retain DDL/TEMP denials.
   Rerun the full menu suite including the five previously failing URL-curation
   cases, plus migration/security and packaged-metadata checks. Preserve old
   menu metadata, curation jobs, plans, approvals,
   suggestions and native/legacy ledger rows; test fresh install, repeated migration,
   restricted permissions and old/new runtime rejection. Update older manifest
   fixtures to remove descendant identity when appropriate, retaining scenarios.
   Add row field and all saved-menu/generation/suggestion/acceptance projections,
   bound insertion and curation completion. Add list storage/idempotence/curation
   lease/category-override tests. Raise only picker read bound to1MiB, test a
   worst-case50-entry payload fits it and overflow is rejected. Run migration,
   storage, menu and packaged metadata checks.

3. **Frozen plan ingredients and old-draft confirmation.** Add failing plan tests
   for generated list snapshots, accepted replacements, later menu deletion/change,
   available/missing mixtures and legacy absent fields. At finalize, enrich only
   missing/null ingredientList from ready same-family stored rows for at most8
   exact sources inside existing locked transaction. Copy no other fields; retain
   selected recipe IDs/source/category/order/revision/approvals and existing
   nonnull list values. Atomic finalize/write plus pending-suggestion closing;
   no network/model calls and no current-menu lookup for already-final history.
   Cover mismatched family, removed/unready recipe, current admission loss, stale
   revision and synthetic denial. Run plan store/generation/HTTP, curation
   integration and verification regressions.

4. **Explicit existing-menu reprocessing.** Add failing strict TS tests of
   operator backfill and CLI argument/target checks. Implement small separate
   server-only helper plus thin operator script, default dry-run, mandatory family,
   capped limit/cursor and apply fingerprint confirmation. Use ownerTooling catalog
   validation, real server allowlist/invitation eligibility and synthetic exclusion;
   no browser identity forgery or public route. Serial bounded safe source fetches,
   shared pool lease, parent abort/60second batch, before-fetch and locked commit
   checks, ingredient-only still-NULL writes; never erase metadata or change plan
   snapshots. Outcomes/summary/cursor safe and truthful, remaining NULL entries
   retry on another bounded sweep. Test resume, repeated runs, failures, abort,
   last completed cursor, concurrent delete/state/enrichment, source mismatch,
   metadata/category-override preservation and admission revocation. No real
   source/provider calls. Write backfill-runbook with exact command/environment
   contracts, target/family/limit review, proposed cutover sequence (migration then
   reviewed scoped backfill then compatible release), outcomes and limits; mark
   existing-database execution not performed/authorized by this implementation.

5. **Confirmed ingredients UI and real Chrome.** Add browser assertions before UI
   change. Render final-only Ingredients section per spec using frozen snapshot
   data; recipe heading/link, published quantities note, optional yield, list or
   explicit unavailable notice. No draft section or new state/controls. Preserve
   current category display/action indices/swaps. Test confirmation exposes list,
   reload/history stable after menu edits/deletion, old final unavailable, old
   draft enrichment from stored backfill, hostile text escaped and long lines
   wrapping. Run owned Chrome/server/profile with empty paid keys at320/1440,
   keyboard/focus and no horizontal overflow, capture feature-prefixed screenshots
   and inspect actual images. Run existing plan/curation browser flows; adapt only
   deliberate fixture/assertion changes, retaining previous acceptance checks.

6. **Complete validation and independent review.** Run final coherent source
   checks below once, fix failures without suppressing tests/types, record actual
   counts/exits and browser observations in verification.md. Run plan-sync against
   this manifest. Commit small verified slices with zero staged secret findings.
   Separate security reviewer checks source association, text/byte bounds, exact
   body/response limits, operator target/TLS/admission/abort/race checks, preserved
   runtime/synthetic/family boundaries and migration/grants. Separate code review
   checks frozen/legacy snapshots, no confirmation fetch, backfill resume/retry
   honesty, final-only UI and actual evidence. Stop at human merge gate.

## Verification commands

- `pnpm run lint`
- `pnpm run typecheck`
- `pnpm run build`
- `pnpm test`
- `pnpm run test:migrations`
- `pnpm run test:plans`
- `pnpm run test:menu`
- `pnpm run test:family`
- `pnpm run test:auth`
- `node --import tsx --test tests/verification/*.test.ts`
- `node --import tsx --test tests/deployment/*.test.ts`
- `node --import tsx tests/plans/browser.ts`
- `node --import tsx tests/plans/curation-browser.ts`
- `node --import tsx tests/menu/curation-browser.ts`
- `python3 -m unittest discover -s tests`
- `git diff --check`
- `python3 scripts/scan_secrets.py --staged`

Build before compiled-server suites. Existing isolated fixtures use owned random
`mp_test_` databases and the restricted test role, no development/hosted data.
Root created ignored owner-only local fixture configuration from existing private
cluster credentials; fixture creation/cleanup passed with scoped escalation.
Use scoped escalation for denied local sockets/server/browser processes instead
of weakening checks. No new paid requests. If inactive Next generated dev types
conflict after stopped QA server, move only inactive `.next/dev/types` to private
temporary backup and regenerate as AGENTS.md instructs. Validate org loop/message/
memory and graph/ledger with existing tools; do not fabricate workflow approvals.

## Risks and operational limits

Structured metadata does not exist on every source; unavailable is honest and
confirmation still succeeds. Existing saved recipes need an explicitly executed
backfill; implementing the CLI alone does not populate them. Historical confirmed
plans stay missing when their original snapshots lacked data. Old drafts can gain
only stored ingredient metadata at explicit finalize; nonnull snapshot data stays
frozen. Menu page payloads grow within a reviewed finite bound. The tenth migration
requires future exact-target migration authority; old runtime is not a safe
rollback. No dev/hosted migration/backfill, grant, issuance, push, merge, deployment
or release is performed by this plan.
