# Find recipes I’ll enjoy — intent

- Author: product-manager, from Rafael’s requests in this chat
- Date: 2026-11-28
- Status: Accepted for Design under the org PM intent gate
- Source request: “Implement the find recipes I’d enjoy intent using the ai sdlc org workflow.”
- PM review: `org/reviews/intent-recipe-discovery-001.md`
- Interaction reference: `menu-discovery-mock.html` in this folder; sample recommendations are illustrative, not service evidence.

## Problem and desired outcome

Families have saved recipes they enjoyed but must describe their tastes again
to search for something new. Let a current family member select enjoyed recipes
on the Menu page and discover source-verified recipes they may also enjoy.
The selected recipes supply the preference context. Recommendations use culinary
knowledge about ingredients, cooking methods, flavour and texture; they do not
require other people’s ratings, profiles or observed co-preferences.

The owner narrowed the idea to recipe knowledge: “lets focus just on the
knoweledge of the recipes that people enjoy and from that try to find recipes
they are likely to also enjoy.” A selection can express several unrelated tastes.
The system must preserve those separate interests rather than requiring every
result to resemble every selected recipe or inventing a common pattern.

## Accepted interaction

1. Normal Menu has a **Find recipes I’ll enjoy** action. No selection checkboxes
   or selection instructions appear until the member activates it.
2. Selection mode presents a green instruction box: choose one or more enjoyed
   saved recipes, which need not be similar. Directly below it, before the recipe
   grid, show **X recipes selected**, **Cancel** and **Find recipes** together.
   Find recipes stays disabled until at least one eligible recipe is selected.
   Clear visual selection and native accessible checkboxes accompany the existing
   cards. Cancel exits selection mode and restores the ordinary Menu.
3. Explicit Find recipes starts a bounded request. Selection alone causes no
   source or provider effects. Show a clear finding/loading state and allow an
   accessible return/change action that cancels obsolete work.
4. Results replace the selection grid on the same Menu page. Reuse the existing
   recipe search results layout/cards and save action; the owner explicitly said
   “We should use the same style as the recipe search page results.” Do not use
   the mock’s simplified recommendation list as the production result design.
   Show **Recipes you might enjoy**, the selected recipe titles and
   **Change selection**. Include a short honest explanation of a recommendation’s
   connection to at least one selected recipe, within the existing card style.
5. **Change selection** returns to the checkboxes with the previous choices
   intact; **Back to menu** returns to the ordinary saved Menu. Saving a result
   uses the existing same-family snapshot-save behavior, including duplicate and
   failure feedback. It must not silently replace the chosen preference context.
6. Empty, partial, failed and unavailable outcomes remain honest. Failure keeps
   the selection and offers **Try again**. Late responses must not overwrite a
   later selection, cancellation or navigation.

## Scope and quality contract

- Use server-authoritative, currently eligible same-family saved recipes as the
  starting context. The browser selects recipe identities; it cannot assert a
  foreign family, fabricate seed content or grant itself admission. Ready recipes
  are selectable; links whose curation is pending, failed or interrupted remain
  visible but cannot be mistaken for usable recipe knowledge.
- Bound the number and bytes of selected recipes and resolve them with a bounded
  same-family read. The architect selects and documents the finite limit and
  pagination behavior; explain it clearly in the selection UI. Do not introduce
  an unbounded crawl of the family’s saved menu or a storage migration merely to
  keep a temporary selection. Missing ingredient metadata must not be invented.
- Infer plausible tastes from available stored recipe knowledge, preserving
  distinct preferences across a mixed set. Retrieve genuinely new recipe sources
  and validate their own titles/ingredients/methods with the existing safe source
  pipeline. Filter the selected source recipes from recommendations so a member
  is not shown their selected favourite as a new discovery. Other already-saved
  results may retain the normal existing duplicate-save handling.
- Prefer useful close matches and adjacent discoveries. Do not require a common
  ingredient, cuisine or flavour across all seeds. Explanations express culinary
  inference, not invented measured likelihood, other-user endorsement or a
  claimed preference fact absent from the selected recipes.
- Reuse the approved Brave discovery and source-associated curation runtime
  rather than adding a second search provider, autonomous agent loop, model URL
  fetches or duplicated photo fetches. Preserve the current global pools and
  request deadline/cancellation/resource ceilings. If inference requires a change
  to the existing paid request budget, the architect must call it out explicitly
  for independent review before code; no implicit multiplier per selected recipe.
- Keep current family/admission/session/canonical Host/origin/security-header
  boundaries before effects. Do not make the new action a public auth-policy
  exception or broaden synthetic verification-principal capabilities. Keep source
  URLs under existing strict transport protections and model inputs untrusted.
- Do not persist selections, inferred preference profiles or recommendation
  evidence. Existing explicit Add to menu saves only the approved validated recipe
  snapshot fields. Runtime does not log or persist queries, source evidence or
  secrets. A rationale can be transient presentation data; it is not authority
  to extend the exact saved-recipe schema.

## Acceptance criteria

1. On desktop and mobile, ordinary Menu exposes the action without checkboxes
   or instructions. Activation reveals the green instructions, the count and
   action row immediately beneath them, and selectable ready recipe cards.
2. Selection toggles/count, one-recipe and mixed-recipe submissions, cancellation,
   Change selection, Back to menu and retry behave consistently with keyboard
   access and sensible focus. Empty selection cannot dispatch. The finite seed
   limit, not-ready recipes, stale/removed selections and paging are handled
   explicitly without accidentally losing or adding seed identities.
3. Provider requests use only currently authorized same-family seed knowledge.
   Foreign/malformed/duplicate/oversized/unavailable seed input and changed
   admission fail before provider effects with sanitized responses.
4. Deterministic fixtures show that distinct seed preferences can produce
   different relevant recommendations and that selected source URLs are excluded.
   Actual result recipes require their own fetched source evidence; snippets,
   collections, model-generated URLs and fabricated ingredients are insufficient.
5. Results use the existing search result presentation and Add to menu behavior,
   with clear selection context and a bounded, truthful explanation connecting
   each result to at least one seed. Existing recipe search stays intact.
6. Loading, partial success, empty results, provider failure, timeout, cancellation,
   repeated submission and late responses preserve context and obey the reviewed
   per-request/shared-pool limits. No multiplied search per seed or hidden retries.
7. Strict TypeScript, lint, build, appropriate provider/menu/auth/deployment and
   workflow regressions, and real browser QA at mobile/desktop widths pass with
   actual evidence. Independent security and code review precede human merge.

## Current implementation evidence and design questions

- `app/menu/menu-controls.tsx` already owns interactive saved cards and their
  removal/curation polling. Add the explicit mode without conflating its existing
  removal-dialog selection or disrupting bounded polling and focus behavior.
- `app/recipe-search.tsx` and `app/search-notebook.tsx` own the existing search
  results presentation, request state and save integration; reuse relevant
  presentation rather than implementing a divergent grid.
- `lib/recipes/types.ts` contains card title, summary, source, optional category
  and published ingredient list, but not an observed preference profile.
- `lib/recipes/parallel-search.ts` currently has one Brave request, at most24 safe
  source attempts and12 tool-free source-curation calls. The sibling existing
  Brave spec records the1200 output-token cap, shared source2/model12 pools and
  parent60second request deadline. The architect must design recommendation
  inference/retrieval within explicit reviewed bounds and preserve ordinary search.
- `lib/menu/store.ts` and exact save validators preserve family-scoped snapshot
  saves. Temporary recommendation explanations must not silently widen them.

Architect resolves exact request/response contracts, seed cap/pagination policy,
the bounded inference/retrieval strategy, source-to-seed attribution and shared
result presentation in sibling `spec.md` and `plan.md`, then obtains independent
peer approval. No unresolved product decision blocks that design dispatch.

## Out of scope and authority

No collaborative filtering, external reviewer/person tracking, fabricated
“people also liked” claims, preference-history database, ratings UI, feedback
collection, new dietary/health claims, generated recipes, general recipe editing,
weekly scheduler change, new hosted data/schema/grant operations or provider
account/settings changes. No deployment, push, merge, release or real paid QA
request is authorized by this implementation request. Use owned isolated local
fixtures with empty paid keys. Human merge/release and exact hosted-operation
gates remain intact under `org/protocol.md`.
