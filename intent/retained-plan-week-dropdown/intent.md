# Retained plan week dropdown — intent

- Author: product-manager, from Rafael's request in this chat
- Date: 2026-11-28
- Status: Accepted for Design under the org PM intent gate
- Source request: “I link to open a retained week in the plan page should have a dropdown filter for the days/weeks where a plan exists, and not a calendar picker. IMplement this intent with ai sdlc org workflow”
- PM decision: `org/reviews/intent-retained-plan-week-dropdown-001.md`

## Problem and outcome

The plan page's “Open any retained week (Sunday)” date input asks family members
to guess which dates have a plan. Replace that calendar picker with a dropdown
of weeks that actually have a retained family plan, so choosing a week reliably
opens an existing plan.

## Accepted scope

Use a labelled native select and the existing “Open week” GET submission to
`/plans?week=YYYY-MM-DD`. Each dated option represents one stored plan week for
the current family, newest first, labelled “Week of YYYY-MM-DD”. Include every
retained draft and finalized plan, including older weeks beyond the recent
history's twelve-link limit and current/future plans. Never invent options for
dates without a stored plan. The existing recent finalized-history links remain
unchanged; they cannot supply the complete dropdown because `readPlans.history`
is restricted to past finalized weeks and twelve results. Provide separate
family-scoped available-week data rather than weakening that history contract.

When the displayed plan exists, select its week. When the requested/default
week has no plan, show a non-date placeholder inviting selection; keep existing
no-plan guidance and allow choosing an available week. When no retained plan
exists, show a clear empty message and disable selection/submission. Preserve
valid direct week URLs, latest-plan navigation, invalid-query handling and
existing plan actions. No automatic submission or extra client state is needed.

## Acceptance criteria

1. The retained-week form has an accessible labelled native dropdown instead
   of a calendar/date input and retains its explicit “Open week” action.
2. Dated choices are unique, newest first, and include all stored draft/final
   plan weeks belonging to the signed-in family, regardless of age or the
   recent-history limit. Other families' plan weeks never appear.
3. The displayed existing plan's week is selected. Empty/no-matching-plan states
   provide truthful guidance and never offer nonexistent dates as plan choices.
4. Selecting and opening a week loads its existing plan via the current GET
   query contract; direct links and latest-plan/history links retain behavior.
5. Required lint, typecheck, build, relevant TypeScript plan regressions,
   workflow checks and real desktop/mobile browser evidence pass before
   independent security/code reviews and the human merge gate. Exercise
   keyboard accessibility, no overflow, empty state, older retained plans and
   family isolation.

## Constraints and boundaries

Preserve server-only family/admission checks, transaction/read policies,
synthetic principal restrictions, plan status/editability rules and current
storage. Use the existing family owner derived server-side for all week reads.
No dependencies, schema migration, hosted database operation, deployment, push,
merge or release is authorized. Preserve previous feature audit records when
switching the loop and graph. Architect spec and plan require independent peer
approval before code.

The request is sufficiently concrete for PM acceptance. The date-picker
replacement is interpreted as week-level plan navigation because stored plans
are keyed by Sunday week starts, rather than introducing per-day plans or
filtering recipe cards. No owner clarification is needed.
