# PM review: recipe discovery variety correction

- Reviewer: product-manager
- Date: 2026-11-28
- Artifact: `intent/recipe-discovery-diversity/intent.md`
- Verdict: Accepted for Design

The owner reports a clear defect against the accepted discovery outcome:
different websites for one meal are presented as new recipes the member might
enjoy. Reported clusters include Sloppy Joe Stuffed Peppers and Italian Sausage &
Ricotta Stuffed Shells across repeated searches with different favourites. This
is sufficient scope to proceed; another preference questionnaire is unnecessary.

The predecessor accepted intent asks for useful close matches and adjacent
discoveries while preserving unrelated tastes. Its spec/plan guarantees source
grounding, URL uniqueness, bounded work and seed interleaving, but not dish-level
variety. Its completion record honestly disclaims live quality or balanced
recall. Preserve that historical evidence; it does not establish that the current
duplicate-heavy customer result is acceptable.

Current implementation supports a concrete diagnosis: planner instructions ask
for one adjacent dish/direction per seed and the composed query quotes each
complete phrase (`lib/recipes/discovery-planner.ts:26,37`). The source pipeline
fills the first11 eligible discovery slots before curation and tracks URLs
(`lib/recipes/parallel-search.ts`), while `lib/recipes/discovery.ts` interleaves
by seed without a dish-equivalence step. A list of source-valid URLs can therefore
still repeat the same meal. Require a failing duplicate-heavy end-to-end fixture
and the customer examples, not just stronger wording in a model prompt or a
test of URL uniqueness.

Accept bounded retrieval variety plus one useful representative per equivalent
dish, including small title differences. Keep genuinely different dishes even
when their broad category overlaps; different curries must not be collapsed just
because they are curries. Fewer verified distinct results are an honest success;
no fixed count, guaranteed seed balance or enjoyment is added to the contract.

Architecture must define how equivalence and representative selection work using
existing evidence and within current ceilings. An explicit independently reviewed
redistribution of the total12 model calls is allowed; additional calls, retries,
per-seed searches or a second provider are not. Preserve1 Brave/20hits,
24safe fetches,1200 output tokens/call, per-call/aggregate bytes, shared pools,
single60second deadline and ordinary search behavior.

Existing Menu selection/results presentation, source verification, transient
rationales, exact snapshot saving and auth/family/synthetic/privacy boundaries
remain. The stopped development server stays stopped; only owned temporary QA
servers/databases with empty paid keys may be used. Existing `next-env.d.ts`
generated edits stay untouched. Independent design review precedes code and
security/code reviews precede human merge. No hosted, paid live QA, configuration,
schema/dependency, merge or release authority follows.

Validation: documentation-only PM dispatch; diff check, org checks and staged
secret scan recorded before commit. No application/provider/browser pass is
claimed by this review.
