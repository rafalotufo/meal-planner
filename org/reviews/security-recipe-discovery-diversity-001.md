# Independent security review — discovery variety correction

- Reviewer: security-researcher; date:2026-11-28; org corrective turn5.
- Candidate: `8c04326`; application `e8c4a20`, HTTP/browser fixtures `a5ceb44`, author evidence `00525dc`, pre-fix RED `f29cf6a`.
- Reviewed against accepted corrective intent/spec/plan, architect `aa80665` and peer review `c1a2ed6`.
- Verdict: **Approved for independent final code review. No blocking security findings.**

## Threat model and source assessment

The new boundaries are untrusted model search directions and untrusted semantic
grouping output. Assets remain family/session authority, server credentials,
source provenance and finite provider capacity. The grouping model receives
bounded observations and can return indices only; it cannot choose endpoints,
write saved data or grant authority.

- `discovery-planner.ts:28–42` enforces exactly two distinct1–3word/32-unit
  directions per seed, internal single hyphen/apostrophe grammar, uppercase
  operator/URL/control rejection and NFKC/space/case duplicate comparison.
  Application-composed unquoted branches retain every seed/direction and actual
  512character/59word/1536serialized-byte bounds. Unicode and negative-word
  operator cases are exercised by the planner tests; no model-supplied URL or
  query endpoint is accepted.
- `discovery-diversity.ts:12–23` uses full observed principal titles and
  Unicode-safe incomplete ingredient/method samples,≤1000serialized bytes per
  preview,≤24previews/24576input bytes and≤8192instruction/schema bytes. Its fixed
  Responses call has no tools, strict schema, `store:false` and1200output tokens.
  No source URL metadata or private seed/session/credential data enters grouping.
- `discovery-diversity.ts:25–35` validates exact exhaustive unique actual-index
  partitions, rejecting missing, repeated, noninteger, foreign or extra fields.
  The server chooses each group's earliest index, sorts by original discovery
  rank and caps10; group ordering cannot select a later publisher or add a recipe.
  Invalid grouping fails closed; no URL-only fallback, padding or replacement
  publisher retry is introduced.
- `parallel-search.ts:20–75` observes the existing bounded24attempt/20s pool before
  grouping, excludes selected sources and reserves grouping bytes/call before
  effects. Planner1+grouping1+curators≤10 retains≤12model calls/491520bytes and
  existing source2/model12 shared body-spanning leases/queues. Ordinary search
  keeps its12candidate path without grouping. Final source/seed quote validation
  and transient exact Recipe snapshot handling are unchanged.
- `discovery-diversity.ts:37–54`, `discovery.ts:10–20` and
  `parallel-search.ts:84–105` propagate the same absolute55s provider deadline
  under request60s. Grouping checks its absolute8s queue/body deadline before
  transport and after validation. Late grouping cannot schedule curator effects;
  provider expiry or parent abort overrides already accepted siblings. Source
  transport/DNS pinning, auth/Host/origin/method/synthetic guards, UI, schema,
  dependencies and persistence code have no corrective diff.

## Independent evidence

Corroborated all126 app/config hashes in the owned build manifest against both
root and `/private/tmp/recipe-discovery-diversity-build-ms8wc5fk`, plus all four
changed recipe tests and both HTTP/browser fixture files. Corrected BUILD_ID is
`Wm4rqt8SCgDQpGcYs7PB4`; root's old `.next` was not used or changed. Root's
pre-existing unstaged next-env.d.ts remains SHA256
`0f70629890b72a0a82e91972cc032c04b658b26c265373cb711cf576bfbf8fcc`.

The private compiled recipe output was absent on the first focused invocation
(exit1, missing files). Ran the copy's strict `tsc -p tsconfig.recipes-test.json`
with command-local Node24PATH (exit0), generating only private `build/recipe-tests`.
Then independently ran:

1. Private compiled diversity/planner/discovery/ordinary-parallel tests: **39pass**, zero failed/skipped/cancelled.
2. `MENU_TEST_BUILD_DIRECTORY=/private/tmp/recipe-discovery-diversity-build-ms8wc5fk node --import tsx --test tests/menu/discovery-http.test.ts`: **1pass** using an owned disposable DB/server and intercepted trusted transports.

These **40distinct passing tests** include both customer examples with fifteen
early publisher aliases plus five later dishes returning six distinct meals;
duplicate-only pool returning one; different curries/unrelated seeds; exhaustive
partition and Unicode bounds; no-refill/no-fallback; shared leases, queue/body
abort and absolute-deadline probes; actual12call/24attempt ceilings; and real
guarded HTTP/snapshot-save behavior. This review does not claim to independently
rerun the author's350Node/7Python/Chrome/build results.

Mutation probe: disabled only the missing-index cardinality check in the private
compiled grouping parser. Its16tests exited1 with **3failures**, including parser,
trusted grouping and actual provider failure/no-fallback assertions. Restored
compiled bytes exactly (SHA256
`757db14f855564d82fc0b4f3b0889211a3ef53b5d2af211a942dd53a743f4e27`),
then the same16tests all passed. No root application/config/source was mutated.
The pre-fix `f29cf6a` test source was also inspected: its original searchTerms
fixture intentionally retained the old planner contract, so its recorded RED
assertions concern meal variety/late starvation rather than schema mismatch.

## Disposition and limits

No required security correction remains. The new model comparison can still
misjudge semantic equivalence from sampled evidence; fixture success is evidence
of enforcement, not live grouping accuracy or Brave recall. Fewer genuine results
remain valid. No real paid request, hosted action, persistent dev preview restart,
source/data migration, merge or release was performed. All owned HTTP fixtures
cleaned up; the verified private build/copy remains intact for final review.
Proceed to independent code review with human merge/release gates unchanged.
