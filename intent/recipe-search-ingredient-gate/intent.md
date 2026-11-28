# Recipe search ingredient requirement — intent

- Author: product-manager, from Rafael's request in this chat
- Date: 2026-11-28
- Status: Accepted for Design under the org PM intent gate
- Source request: “for recipe search, we don't want to allow adding recipe to menu if we haven't found the list of ingredients. implement this intent with ai sdlc org workflow”
- PM decision: `org/reviews/intent-recipe-search-ingredient-gate-001.md`

## Problem and outcome

Recipe search can return a useful recipe card without a complete published
ingredient list. Saving that card creates a menu recipe whose ingredients are
unavailable for later weekly planning. Require a valid complete ingredient list
before a search result may be added to the menu.

## Accepted scope

Keep search results visible and preserve their source links. For an unsaved
result without an available valid `ingredientList`, disable adding and show a
short explanation that the ingredient list was not found. Apply the same rule
at the server snapshot-save boundary so bypassing the button cannot save a
search result without ingredients. A valid list remains eligible for the
existing membership-check and save flow.

Use the complete-list contract already introduced in
`intent/weekly-plan-ingredients/spec.md` and implemented in
`lib/recipes/ingredients.ts`. Absent, null, empty, malformed, oversized and
otherwise invalid lists are unavailable. A curation excerpt, title, summary,
model guess or incomplete/truncated evidence does not establish a complete
ingredient list. Unknown published yield remains allowed by the existing
contract. This requirement does not promise remote re-verification of a
browser-submitted snapshot; retain the reviewed snapshot-save trust boundary.

Already saved results should retain their truthful saved state and menu link,
including historical recipes without ingredients. Existing saved recipes stay
readable and removable; weekly plan generation/confirmation and historical
snapshots retain their existing compatibility rules. Direct URL curation and
explicit ingredient backfill keep their current behavior. Do not make the
general historical recipe parser reject old records merely to enforce new
search-result saves.

## Acceptance criteria

1. Search results with a valid complete published list retain normal add, saved,
   retry and membership-check behavior.
2. Unsaved search results lacking a valid list have a disabled add action and
   a visible accessible explanation at desktop and mobile widths. They remain
   visible and retain their source links.
3. Server snapshot-save requests with missing, null or invalid ingredient data
   are rejected with a bounded sanitized client error and cause no insert or
   metadata mutation, including attempts using an already saved source URL.
4. Tests cover the accepted list, unavailable/invalid list cases, bypassing the
   UI, and historical/read compatibility. No new network fetch, model call,
   inference, retry or extraction policy is introduced to fill missing lists.
5. Required lint, typecheck, build, relevant TypeScript regressions, workflow
   checks and real desktop/mobile browser evidence pass before independent
   security/code reviews and the human merge gate.

## Constraints and boundaries

Preserve the current family/admission checks, exact menu handler protections,
transaction rules, source association and existing complete-list bounds. No
dependencies, schema migration, hosted database operation, deployment, push,
merge or release is authorized by this change. Preserve the previous feature's
audit records when switching the org loop and graph.

Architect specification and implementation plan require independent peer
approval before code. The intent is sufficiently concrete for PM acceptance;
no owner clarification is needed. Human merge and release gates remain intact.
