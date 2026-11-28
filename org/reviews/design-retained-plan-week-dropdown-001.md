# Independent design review — retained plan week dropdown

- Reviewer: reviewer, independent of PM and architect
- Date: 2026-11-28
- Reviewed source: `0949173`
- Artifacts: accepted intent and sibling specification/plan
- Verdict: **Approved for local implementation**; no blocking findings or nits
- Authority: org peer spec/plan gate only; human merge/release remain separate

## Bugs, architecture and simplicity

The separate required `PlanView.availableWeeks` list (spec lines11–23) addresses
the actual limitation: `lib/plans/store.ts:29` restricts recent history to past
final plans and12 results. The proposed week-only query includes all retained
drafts/finals while preserving existing history and selected-plan resolution.
The database already guarantees Sunday dates and unique family/week keys in
`drizzle/postgresql/0002_weekly_meal_planning.sql:4` and line11. No calendar-date
generation, deduplication helper or migration is needed.

The native GET select fits the Server Component and async searchParams boundary
(`app/plans/page.tsx:10–13`), replacing the control at line34 without client state.
Spec lines33–41 define existing-plan selection, a disabled empty placeholder
when the requested/default plan is missing, disabled empty-family controls and
unchanged load-error branches. This avoids offering nonexistent dates or silently
choosing another plan. Explicit submission preserves the existing interaction.

## Security and performance

The read remains after `requireMember` in the same guarded transaction
(`lib/plans/store.ts:25–26`), binds the server-derived family ID and selects only
week keys (spec lines11–17). Existing PlanView API serialization gains only the
current authorized family's dates. No user-supplied owner, writes, permissions,
secrets, provider calls or dependencies are introduced.

One indexed week-only query avoids recipe overfetch and per-option requests.
The family/week index exists at
`drizzle/postgresql/0002_weekly_meal_planning.sql:14`. The complete list grows
with retained weeks by explicit accepted scope; an arbitrary cap would hide
valid older plans and violate the feature's acceptance criterion.

## Compliance and verification readiness

Three application files and three TypeScript fixture files are explicitly scoped
(plan lines11–19). Tests-first coverage includes more than12 old finals,
drafts/current/future weeks, another family, empty families and missing requested
dates (plan lines43–47). Protected HTTP and real Chrome proof cover form markup,
keyboard GET navigation, selected values,320/1440 widths, focus, no overflow and
inspected screenshots (spec lines56–64; plan lines53–58). Required lint,
typecheck, build, relevant suites and workflow checks remain (plan lines66–88).
No migration, hosted operation, merge or release is authorized.

This is design review only; no implementation or runtime success is claimed.
Mutation testing belongs to the later implementation review. Validation:
source/artifact inspection and `git diff --check`; secret scan accompanies the
review commit.

Resolved editorial readiness correction: renamed the plan manifest heading to
`## Files that change`, as required by `scripts/check_plan_sync.py:146`. Scope
and design are unchanged.
