# Independent code review — retained plan week dropdown

- Reviewer: reviewer, independent of implementation author
- Date: 2026-11-28
- Reviewed implementation: `474ed61613e685e537c276eed2afaa115f17aa7f`
- Inputs: accepted intent, approved specification/plan and sibling verification
- Security review: `org/reviews/security-retained-plan-week-dropdown-001.md`
- Verdict: **Approved**; no blocking findings or nits
- Authority: independent local code review only; human merge/release remain separate

## Bugs, readability and architecture

`lib/plans/store.ts:30` adds one week-key query, scoped to the bound current
family, newest first. It includes drafts/finals of every retained age; existing
recent-final twelve-entry history at line29 and selected-plan resolution at
line27 are unchanged. The required `PlanView.availableWeeks` contract is explicit
and the return mapping at line34 supplies it. Database family/week uniqueness
and Sunday constraints support distinct valid keys without another helper.

`app/plans/page.tsx:33–43` replaces the date input with a labelled required native
select and explicit GET form. Existing plans default to their stored week;
missing plans use an empty disabled placeholder, and empty families disable both
controls with visible guidance. Only database-returned weeks are dated options.
Invalid-query and failed-read branches at lines25–26 remain distinct from empty
successful reads. Existing history/latest links and plan controls are preserved.
The obsolete selected-date computation/import were removed without unrelated
refactoring. No client state, component, dependency or endpoint was added.

## Security and performance

The added static SQL binds `user.familyId` after `requireMember` inside the
existing transaction (`lib/plans/store.ts:23–30`). Selection cannot supply an
owner. React renders escaped values/text and GET remains a read. Existing auth,
headers, storage and synthetic-principal policies are unchanged. The separate
independent security report agrees and reran isolation/admission coverage.

One indexed query fetches only week keys, without recipe payload or N+1 work.
The complete list's growth with retained plans is intentional approved scope;
truncating it would regress access to older plans. No schema, migration, grant,
provider, hosted, configuration or logging changes are present.

## Test evidence and visual inspection

The new store test (`tests/plans/store.test.ts:217–234`) independently establishes
19 dates, old/current/future drafts, more than12 final weeks, another family's
unique date, missing requested plan and empty-family state. It verifies exact
descending results and unchanged limited final history. Protected HTTP additions
check actual form/select/label markup, selected option, missing placeholder,
empty disabled controls and removal of the date input. Existing assertions remain.

The Chrome extension (`tests/plans/browser.ts:32–39,234–259`) verifies both320 and
1440 widths, complete option equality, foreign/missing-date exclusion, keyboard
type-ahead/Tab/Enter GET navigation to an old draft beyond recent history, selected
week, visible focus, minimum44px target and no overflow. All four feature PNGs
were independently opened with `view_image`: labels and controls are readable,
mobile submission wraps safely, desktop remains inline, and the populated select
shows the old draft with a visible emerald keyboard-focus outline. Existing
history links and read-only historical-plan guidance remain intact.

Reviewed developer verification recording lint/typecheck/build,356 application
regressions, seven workflow regressions and complete owned Chrome QA as passing.
Those broad runs were not redundantly repeated during this bounded review.

Independently tested the new coverage with a temporary mutation: changed only
this new SQL ordering from DESC to ASC, ran
`node --import tsx --test --test-name-pattern='retained week choices' tests/plans/store.test.ts`,
and observed exit1 at line228 with reversed actual dates. Restored the exact
original file in `finally`, reran the same command and observed1/1 passing,
exit0. Thus the test detects the new ordering requirement. Owned random test
databases were cleaned by the fixture; no application change remains.

`git diff --check` and repository staged-secret scan passed for this review.
No merge, deployment or hosted operation was performed or approved.
