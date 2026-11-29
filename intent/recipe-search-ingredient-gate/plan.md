# Recipe search ingredient requirement — implementation plan

- Author: architect (combined design/build planning turn under org protocol)
- Date: 2026-11-28
- Status: Approved
- Gate scope: Local implementation under org peer review; merge and release remain separate
- Independent review: `org/reviews/design-recipe-search-ingredient-gate-001.md` (source `f767a11`)
- Inputs: accepted sibling intent and sibling specification

## Approach

Use the existing ingredient validator in the save-button presentation/action and
the parsed ingredient-list result at the snapshot-save transaction entry point.
Preserve generic historical parsing and direct URL behavior. No dependency,
schema, extraction, provider, auth or route-policy change.

## Files that change

Application files:

- `app/menu/save-recipe-button.tsx`
- `lib/menu/store.ts`

Behavioral and fixture test files (only change those whose existing save success
or deliberately historical setup needs adjustment; retain original assertions):

- `tests/menu/store.test.ts`
- `tests/menu/http.test.ts`
- `tests/menu/validation.test.ts`
- `tests/menu/isolation.test.ts`
- `tests/menu/ingredient-backfill.test.ts`
- `tests/menu/curation-store.test.ts`
- `tests/menu/curation.test.ts`
- `tests/auth/chrome.ts`
- `tests/menu/brave-search-browser.ts`
- `tests/menu/browser.ts`
- `tests/menu/curation-browser.ts`
- `tests/plans/generate.test.ts`
- `tests/plans/store.test.ts`
- `tests/plans/scheduler.test.ts`
- `tests/plans/http.test.ts`
- `tests/plans/scheduler-http.test.ts`
- `tests/plans/curation-integration.test.ts`
- `tests/plans/browser.ts`
- `tests/plans/curation-browser.ts`
- `tests/verification/integration.test.ts`
- `tests/verification/http.test.ts`
- `tests/deployment/postgres-packaging.test.ts`
- `tests/deployment/migration-diagnostics.test.ts`
- `tests/migrations/security.test.ts`

Feature documentation/evidence and org tracking:

- `intent/recipe-search-ingredient-gate/intent.md`
- `intent/recipe-search-ingredient-gate/spec.md`
- `intent/recipe-search-ingredient-gate/plan.md`
- `intent/recipe-search-ingredient-gate/verification.md`
- `org/reviews/*recipe-search-ingredient-gate*`
- `org/messages/*.md`
- `org/status.yaml`
- `org/memory/events.jsonl`
- `org/memory/context.md`
- `org/loop/config.yaml`
- `org/loop/state.yaml`
- `org/loop/history.jsonl`
- `org/loop/archive/weekly-plan-ingredients-before-recipe-search-ingredient-gate/*`
- `workflow-graph.yaml`
- `gates/ledger.jsonl`

If another file must change, update this manifest and obtain bounded peer review
before expanding implementation. No blanket application/test wildcard authority.

## Ordered slices

1. **Tests first.** Add meaningful store and protected HTTP regressions for
   missing, null, empty, malformed and oversized lists. Assert sanitized 400 and
   unchanged complete rows/counts after rejected new and duplicate-source saves.
   Include valid null-yield success. Existing generic-parser tests remain legacy
   tolerant. Run these focused tests against unchanged code and record observed
   failure before changing production behavior.
2. **Narrow server enforcement and fixture adaptation.** Add the parsed nonnull
   ingredient requirement to `saveMenuRecipe` before its transaction. Ordinary
   successful new-save fixtures receive plausible bounded published ingredient
   lists. Historical/backfill tests must still create null-ingredient rows using
   explicit SQL in owned isolated databases (for example clear ingredient_list
   after a valid seed save, then read the row back where needed). Preserve
   expected historical snapshot content and missing-list/read assertions. Never
   add a test bypass to production. Run focused store/HTTP tests to green and
   broader affected regression suites after build.
3. **UI guard and browser proof.** Derive valid-list availability in the existing
   save button, apply the disabled action/explanation with saved-state priority,
   and return early in the handler. Update successful browser fixtures without
   silently adding ingredients to explicitly missing cases. Extend existing menu
   Chrome QA at 320/1440 for unavailable variants, no save requests, saved
   historical truth, membership checking/failure, valid-save behavior, source
   links, keyboard navigation and no overflow. Capture feature-prefixed PNGs and
   inspect them. Run existing twelve-card Brave/menu and URL-curation browser
   regressions. Keep owned servers/profiles/databases cleaned up on failure.
4. **Complete verification and review.** Run commands below on final source,
   record actual results and screenshot observations in `verification.md`, scan
   staged secrets and commit small verified slices. Security review checks exact
   snapshot boundary, no mutation on rejection and preserved admission/transport
   controls. Independent code review checks historical fixtures/compatibility,
   UI state priority and evidence. Address blockers within two review rounds;
   otherwise escalate. Stop at human merge/release boundary.

## Verification commands

- `pnpm run lint`
- `pnpm run typecheck`
- `pnpm run build`
- `pnpm test`
- `pnpm run test:menu`
- `pnpm run test:plans`
- `pnpm run test:family`
- `pnpm run test:auth`
- `pnpm run test:migrations`
- `node --import tsx --test tests/verification/*.test.ts`
- `node --import tsx --test tests/deployment/*.test.ts`
- `node --import tsx tests/menu/browser.ts`
- `node --import tsx tests/menu/brave-search-browser.ts`
- `node --import tsx tests/menu/curation-browser.ts`
- `node --import tsx tests/plans/browser.ts` and `tests/plans/curation-browser.ts`
  when those fixtures change (run each as its own command)
- `python3 -m unittest discover -s tests`
- `python3 scripts/org_loop.py check`, message/memory checks, graph/ledger checks
- `python3 scripts/check_plan_sync.py` using this approved plan and actual base
- `git diff --check`
- `python3 scripts/scan_secrets.py --staged`

Use Node24 and pnpm10.33.0 frozen dependencies. Build before compiled-server
suites. Existing private local cluster/CREATEDB test role and random owned
fixtures only; server fixtures force empty paid keys. Scoped sandbox escalation
for local sockets/server/Chrome and shared Git metadata is preferable to reducing
verification. Follow AGENTS.md inactive generated dev-types recovery only after
its owning server stops. No changes to compiler settings, skipped tests, guards,
private config permissions or production code to accommodate fixtures.

## Risks and limits

The two production edits are small, but many historical fixtures used the new
snapshot-save helper to seed legacy records. Preserve their original missing-list
meaning explicitly; indiscriminate ingredient fixture addition would weaken
backfill and compatibility evidence. Missing ingredient metadata remains visible
and honestly unavailable. Existing sources without structured complete lists
become ineligible for new search saves; this is the requested behavior. No new
remote source verification is implied. No migration, backfill execution against
existing databases, hosted operation or release follows from this implementation.
