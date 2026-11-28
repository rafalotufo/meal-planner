# Recipe discovery variety — corrective intent

- Author: product-manager, from Rafael’s reported discovery defect
- Date: 2026-11-28
- Status: Accepted for Design under the org PM intent gate
- Source: repeated manual searches return different websites for the same meal,
  including clusters titled **Sloppy Joe Stuffed Peppers** and
  **Italian Sausage & Ricotta Stuffed Shells**, with different selected favourites.
- Predecessor: `intent/recipe-discovery/intent.md`, `spec.md`, `plan.md` and
  `completion.md`; preserve their completed verification/review history.
- PM review: `org/reviews/intent-recipe-discovery-diversity-001.md`

## Defect and desired outcome

Find recipes I’ll enjoy should help a family discover different dishes connected
to its selected favourites. The current result list can instead contain several
publishers’ versions of one suggested meal. Unique source URLs and source-valid
cards do not satisfy the original discovery intent when the meals are equivalent.

Correct both the narrow retrieval tendency and the missing dish-level selection.
Within the existing bounded request, seek a varied candidate pool and return at
most one useful source-verified representative per equivalent dish. Fewer honest,
distinct results are preferable to padding the list with copies. Preserve
separate tastes when multiple unrelated favourites are selected; do not force
every result to share one theme or collapse meaningful recipe differences.

## Accepted corrective scope

1. Adjust discovery planning/retrieval so one seed does not inherently constrain
   all retrieval to one exact adjacent dish. Represent multiple useful discovery
   possibilities without multiplying Brave calls or discarding unrelated seeds.
2. Make candidate/result selection aware of equivalent meals across different
   sources, including minor title/wording differences. Exact URL uniqueness alone
   is insufficient. Select one representative of equivalent recipes, while
   retaining genuinely different dishes even when they share a category,
   ingredient or broad name, such as meaningfully different curries.
3. Retain the original seed linkage and honest culinary rationale for every
   accepted recommendation. Popularity, measured enjoyment and other-user
   preference claims remain outside the available evidence. Selected favourites
   remain excluded as discoveries and every result still requires its own
   observed recipe-source evidence.
4. Preserve the existing one-to-six current-page selection interaction, same-page
   SearchNotebook results/filter/sort/save style, Change selection, Back to menu,
   retry/cancellation and snapshot-save contracts. No UI redesign or persistent
   preference/deduplication history is required for this correction.
5. Preserve one Brave request/20 initial hits, at most24 safe source attempts,
   at most12 total tool-free model calls with1200 output tokens per call,
   existing per-call/aggregate byte caps, shared source2/model12 pools and the
   single60second parent request deadline. The architect may explicitly
   redistribute that model budget for independent review; no extra selection
   call on top of the current ceiling, retries, per-seed search multiplier,
   alternative provider or duplicate photo fetch pass is implied.

## Acceptance criteria

- A duplicate-heavy source fixture reproduces the reported defect before the
  fix: distinct URLs provide equivalent meals. After correction, variants of
  **Sloppy Joe Stuffed Peppers** and **Italian Sausage & Ricotta Stuffed Shells**
  yield at most one representative of each equivalent dish. Different title
  wording must not trivially bypass the policy.
- A bounded pool containing many equivalent early hits plus later genuinely
  different, relevant dishes can produce distinct results rather than exhausting
  all curator slots on the repeated meal. Verification exercises the actual
  provider path, not only a standalone title/URL helper or an assertion that
  source URLs differ.
- A pool containing only equivalent verified meals returns a shorter truthful
  list; it never invents dishes, performs unbudgeted retrieval or fills with
  duplicate variants to reach a target count.
- Mixed unrelated seeds retain their own discovery directions and valid seed
  associations. Fixtures also preserve meaningfully distinct dishes with shared
  broad names/ingredients so deduplication does not become blanket category
  suppression. No fixed result count, guaranteed balanced recall or guaranteed
  enjoyment is promised.
- Existing source association/quote checks, family/current admission, Google-only
  discovery, canonical Host/origin/method/security boundaries, cancellation,
  failure semantics, exact save validation and private-data rules still pass.
  Ordinary recipe search keeps its existing public behavior.
- Strict TypeScript, lint, build and relevant provider/menu/auth/deployment and
  workflow regressions pass with actual evidence. Real owned browser QA confirms
  distinct result cards still use the shared Menu discovery presentation on
  mobile and desktop. Independent security/code reviews precede human merge.

## Grounding and next stage

`lib/recipes/discovery-planner.ts:26` currently requests one adjacent dish or
direction per seed; line37 wraps each complete phrase in quotes. This can narrow
retrieval toward repeated versions of that dish. `lib/recipes/parallel-search.ts`
currently takes the first11 eligible discovery recipe sources before curation;
source/result deduplication tracks URLs. `lib/recipes/discovery.ts` interleaves
accepted results by seed but applies no equivalent-dish policy. These mechanisms
plausibly explain the observed result clusters; deterministic failing fixtures
must establish the corrective behavior before application edits.

Architect specifies the bounded varied-retrieval and dish-equivalence selection
strategy, evidence/validation policy, representative ordering, failure behavior
and any within-ceiling budget redistribution in sibling spec/plan. Independent
peer approval precedes test-first implementation. No unanswered owner product
question blocks this corrective design dispatch.

## Operational limits

No schema/data migration, dependency, new provider/configuration, hosted action,
paid live QA, push, merge or release is authorized. The owner asked to stop the
dev server; do not restart it. Verification may start and clean up only owned
temporary fixture servers with empty real paid keys and owned isolated databases.
Do not stage the pre-existing generated `next-env.d.ts` change. Preserve the
predecessor audit records; this is a new defect loop with its own six-turn budget,
not an extension of the solved predecessor. Human merge/release gates remain.
