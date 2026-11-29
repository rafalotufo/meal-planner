# Recipe discovery variety — corrective implementation plan

- Author: architect; date: 2026-11-28
- Status: Approved
- Independent review: `org/reviews/design-recipe-discovery-diversity-001.md` (source `aa80665`).
- Input: accepted sibling intent f6bb32f and sibling corrective specification V1.

## Files that change

- `lib/recipes/discovery-planner.ts`
- `lib/recipes/discovery-diversity.ts`
- `lib/recipes/discovery.ts`
- `lib/recipes/parallel-search.ts`
- `tests/recipe-discovery-planner.test.ts`
- `tests/recipe-discovery-diversity.test.ts`
- `tests/recipe-discovery.test.ts`
- `tests/recipe-parallel-search.test.ts`
- `tests/menu/discovery-browser.ts`
- `tests/menu/discovery-http.test.ts`
- `README.md`
- `intent/recipe-discovery-diversity/spec.md`
- `intent/recipe-discovery-diversity/plan.md`
- `intent/recipe-discovery-diversity/verification.md`
- `org/reviews/recipe-discovery-diversity-*.png`

Orchestrator owns org/graph/ledger/message/memory/status/review evidence outside
this manifest. Amend exact paths before implementation if evidence requires it;
material design departures need independent review. No Next UI/route/auth files,
config/schema/dependencies or historical predecessor artifacts change. Never stage
pre-existing next-env.d.ts. No running development server or real paid request.

## Ordered slices and verification

1. **Reproduce the actual defect before application changes.** Add a deterministic
   real createDiscoveryProvider20-hit fixture: first>11 observed recipes are one
   meal across publishers/aliases, later sources include distinct related dishes.
   Use the existing planner fixture shape initially so the expected late/variety
   assertion fails for the defect itself, not a schema mismatch. Record command,
   failure assertion and count in verification.md. Cover both customer examples,
   duplicate-only short list, mixed seeds and distinct curries. Model fixtures
   inspect supplied actual observed titles/ingredients/method, not only URLs.
2. **Broaden one bounded query.** Change planner strict schema/parser/prompt to
   exactly2 different1–3word/32char directions per seed (NFKC/space/case comparison,
   reject Crispy chicken vs crispy chicken) and compose unquoted
   `<direction> recipe OR ...` branches. Update affected test-only transports;
   preserve every seed and assert six maximal Unicode/escaped invalid inputs,
   query≤560chars/70words/1536serialized bytes, no truncation, URL/operator deny.
   Enforce letter/number word starts and only internal apostrophe/hyphen separators;
   exact regressions reject chicken -spicy and standalone/doubled/trailing
   punctuation, while preserving stir-fry, chef's and Unicode words. Retain
   schema/refusal/deadline/no-fallback behavior. Run focused planner tests.
3. **Group the observed pool before final curation.** New small diversity module
   builds≤24 exact indexed previews≤1000bytes each/24576total using full principal
   titles and Unicode-safe sampled ingredient/method192/256serialized-byte caps.
   One strict tool-free body-spanning≤8s model call returns exhaustive unique
   candidate-index groups. Validate all shape/range/partition/byte invariants;
   choose first original-ranked representative per group, at most10. Tests cover
   aliases, publisher adjectives, two distinct curries, empty pool, malformed/
   missing/duplicate/foreign indices, refusal/incomplete/oversize, actual24maximal
   Unicode previews, abort-before/queued/during-body and ignored-abort lease
   retention. No model URLs or identity/rationale invention. Run focused tests.
4. **Integrate within existing pools/deadlines.** Discovery-only candidate cap24
   allows later hits under unchanged24attempt/20s source limits. After safe parse,
   call grouping once, account bytes/call before effect, then≤10 final curators;
   normal search remains12 and bypasses new stage. Preserve quote/source/seed
   checks, selected-source prefilter, transient rationale/interleaving and honest
   no-useful-result error precedence. Prove planner1+grouping1+curators10≤12,
   aggregate≤491520, oneBrave/20hits/24fetch, global source2/model12 pools and
   inherited55/60s parent deadlines with no resets/retries/refills/photo pass.
   Run full compiled recipe suite including the initially failing pool test;
   different fixtures must prove shorter duplicates-only and late varied sources.
5. **HTTP/browser evidence and complete regression.** Update existing test-only HTTP fixture
   server/model replies for new schemas and duplicate-heavy source data. Real HTTP
   must still return protected source-verified distinct recommendations and exact
   save snapshots. Temporary Chrome320/1440 verifies shared result grid/filter/
   sort/Add to menu, seed context/change/back plus no overflow; inspect screenshots.
   Keep fixture real paid keys empty and deny external egress before inert test
   keys. Run required commands below; record actual outputs/counts, source SHA,
   no live paid-quality claim and owned cleanup in verification.md. Independent
   security and code reviewers inspect corrected pipeline/budgets/evidence; stop
   at human merge gate. Root records org turns; do not invent extra approvals.

## Final commands

- `pnpm run lint`
- `pnpm run typecheck`
- `pnpm run build`
- `pnpm test`
- `pnpm run test:menu`
- `pnpm run test:family`
- `pnpm run test:auth`
- `node --import tsx --test tests/deployment/*.test.ts`
- `node --import tsx tests/menu/discovery-browser.ts`
- `python3 -m unittest discover -s tests`
- `python3 scripts/check_plan_sync.py --base 5faee3070b41eec01e424b0fc06128b5e9c2744c --head HEAD --plan intent/recipe-discovery-diversity/plan.md`
- `git diff --check`
- `python3 scripts/scan_secrets.py --staged`

Build before compiled-server suites. No new dependency install unless missing;
retain Node24.15.0/pnpm10.33.0. Run additional suites only if new evidence shows a
related risk. Tests migrate only owned random mp_test_ databases with existing
restricted test role; scoped escalation handles local socket/server/Chrome denies.
Never migrate existing dev/hosted data or restart the stopped dev preview. Preserve
strict checking/all existing regressions; only deliberate old count/schema
expectations change with new diverse fixtures. No hidden test skips or stubs.
