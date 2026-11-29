# Recipe search ingredient requirement — specification

- Author: architect
- Date: 2026-11-28
- Status: Approved
- Gate scope: Local implementation under org peer review; merge and release remain separate
- Independent review: `org/reviews/design-recipe-search-ingredient-gate-001.md` (source `f767a11`)
- Input: accepted sibling `intent.md` (PM `fa07fb2`)

## Outcome and contract

An unsaved recipe search card may be added to the menu only when its
`ingredientList` passes the existing `parseIngredientList` validator in
`lib/recipes/ingredients.ts`. Keep search cards and source links visible when
that list is unavailable. Missing, null, malformed, empty, invalid-text,
overlong, too-many-lines and aggregate-oversize lists are unavailable. Preserve
the complete-list bounds, source association and null-yield allowance defined
by `intent/weekly-plan-ingredients/spec.md`; add no alternate extraction,
model inference, source refetch or partial-list fallback.

This is the existing reviewed client-submitted snapshot boundary. Validating
shape does not establish a new cryptographic provenance or independently verify
remote source contents. No claim of remote re-verification is made.

## UI behavior

In `app/menu/save-recipe-button.tsx`, derive availability with the existing
shared validator. Keep the existing component boundary and state machine.

1. A known saved recipe (`state === 'saved'` or `status === 'saved'`) retains
   “Added to menu”, its disabled action, and the View menu link even when its
   search card has no ingredient list. This preserves historical saved state.
2. An unsaved recipe without a valid list has a disabled “Add to menu” action
   and visible text: “Ingredient list not found. This recipe cannot be added to
   your menu.” Expose the explanation to assistive technology through the
   existing status region and a stable `aria-describedby` association. Use
   React `useId` if a unique description ID is needed; do not derive DOM IDs
   from untrusted titles or URLs. The native disabled action and visible text
   must hold while membership is checking or unavailable, including failure
   states. Membership lookup may continue so historical saved recipes reconcile.
3. Unsaved recipes with a valid list retain existing checking, saved, pending,
   retry-check, retry-save, expired-session and changed-family behavior.
4. The save handler independently returns before constructing a request when
   ingredient validation fails. A disabled button alone is insufficient.
5. Preserve source links, card rendering/filtering/sorting/notebook retention,
   request cleanup and membership chunk limits. No new client state is needed.

When an unsaved missing-list card also has an authentication/family error, the
existing recovery guidance may be retained alongside the ingredient explanation;
it must not enable adding. Known saved state always has priority over the new
unavailable presentation.

## Server enforcement and compatibility

`saveMenuRecipe` in `lib/menu/store.ts` is the snapshot-save effect used by exact
POST `/api/menu`, distinct from direct URL import/curation. Require both a valid
`parseMenuRecipe` result and nonnull valid `ingredientList` before starting its
transaction. `parseMenuRecipe` already validates any present nonnull list; use
that parsed result rather than duplicating ingredient bounds. Reject unavailable
snapshots with the existing `FamilyError(400, 'Invalid request')` contract before
lookup, insert or duplicate-source success. A duplicate-source attempt lacking
valid ingredients must fail without mutating existing metadata or timestamps.
Valid duplicate saves retain idempotent unchanged-row behavior.

Do not strengthen the general `parseMenuRecipe`, `parseSavedMenuEntry`, row reader,
plan parser, or `completeMenuRecipeCuration` to require ingredients: they read
historical records and serve the separate URL curation path. Keep existing exact
body keys and size/deadline policies. An omitted ingredient field can still be
parsed as historical data; it cannot pass the new save-effect rule. No change is
needed to route dispatch, Proxy bypasses, menu authority, family/admission guard,
synthetic principal privileges, locks, SQL, schema or runtime metadata.

Direct URL import, pending/failed/retry curation, explicit ingredient backfill,
existing menu reads/removals/category updates and weekly planning/finalization
must retain current behavior with missing ingredient data. No migration or data
cleanup is part of this change.

## Acceptance and evidence

- Pure parser coverage continues proving legacy absence/null round trips and
  complete-list validation. Store tests prove missing/null/invalid rejection for
  a new source and duplicate source, with unchanged database rows after errors;
  valid null-yield saves succeed. Retain family isolation/admission assertions.
- Protected real HTTP tests exercise exact POST `/api/menu`, proving sanitized
  400 errors with private/security headers and zero writes for unavailable
  lists, while valid saves and existing duplicates remain successful.
- Real owned Chrome/server/database QA at 320 and 1440 widths includes missing,
  null, empty/malformed and valid search cards, checking/error membership states,
  a preexisting saved missing-list recipe, source links and no horizontal
  overflow. Check no save request is sent for unavailable cards; valid cards
  still save and reconcile. Capture and inspect screenshots. Keep prior menu
  and twelve-card Brave membership regressions passing.
- Test fixture updates supply valid ingredient data where they mean to create
  new snapshots. Tests specifically modeling historical missing ingredients use
  owned test-database SQL or existing legacy fixtures to establish that state;
  do not remove historical/backfill assertions or change them to available lists.
- Run required lint/typecheck/build, relevant regression suites and workflow
  checks. Record actual command exits/counts and visual inspection in sibling
  `verification.md` before independent security/code review.

## Grounding and authority

Read installed Next16.4.6 Server and Client Components and Route Handlers guides
(`node_modules/next/dist/docs/01-app/01-getting-started/05-server-and-client-components.md`
and `15-route-handlers.md`; same-version main supplied them during frozen install).
Use existing Client Component and protected Route Handler boundaries. Local owned
fixtures/empty paid keys only. No hosted operation, deployment, release, push or
merge. Org peer acceptance opens code; independent reviews precede human merge.
