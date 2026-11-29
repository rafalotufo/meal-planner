# PM review: recipe search ingredient requirement

- Reviewer: product-manager
- Date: 2026-11-28
- Artifact: `intent/recipe-search-ingredient-gate/intent.md`
- Verdict: Accepted for Design

The owner's explicit request makes ingredient availability a prerequisite for
new search-result saves. The prior feature intentionally allowed missing data
for historical recipes and confirmed plans; this narrower prospective save
requirement preserves those compatibility rules.

`app/menu/save-recipe-button.tsx` currently enables an unsaved result after a
successful membership check without checking its ingredients. The general
`parseMenuRecipe` in `lib/menu/validation.ts` accepts absent or null ingredient
lists to support historical reads. Enforce the new requirement at the search
save UI and server snapshot-write boundary while keeping historical parsing
compatible. Reuse `parseIngredientList` rather than guessing ingredient
availability from curation excerpts or checking only array length.

Results remain visible with their source links; a disabled add action explains
missing ingredients. Already saved results retain truthful saved status.
Direct URL curation, explicit backfill, existing menu records and weekly plans
remain outside this change. The server must reject an unavailable list before
any save/update, including duplicate-source requests. Existing snapshot trust
semantics remain; no claim of cryptographic source provenance is added.

Next: architect specification and plan, independent peer approval, local
implementation and verification, independent security/code review, human merge
gate. No hosted operation, migration or release follows from PM acceptance.

Validation: documentation-only intake; `git diff --check` and staged secret
scan run before this dispatch's commit. No application tests or browser checks
are claimed by this review.
