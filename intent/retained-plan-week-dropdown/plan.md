# Retained plan week dropdown — implementation plan

- Author: architect (combined design/build planning org turn)
- Date: 2026-11-28
- Status: Approved
- Independent review: `org/reviews/design-retained-plan-week-dropdown-001.md` (source `0949173`)
- Inputs: accepted sibling intent and sibling specification
- Authority: local implementation after independent spec/plan approval only

## Changed-file manifest

Application:
- `lib/plans/types.ts`
- `lib/plans/store.ts`
- `app/plans/page.tsx`

TypeScript regression and owned Chrome fixtures:
- `tests/plans/store.test.ts`
- `tests/plans/http.test.ts`
- `tests/plans/browser.ts`

Feature and org evidence:
- `intent/retained-plan-week-dropdown/intent.md`
- `intent/retained-plan-week-dropdown/spec.md`
- `intent/retained-plan-week-dropdown/plan.md`
- `intent/retained-plan-week-dropdown/verification.md`
- `org/reviews/*retained-plan-week-dropdown*` (reports and screenshots)
- `org/messages/*.md`
- `org/status.yaml`
- `org/loop/config.yaml`
- `org/loop/state.yaml`
- `org/loop/history.jsonl`
- `org/loop/archive/recipe-search-ingredient-gate-before-retained-plan-week-dropdown/*`
- `org/memory/events.jsonl`
- `org/memory/context.md`
- `workflow-graph.yaml`
- `gates/ledger.jsonl`

If strict checking reveals an additional typed fixture requires adaptation,
request a bounded manifest amendment before changing it. No unrelated cleanup.

## Ordered implementation

1. Add store regressions first for complete own-family week choices beyond12,
   draft/final/current/future coverage, descending uniqueness, unchanged recent
   final history, empty family and unavailable requested week. Run against
   unchanged production code and record the expected failing result. Extend
   protected HTTP assertions for the form semantics and states.
2. Add required `PlanView.availableWeeks` and the single family-bound week-only
   query in the existing guarded read transaction. Preserve existing history and
   all other queries. Replace the date control with the specified native select,
   real-option defaults and truthful placeholders/empty controls. No new state,
   component, endpoint, dependency or database change. Run tests to green.
3. Extend existing owned Chrome fixture with populated, old-beyond12, missing
   and empty states. Preserve prior fixture assertions. Physically use keyboard
   selection/submission, check GET navigation/selection, label and focus, no
   foreign or nonexistent options, and no horizontal overflow at320/1440.
   Capture feature-prefixed screenshots and inspect them. Clean owned server,
   Chrome profile and random test database in finally, including on failure.
4. Run verification below, record actual exits/counts, red/green evidence and
   inspected images in `verification.md`; commit verified local slices. Hand off
   to separate security and code reviewers. Address blockers within the org's
   two-round limit; stop at human merge/release gates.

## Verification

- `pnpm run lint`
- `pnpm run typecheck`
- `pnpm run build`
- `pnpm run test:plans` (after build)
- `pnpm run test:menu`
- `pnpm run test:family`
- `pnpm run test:auth`
- `pnpm test`
- `node --import tsx --test tests/deployment/*.test.ts`
- `node --import tsx tests/plans/browser.ts`
- `python3 -m unittest discover -s tests`
- `python3 scripts/org_loop.py check`
- `python3 scripts/org_message.py check`
- `python3 scripts/org_memory.py check`
- graph/ledger and approved-plan manifest checks using the existing scripts
- `git diff --check`
- `python3 scripts/scan_secrets.py --staged`

Use Node24/pnpm10.33.0 and frozen dependencies. Use only existing private local
PostgreSQL and distinct restricted test role/random owned databases. Request
scoped sandbox escalation for local sockets/server/Chrome or shared git metadata
as necessary; never weaken checks or guards. If inactive generated Next dev
types conflict after its owned server stops, use AGENTS.md recovery only.

## Risks and review focus

A list derived from existing `history` would omit drafts/current/future and old
retained weeks; assert its independence. A default requested date can falsely
claim an existing plan; assert empty placeholder on missing plans. A familyless
query leaks retained activity; assert another family's unique week is absent.
The additional string list may flow through existing PlanView client/API
serialization; it contains only already authorized own-family week keys. Keep
full retained-week coverage; arbitrary limits would violate the accepted intent.
No hosted action, deployment, migration, push, merge or release is authorized.
