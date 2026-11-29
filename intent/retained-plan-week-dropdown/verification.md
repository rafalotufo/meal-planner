# Retained plan week dropdown — local verification

- Date: 2026-11-28
- Author: senior-developer
- Scope: approved local implementation; independent security/code review and human merge/release remain separate

## Change and tests-first proof

Added `PlanView.availableWeeks`, read as week keys only in the existing guarded
family transaction with bound `user.familyId`, newest first. Recent past-final
history keeps its separate twelve-entry bound. The server page now renders a
labelled native required select and explicit GET form. Missing plans show a
non-date placeholder; empty families get disabled controls and truthful guidance.

Before editing application code, the new real PostgreSQL store test failed:
`node --import tsx --test --test-name-pattern='retained week choices' tests/plans/store.test.ts`
returned exit1 because `availableWeeks` was undefined instead of the expected19
own-family weeks. After implementation it passed (1/1, exit0). It covers more
than12 past weeks, an old draft, current/future drafts, foreign-family exclusion,
unchanged twelve-final history, unavailable requested week and empty family.

Protected HTTP coverage verifies actual select/label/form markup, existing
selected option, no calendar input, missing-week placeholder, empty controls and
unchanged no-plan guidance. Existing auth/origin/stale/read-only behavior remains.

## Command results

All commands below completed with exit0 on final application source:

| Command | Result |
| --- | --- |
| `pnpm run lint` | Passed, zero warnings |
| `pnpm run typecheck` | Passed, Next route types plus strict TypeScript |
| `pnpm run build` | Passed, Next16.4.6 production webpack build |
| `pnpm run test:plans` |43 tests passed |
| `pnpm run test:menu` |95 tests passed |
| `pnpm run test:family` |35 tests passed |
| `pnpm run test:auth` |16 tests passed |
| `pnpm test` |123 recipe/photo/pure regression tests passed |
| `node --import tsx --test tests/deployment/*.test.ts` |44 tests passed |
| `python3 -m unittest discover -s tests` |7 tests passed |
| `python3 scripts/org_loop.py check` |0 violations |
| `python3 scripts/org_message.py check` |0 violations |
| `python3 scripts/workflow_state.py check` |Consistent graph/ledger |
| `git diff --check` |Passed |

The new worktree initially lacked private test database configuration. A first
minimal test-role config enabled the red/green test but caused broader restricted
runtime fixtures to fail before their assertions. Recreated the owner-only
local configuration from the existing dedicated cluster credentials (no provider
keys copied or credentials printed), then reran all affected suites successfully.
No development database migration, hosted operation or permission change occurred.
The HTTP option-text assertion was corrected for React's normal HTML text
separator. A browser fixture email was corrected to the existing valid Gmail
identity format. Native select keyboard selection uses trusted key events for
standard type-ahead because this macOS headless Chrome ignores End navigation.

## Real Chrome and visual inspection

`node --import tsx tests/plans/browser.ts` completed exit0 with owned migrated
random database, restricted runtime server, isolated headless Chrome profile and
empty paid keys. The full existing plan/modal/photo/classification regression
remained green. New cases at320/1440 prove:

- Empty native select and submit are disabled; no calendar input exists.
- Missing requested week uses an empty placeholder; every dated option equals
  the complete descending database list, excluding foreign/nonexistent weeks.
- Native type-ahead selects the oldest retained draft beyond recent12 history
  links; Tab/Enter submits GET and opens its actual one-recipe plan.
- The resulting select retains that week, label/focus are visible, target height
  is at least44px, and page/control bounds have no horizontal overflow.

Inspected all four committed PNGs:
`org/reviews/retained-plan-week-dropdown-empty-320.png`,
`org/reviews/retained-plan-week-dropdown-empty-1440.png`,
`org/reviews/retained-plan-week-dropdown-populated-320.png`,
`org/reviews/retained-plan-week-dropdown-populated-1440.png`.
Both widths show readable labels and intact native controls. Mobile wraps the
submit button below the select; desktop keeps them inline. The populated images
show the selected old draft and emerald keyboard focus ring. Expected fixture
HTTP errors are filtered by existing browser assertions; no unexpected console
errors remain. Finally cleanup stopped owned Chrome/server and removed its
random database/profile. Regenerated historical screenshots were restored to
HEAD; only new feature screenshots are retained.

The staged secret scan and approved-plan manifest checks accompany the local
implementation commit. Orchestrator owns final memory digest and audit-state
checks after separate review turns; no developer self-approval is implied.
