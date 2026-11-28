# Independent design review — recipe discovery

- Reviewer: reviewer, independent of the product manager and architect.
- Date: 2026-11-28
- Reviewed source: `391a2ee`, corrected by architect `bb5a2b4` and final `cae568f`.
- Artifacts: accepted `intent/recipe-discovery/intent.md`, sibling `spec.md` and `plan.md`, existing Menu/search/provider runtime.
- Verdict: **Approved for local implementation. No unresolved blocking findings.**
- Scope: org peer specification/plan gate only; no implementation, merge, hosted operation, paid QA or release approval.

### Resolved input-budget finding

[P2, Bugs] The initial full seed context could crowd out legal candidate evidence
under the existing32768-byte curation input ceiling. An independent executable
serialization probe built six valid seed records with160-unit three-byte titles,
600-unit summaries and1599 ingredient-text bytes each. Their envelope was23837
bytes; adding source fields at the existing6000/12000/4000 character caps produced
45954 bytes. The initial reviewer arithmetic using four UTF-8 bytes per UTF-16
unit was incorrect and corrected before the finding was finalized; the planner's
24576-byte cap itself was not exceeded by this probe.

Architect corrections `bb5a2b4` and `cae568f` now reserve measured, JSON-escaped
budgets: each projected seed≤1000bytes, all seeds/envelope≤6144, source≤24576,
query≤1536 and envelope≤128. The joint upper bound is32384<32768 (spec lines89–140).
Full IDs/titles survive; summary prefixes preserve Unicode code points; ingredient
samples keep whole original lines. Candidate evidence is separately sampled and
checked against supplied and original observations. Full deterministic saved
ingredient lists remain unchanged outside the model input. Plan lines72–110
require an actual successful maximal six-seed/source curation fixture, not merely
rejection-on-overflow tests.

The follow-up query correction is also necessary: six otherwise-valid64-character
three-byte branches serialize to1205 bytes despite only423 UTF-16 units and12
whitespace words. The final1536-byte reserve accommodates them without increasing
the32768-byte ceiling or permitting Brave truncation.

## Boundary and handoff checks

**Bugs:** Separate per-seed branches and at-least-one-seed acceptance preserve
unrelated tastes without promising balanced recall. Instructions/count/actions
precede the grid; results reuse actual SearchNotebook filters/sort/cards/save.
Selection limits, cancellation, retry, change/back and focus are explicit
(spec210–271; plan149–183).

**Security:** Exact Menu query mode reuses canonical Host/JWE/current-token/family
authority (`lib/menu/http.ts:29–76`). Google-only discovery, exact bounded body,
server-side same-family IDs and current admission precede paid work (spec26–51).
Planner1+curators≤11 preserves12calls, shared source2/model12 leases/queues,
safe source transport and60second parent (spec163–204). No public exception,
Proxy bypass, synthetic grant, model-chosen fetch URL or persisted rationale.

## Compliance and implementation checkpoints

The plan names exact files, tests-first slices, strict TypeScript fixtures, all
mandatory repository checks, real Chrome320/1440 evidence and separate final
security/code reviews. It preserves historical migrations/grants, existing search
and menu contracts, and human merge/release gates. No new product requirements
or unaccepted design decisions remain.

The following are required implementation proofs already in the design:

- Keep discovery's empty/technical/busy/timeout precedence honest. Current
  `lib/recipes/parallel-search.ts:89–93` lets an explicit rejection precede a
  technical failure; discovery's stated policy must not silently inherit that
  ordering or change ordinary search unintentionally.
- Exercise cross-handler shared admission, abort-ignoring body/transport leases,
  per-seed branch coverage, byte reservations and total model-call ceilings.
- Confirm actual shared results/filter/sort/membership/save behavior and that
  selection/rationale metadata never widens the persisted Recipe schema.

Validation: independent source/document review and executable serialization probes;
`git diff --check`, org loop/message checks and staged secret scan pass. No
application implementation existed, so no application test, browser, mutation,
provider-success or deployment claim is made at this design gate.

## Narrow stored-ID clarification — approved

Independent amendment review approves architect `e6a7f97`. The original design
used uuid[] despite `menu_recipes.id` being text in both reviewed migration
`drizzle/postgresql/0001_saved_recipe_menu.sql:2` and catalog
`drizzle/postgresql/catalog.json:269`. Bound text[] matches that existing column
and resolves the reported42883 comparison failure. Strict1–6 unique UUID input,
family scope, ready-only selection, LIMIT6, ordering and no writes stay unchanged.
This is a design correction, with no schema/grant or authority expansion. The
earlier review missed the column-type mismatch. No application changes or fresh
application-test result are claimed in this acknowledgment; the developer owns
turn4 validation. Existing peer gates remain valid; plan-sync requires no new
source-specific ledger entry for this narrow correction.
