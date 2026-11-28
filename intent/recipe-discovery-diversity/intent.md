# Recipe discovery variety — corrective intake

- Date: 2026-11-28.
- Status: Draft for PM review.
- Source: Rafael reports repeated manual searches whose recommendations contain
  different websites for the same meal, including clusters titled Sloppy Joe
  Stuffed Peppers and Italian Sausage & Ricotta Stuffed Shells.
- Predecessor: `intent/recipe-discovery/` and completed loop/reviews.

Discovery must offer different dishes someone may enjoy, rather than multiple
publishers’ versions of one proposed dish. Preserve meaningful separate tastes
from selected favourites. Retrieve a varied pool and select at most one useful
representative per equivalent meal; fewer verified distinct results are better
than filling the list with copies. Similarity of source URLs is insufficient.

Initial code evidence: discovery-planner.ts asks for one adjacent dish/direction
per seed and quotes its complete search phrase. parallel-search.ts selects the
first eleven recipe sources before curation and deduplicates only source URLs.
discovery.ts interleaves by seed but performs no dish-level diversity selection.
These mechanisms plausibly explain the report; fixtures must reproduce it before
application edits. Existing tests verified source grounding, bounds and seed
coverage, not a search-result pool dominated by equivalent meals across sites.

Next: PM accepts the corrective scope, architect designs a bounded amendment,
independent peer review approves before test-first implementation and validation.
Retain the existing selection/results UI, source verification, all authentication
and family boundaries, cancellation and privacy rules. Preserve the one Brave
request/20 hits, at most24 safe source attempts and at most12 total tool-free
model calls/1200 output tokens each, existing shared pools and60second parent
deadline. Redistributing the model budget requires explicit design/review; no
automatic retry, per-seed search multiplier or paid live QA follows.

No deployment, merge, new provider/configuration, dependency/schema/data migration,
hosted operation or restarting the dev server is requested. The user explicitly
asked to stop the dev server; use owned temporary fixture servers only for QA.
