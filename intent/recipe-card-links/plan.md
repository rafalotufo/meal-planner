# Recipe card source links — implementation plan

- Author: architect; date: 2026-11-29
- Status: Approved for local implementation
- Independent review: `org/reviews/design-recipe-card-links-001.md`
- Base: c53314cd9560e98570e4c6e160dab09626a7cff0

## File manifest

- app/recipe-card.tsx
- tests/menu/recipe-card-links-browser.ts
- intent/recipe-card-links/intent.md
- intent/recipe-card-links/spec.md
- intent/recipe-card-links/plan.md
- intent/recipe-card-links/verification.md
- org/reviews/recipe-card-links-*.png

Orchestrator owns workflow graph, loop archive/state, status, messages and reviews.

## Slices

1. Commit accepted intent/audit on the intent branch. Commit peer-reviewed spec
   and plan on the next branch, after independent approval and before app edits.
2. Add a focused real Chrome fixture using existing isolated DB/server/browser
   helpers. Verify desired anchors fail on existing component before changing it.
   Replace image div with a named anchor, wrap title in anchor, remove View recipe.
   Verify loaded/missing/failed photos, title link, safe new-tab attributes,
   keyboard focus and activation, independent save and saved-menu controls,
   no overflow and inspect 320/1440 screenshots. Commit implementation/evidence
   together on the next stack branch.
3. Independent security and code review, resolve findings, record evidence and
   stop at human merge gate on a final review branch. One new branch per commit.

## Checks and limits

Run pnpm run lint, pnpm run typecheck, pnpm run build; then focused Chrome QA,
pnpm test, pnpm run test:menu and Python workflow regressions. Run the existing
menu Chrome regression if new evidence warrants it. Run git diff --check,
plan-sync against the base, org consistency and staged secret scan. Preserve all
strict checks and tests. No new dependencies, dev preview, paid request, hosted
change, push, merge or deployment. Temporary owned fixtures only; cleanup required.

Local Next image and accessibility guides in node_modules/next/dist/docs were
read before implementation. Existing native external anchors are retained.
