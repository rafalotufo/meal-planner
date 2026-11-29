# Recipe card source links — implementation plan

- Author: architect; date: 2026-11-29
- Status: Approved
- Scope: local implementation only; human merge/release gates remain
- Independent review: `org/reviews/design-recipe-card-links-001.md`
- Base: c53314cd9560e98570e4c6e160dab09626a7cff0

## Files that change

- app/recipe-card.tsx
- tests/menu/recipe-card-links-browser.ts
- org/merge/recipe-discovery-main-2026-11-28/reconcile.py
- tests/test_recipe_discovery_main_merge.py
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

## Verification-driven historical-loop amendment

Python workflow regression found the historical discovery merge verifier assumes
its completed loop will remain at the live `org/loop/` paths forever. Starting
this authorized feature correctly preserves that loop in
`org/loop/archive/recipe-discovery-diversity-before-card-links/`, then initializes
a new loop; the historical verifier must accept this exact relocation.

Before changing the verifier, add regression coverage for a valid complete
archived loop and preserve failing baseline evidence. Compare all expected direct
files from the immutable captured operational-feature loop against one complete
location: either live `org/loop/` or the exact archive above. Every required file,
including README.md, must exist and match bytes in that one location. Do not
combine matching files across locations, search arbitrary archives, change origin
hashes/manifests or relax any other preservation check. Copy the unchanged live
README into the archive only after confirming it matches the captured origin.

Verify valid live and archived layouts pass; missing and tampered archived files
fail when the live loop no longer matches; a split/mixed layout fails. Retain all
existing mutation tests and rerun the complete Python workflow suite. Record the
actual baseline failures and corrected results in verification.md. This is a local
workflow-verification compatibility correction, with no application scope or
hosted authority expansion. Independent design addendum:
`org/reviews/design-recipe-card-links-001.md`.
