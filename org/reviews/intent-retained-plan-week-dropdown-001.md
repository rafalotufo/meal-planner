# PM intent review — retained plan week dropdown

- Reviewer: product-manager
- Date: 2026-11-28
- Artifact: `intent/retained-plan-week-dropdown/intent.md`
- Verdict: Accepted for Design

The request specifies an actionable navigation improvement: choose an existing
retained weekly plan from a dropdown instead of guessing a date. Current
`app/plans/page.tsx` uses a required date input; `lib/plans/store.ts` supplies
only twelve past finalized weeks as recent history. Therefore the accepted
scope calls for separate complete family-scoped available-week data and
preserves the existing recent-history contract. Include draft/final weeks,
selected existing week and truthful missing/empty states. This is a local UI
and read-path change with no schema, provider or hosted operation.

The prior active work item `intent/recipe-search-ingredient-gate/intent.md` is
solved, and its accepted spec/plan were read before intake. No conflicting
product requirement or owner clarification blocks Design. Independent design
peer approval must precede implementation. Human merge/release gates remain.
