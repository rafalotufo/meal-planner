# Independent design review — recipe discovery variety correction

- Reviewer: reviewer; date:2026-11-28; independent of architect/PM.
- Reviewed source: `7961a52`, corrected by `6e9a075` and final `aa80665`; accepted intent `f6bb32f`.
- Artifacts: `intent/recipe-discovery-diversity/spec.md` and sibling plan.
- Verdict: **Approved for local implementation. No unresolved blocking findings.**
- Scope: org peer specification/plan gate only; not application, human merge, paid QA, hosted or release approval.

## Root cause and corrective fit

The current planner quotes one complete adjacent dish; current source acquisition
stops at eleven discovery recipes and only deduplicates URLs. That allows early
publishers of one meal to fill all slots (`discovery-planner.ts:26–38`,
`parallel-search.ts:19,33–51`). Previous review/fixtures established bounded
source provenance but did not challenge a duplicate-heavy pool. Those passes
were insufficient evidence of meal variety, now demonstrated by the owner's
repeated Sloppy Joe Stuffed Peppers and Sausage/Ricotta Stuffed Shells results.

The correction addresses both mechanisms: two broad unquoted directions per
seed, then observe up to24 safe sources before semantic grouping and at most10
final curators (spec17–103). This allows late distinct dishes beyond eleven early
duplicates to compete without extra Brave calls or exhausting curator slots on
aliases. Groups use observed title/ingredient/method samples; aliases/minor
garnishes can share a group while materially different curries remain distinct.
One earliest-ranked representative per group and no slot refill make a shorter
duplicate-only list honest. Group ordering cannot override discovery rank.

## Resolved query-operator finding

[P2, Security/correctness] Removing quotes exposed the predecessor grammar's
acceptance of `chicken -spicy`. An independent executable regex probe reproduced
that acceptance; [Brave's official operator guide](https://api-dashboard.search.brave.com/documentation/resources/search-operators)
identifies leading minus as exclusion. Architect `6e9a075` now requires words
to begin/end with Unicode letters/numbers and permits apostrophes/hyphens only
internally, preserving stir-fry/chef's while rejecting negative-word and loose
punctuation operators. Exact negative/positive regressions are required in plan.
Only application composition supplies OR and recipe operators.
Final `aa80665` also makes duplicate-direction comparison explicit through NFKC,
space and lowercase normalization without changing outgoing validated bounds;
the plan requires rejection of case-only duplicate directions.

## Bounds, safety and proof requirements

Independent serialization probes: twelve32-character three-byte directions plus
application recipe/OR terms yield512 UTF16 units and1282 JSON-string bytes;
three-word branches have at most59 whitespace words. Existing560/70 transform
cannot discard a branch. Twenty-four previews with maximal160-unit three-byte
titles and sampled ingredient/method content serialize23382 bytes (973 per
object in the probe), below24576. Actual per-object/global checks remain required.
Planner1+grouper1+curators10 stays≤12calls; the stated worst encoded inputs sum
475136≤491520. No output-token ceiling or resource pool increases.

Complete unique input-index partitions, full observed principal titles, bounded
samples, fixed endpoints, no model URLs, pre-effect reservation, absolute queue/
body deadlines and underlying-work leases retain the predecessor safety model.
Grouping failure never falls back to URL-only output. Final candidate/seed quote
curation, seed exclusion, family/admission/Host/synthetic boundaries, transient
rationales and the exact shared UI/save contract remain in force. Ordinary search
keeps its12-source path without grouping. Semantic equivalence and live recall
remain model judgments with sampling uncertainty; fixtures cannot prove live quality.

The plan must first reproduce the actual provider-path defect with more than11
early aliases and later distinct observed dishes, using both customer examples,
duplicate-only short lists, mixed seeds and distinct curries. RED must fail the
variety/late-candidate assertion, not merely the new schema. GREEN must exercise
the real provider path, grouping partition enforcement, quote-preserved final
results and actual call/byte limits. Helper-only or unique-URL tests are inadequate.
Strict tests/build and owned320/1440 browser inspection precede final reviews.

Validation: design/source review, official operator verification and executable
serialization/regex probes only; diff/org checks and staged-secret scan pass.
No app tests, live paid query or running dev preview is claimed. The stopped
development server and pre-existing next-env.d.ts dirt must remain untouched.
