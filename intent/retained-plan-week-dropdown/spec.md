# Retained plan week dropdown — specification

- Author: architect
- Date: 2026-11-28
- Status: Approved
- Independent review: `org/reviews/design-retained-plan-week-dropdown-001.md` (source `0949173`)
- Input: accepted sibling `intent.md` (PM commit `72584f1`)
- Authority: local implementation only; human merge/release gates remain

## Data contract

Add required `availableWeeks: string[]` to `PlanView`. In `readPlans`, after
`requireMember` and within its existing transaction, select only `week_start::text`
from `meal_plan_weeks WHERE family_id=$1 ORDER BY week_start DESC`, binding
`user.familyId`. Include all stored draft/final weeks, past/current/future, without
the recent-history limit. The existing database Sunday/date and unique
`(family_id, week_start)` constraints provide valid distinct week keys. Fetch no
recipe payloads for this list and add no separate transaction or client request.

Preserve `history` exactly: past finalized plans only, newest first, maximum12.
Preserve selected-plan resolution, approvals, suggestions, menu, editability and
admission rechecks. Existing APIs returning `PlanView` may add this field; their
identity, headers and method policies remain unchanged. Query parameters never
supply the family owner. No new endpoint, permission, schema or dependency.

## Form behavior

Keep the `/plans` page a Server Component. Replace only the retained-week date
input with native `select#history-week[name=week]`, its associated label reading
“Open a retained week (Sunday)”, and the existing “Open week” submit button.
Use a native form with explicit `method="get" action="/plans"`, preserving
`/plans?week=YYYY-MM-DD`; do not add automatic submission or client state.

Each dated option comes directly from `view.availableWeeks`, labelled
“Week of YYYY-MM-DD”. Existing displayed plans select `view.plan.weekStart`.
When no displayed plan exists, default to an empty-value disabled placeholder,
“Choose a retained week”; do not select a nonexistent requested/current date or
silently choose another plan. Keep the select required so opening needs a real
choice. If no available weeks exist, use “No retained weeks available”, disable
the select and submit button, and show “No retained plans are available yet.”
The existing no-plan guidance remains. Errors/invalid queries keep existing
branches and never masquerade as an empty successful read.

Retain recent-history links, Latest plan, direct URLs, recipe cards and plan
actions. Preserve minimum44px targets, visible focus and wrapping/no overflow at
320px and1440px. Remove obsolete local selected-date/currentWeek computation
only if it becomes unused. The select needs no new component boundary.

## Acceptance and proof

Store tests establish more than12 past finalized weeks, an older draft,
current/future stored weeks, and another family's distinct week. Assert the
complete descending unique own-family `availableWeeks`, unchanged12-link
history, empty list for an empty family and unchanged unavailable requested-week
resolution. Existing admission/isolation tests remain authoritative.

Protected HTTP tests assert select markup/no date input, correct options and
selected value, missing-week placeholder and empty disabled controls. Browser QA
uses the owned real Chrome/server/database helpers and empty paid keys. At320
and1440 widths, inspect screenshots of populated and empty controls, select an
older week beyond recent history and submit via keyboard, verify the resulting
query/content and selected option, visible label/focus, no overflow, and no
foreign/nonexistent date option. Check a missing requested week remains a
placeholder until chosen; navigation remains an explicit GET. Keep existing
plan browser and API regressions passing.

## Grounding and limits

Read installed Next16.4.6 guides:
`node_modules/next/dist/docs/01-app/01-getting-started/05-server-and-client-components.md`
and `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/page.md`.
Retain async searchParams and existing server-side data access. The complete
week-only list intentionally grows with retained plans; no arbitrary truncation
may hide older existing plans. No data writes, migrations, hosted operations,
provider calls, push, merge or release form part of this change.
