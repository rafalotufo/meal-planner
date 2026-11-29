# PM review: Find recipes I’ll enjoy

- Reviewer: product-manager
- Date: 2026-11-28
- Artifact: `intent/recipe-discovery/intent.md`
- Verdict: Accepted for Design
- Source: owner’s explicit implementation request and preceding selection/result interaction discussion in this chat

The feature solves a clear Menu discovery problem: use known enjoyed saved
recipes as preference context instead of making a member compose a search query.
The owner narrowed the recommendation evidence to recipe knowledge. No community
preference data or rating system is required, and explanations must not claim
that other people enjoyed an inferred recommendation.

The owner resolved the material interaction choices: checkboxes/instructions
appear only after Find recipes I’ll enjoy; the selection count and Find recipes
row sits immediately below the green instruction box; result presentation uses
the existing recipe search style. The same-page result, Change selection and
Back to menu flow builds on the conversation without expanding to a new page.
The mock’s example recommendation list is not the implementation contract.

The recipe set can encode unrelated preferences. Acceptance requires discovery
that can retain distinct tastes, not a forced intersection. One seed is enough;
each result needs a plausible link to at least one selected seed. Neither a
numeric probability nor guaranteed preference can be inferred from this input.
Selected recipe sources are excluded from discoveries; regular duplicate-save
handling is sufficient for other already-saved results.

Current Menu controls already manage card rendering, URL curation polling and
removal-dialog selection (`app/menu/menu-controls.tsx`); the new mode must not
reuse or break that separate state. Existing result presentation lives in
`app/recipe-search.tsx` and `app/search-notebook.tsx`. Published ingredient lists
are optional on `Recipe` (`lib/recipes/types.ts`), so missing data needs honest
handling rather than invention. Server-authoritative selection resolution is
necessary because saved menu content belongs to a required family context.

The Brave runtime already bounds discovery, safe source work, curation and
shared pools (`lib/recipes/parallel-search.ts` and
`intent/brave-parallel-recipe-search/spec.md`). A search per selected recipe
would silently multiply cost and latency. Design must specify a finite seed cap,
pagination policy, inference/retrieval budget and source-to-seed explanation
contract. These are engineering choices for independent design review, not
unanswered owner scope questions. Preserve ordinary search behavior and current
synthetic-principal restrictions.

Accept local implementation through the normal architect, independent design
review, senior-developer verification, security and code review dispatches.
No code before design/plan approval. No new schema or persistent taste profile
is required by the product intent. No paid live QA, hosted operation, push,
merge or release follows from this acceptance.

Validation: documentation-only PM dispatch. `git diff --check`, org message
validation and staged secret scan are recorded before commit. No application
tests, provider calls or browser verification are claimed in this review.
