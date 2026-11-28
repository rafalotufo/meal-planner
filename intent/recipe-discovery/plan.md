# Find recipes I’ll enjoy — implementation plan

- Author: architect
- Date: 2026-11-28
- Status: Approved
- Independent peer review: `org/reviews/design-recipe-discovery-001.md` (source `cae568f`).
- Inputs: accepted sibling intent bc55011; sibling specification V1.
- Gate: independent peer approval before application implementation.

## Files that change

- `app/menu/page.tsx`
- `app/menu/menu-controls.tsx`
- `app/menu/recipe-discovery.tsx`
- `app/api/menu/route.ts`
- `app/search-notebook.tsx`
- `lib/menu/body.ts`
- `lib/menu/discovery.ts`
- `lib/menu/discovery-server.ts`
- `lib/recipes/discovery-contract.ts`
- `lib/recipes/discovery.ts`
- `lib/recipes/discovery-planner.ts`
- `lib/recipes/parallel-search.ts`
- `lib/recipes/curation.ts`
- `lib/recipes/request-budget.ts`
- `lib/recipes/search.ts`
- `lib/recipes/server.ts`
- `tests/recipe-discovery-contract.test.ts`
- `tests/recipe-discovery-planner.test.ts`
- `tests/recipe-discovery.test.ts`
- `tests/recipe-request-budget.test.ts`
- `tests/recipe-curation.test.ts`
- `tests/recipe-parallel-search.test.ts`
- `tests/menu/body.test.ts`
- `tests/menu/discovery.test.ts`
- `tests/menu/discovery-http.test.ts`
- `tests/menu/discovery-network.ts`
- `tests/menu/discovery-browser.ts`
- `tests/verification/integration.test.ts`
- `tests/deployment/postgres-metadata.test.ts`
- `README.md`
- `tsconfig.recipes-test.json`
- `intent/recipe-discovery/spec.md`
- `intent/recipe-discovery/plan.md`
- `intent/recipe-discovery/verification.md`
- `org/reviews/recipe-discovery-*.png`

Orchestrator owns org/graph/ledger/status/messages/memory/review records outside
this app manifest. Additional application paths require a reasoned plan amendment;
material design changes need independent review. Do not alter historical migrations,
compatibility catalogs, grants, auth policy, Proxy, vercel.json or package versions.
No new dependencies/schema or hosted operation is needed.

## Ordered implementation slices

### 1. Exact contracts and authoritative selection

Write failing strict TS tests for unique1–6 UUID selection, wrong/extra keys,
Unicode/plain text and response256KiB/unique-source/seed-attribution validation.
Implement small pure discovery-contract types/parsers with exact Recipe validation,
without widening saved Recipe. Align compiled recipe-test library declarations
with actual pinned Node24 support by adding only `ES2024.String` to that test
config's `lib`; shared existing menu validation uses `String.isWellFormed`, which
otherwise produces TS2550 under its current ES2022 library. Keep target ES2022,
strict, noEmitOnError, all includes/excludes and all checks unchanged; no custom
ambient/vendor patch or suppression. Add readMenuBody discover mode and abort support;
prove entire-body5s,4096 bytes, misleading content length, malformed UTF-8,
origin/cross-site checks, never-resolving cancel and unchanged existing modes.

Implement lib/menu/discovery.ts resolution using existing schema projection and
one bounded same-family query after current member/Google checks. Keep strict
UUID input validation but bind id=ANY($2::text[]) to match the existing reviewed
text ID column; the initial uuid[] proposal failed real PostgreSQL with42883.
No schema/migration is required. Test ready/
legacy-ready, pending/failed/interrupted, absent/foreign/removed IDs, request order,
changed admission, malformed allowlist and no writes/provider effects on denial.
Fixtures are owned random native Postgres databases. Verify with focused contract,
body and selection tests; retain all prior menu tests. Commit a coherent slice.

### 2. Bounded semantic planning

Write failing planner tests with injected transport and real shared-pool semantics.
Project available observed seed knowledge with full IDs/titles, a sampled summary
prefix≤256 serialized JSON-string bytes, and≤8 whole original ingredient lines
only while the complete per-seed object fits1000bytes; all six seeds and envelope
fit6144bytes. Measure JSON escaping/UTF-8 and preserve Unicode code points. Test
six maximal three-byte BMP/supplementary/escaped titles/summaries/lists and six
64-character three-byte query branches, full title/
ID retention and whole-line sampling. Mark samples incomplete; do not alter stored
recipes or infer missing ingredients. Planner strict schema requires all seed IDs
exactly once. Build one quoted OR query from validated1–6word/64char branches;
prove six Unicode branches survive existing560char/70word query transformation
including appended recipe. Reject URLs/operators/missing/duplicate/foreign IDs,
refusal/incomplete/oversize/malformed output, injected instructions and no fallback.

Use trusted Responses endpoint/store:false/low/configured model/no tools,
≤1200 output tokens,≤8s queue-through-body and planner24KiB+8KiB overhead bounds.
No source or Brave calls occur on planner failure. Test parent abort before queue,
while queued and during slow headers/body, shared model lease retained when a
transport ignores abort, bounded response/cancellation cleanup and busy. Verify
focused compiled recipe tests. Commit only after these checks pass.

### 3. Reuse source pipeline with discovery curation

Extend existing pipeline narrowly to accept discovery context/cap/curation result,
or factor a focused shared helper inside existing parallel-search.ts. Do not
copy discovery/safe transport or change normal search behavior. Discovery uses
planner1+curator≤11 and≤11 output records; normal remains≤12curators/cards.
Add nullable seedId/seedExcerpt only to discovery schema, validate accepted seed
association/exact observed excerpt, preserve original candidate title and method/
ingredient quote/category checks. Existing reason becomes transient≤300char
rationale. Discovery-only source projection retains full source identity/titles,
Unicode-safe observed prefix strings with serialized caps4096ingredients,
12288method,2048context, total source object≤24576. Combine with seed projection
≤6144, query≤1536serialized bytes and envelope≤128bytes (sum32384<32768);
assert actual complete input bytes and never append full seed
snapshots. Quote verification checks supplied projection and originals. Keep
original complete ingredientList deterministic and unchanged. Add a six-maximal-
Unicode-seed plus maximal-source fixture that actually reaches successful curation,
not only a rejection-on-overflow assertion; preserve all ordinary search tests.
Insufficient sampled evidence rejects honestly. Keep saved Recipe exact and all
evidence/URL sources associated.

Write deterministic transport fixtures with two unrelated seeds, two appropriate
candidates and a mismatch. Prove OR retrieval covers both without forced shared
tastes, quotes/rationale match correct seed/candidate, source interleaving,
selected-source prefilter/final exclusion, no model URL fetch, no photo pass and
legitimate empty vs technical/busy/timeout failures. Reserve total≤12model calls,
≤491520model bytes, one Brave20hits/24safe fetch; do not refill failed slots.
Preserve source2/model12 shared pool body-spanning leases,≤8s queue-inclusive
jobs,≤55s provider child under parent60s, cancellation and partial semantics.
Run full pnpm test and fix new regressions without weakening historical tests.

### 4. Guarded HTTP composition and shared request budget

Factor current search admission into a small independently testable budget with
factory-local defaults; ordinary runtime server and discovery-server explicitly
share one2active/20accepted-per-minute instance. Add tests across both handlers,
failed body/auth/config paths, exactly-once release and concurrent/canceled work.
Keep bounded underlying leases even if a request stops awaiting a slow fixture.

Add server-only composition in lib/menu/discovery-server.ts. Exact POST query
mode is inside existing menuApiResponse authority guard; reject synthetic before
body/provider and retain unchanged Host/current-token/family/security boundaries.
One60s controller spans body, selection and pipeline. Check abort after every
await before effects, reserve minute admission only after valid authorized input,
map fixed errors and preserve provider configuration/private data. Existing menu
route gains maxDuration90; no Proxy/auth-policy/vercel changes.

Write real built-server HTTP tests with test-only transport preload for success,
one/mixed seed context, saved duplicates, protected wrong methods/Host/origin,
body timeout/cancellation, malformed/foreign/unready/current-admission denial,
no paid calls before authorization and no secret/evidence leaks. Extend existing
verification integration to deny this new mode while approved synthetic menu
flows remain. Preserve no-query save/lookup/import/retry/category regression.
Run relevant menu/auth/verification/deployment suites after build. Commit verified
slice; no real provider calls or existing-database migration.

### 5. Menu selection and shared search presentation

Write real Chrome assertions before UI changes in discovery-browser.ts, using
existing owned Google fixture, isolated DB/server/profile and test-only discovery
network preload; empty real paid keys are enforced. A successful built-server
provider fixture may install inert test-only keys inside its preload only after
intercepting trusted provider/source transports and denying all real egress;
startServer must still clear real keys, and application code gets no fixture
configuration/bypass. Add focused RecipeDiscovery client
component, keep MenuControls removal-dialog/polling state separate. page passes
explicit Google-only availability. Normal mode no rendered selection controls;
activation reveals green instructions, then count+Cancel+Find, then native
checkboxes on existing ready cards. Six cap, non-ready notice, page-local selection
and mode-hidden pagination are explicit. Poll/refresh prunes unavailable IDs with
an announcement. Normal add/category/remove behavior returns on cancel/back.

Find snapshots IDs and shows loading/context; prevent duplicate submit. Change,
Back and unmount abort request/response and generation-gate every update. Error/
Try again retain selection. Validate bounded response; show admission-specific
recovery. Change restores selected boxes; Back clears mode and refreshes menu.
Manage focus at explicit transitions without stealing later focus. Keep320px
labels/actions wrapping and native44px input labels.

Reuse SearchNotebook through small optional heading/annotation/empty-copy props
with defaults matching old search. One current result entry uses its existing
filters, sort, counts/grid/cards and SaveRecipeButton/membership lookup unchanged.
Inside cards show Inspired by seed and reason before save; pass only recipe to
save. Add README discovery usage/finite lifetime and inference limits. No new
Menu game or persistent preference data. Verify browser320/1440 screenshots and
inspect images, keyboard/focus/order/limit/cancel/late response/retry/mixed results,
actual shared filters/sort/save, Change/Back refresh, unavailable seed/pagination,
no overflow and absence in normal/synthetic mode. Run existing menu/browser flow
and ordinary recipe search regression presentation. Commit after focused QA.

### 6. Complete evidence and independent review

Run coherent final commands below. Record exact command/exits/counts, fixture vs
live limits and inspected screenshots in verification.md. Check plan-sync against
this approved manifest; document any real amended paths before implementation.
Independent security reviewer examines auth/family/synthetic/current identity,
query/body/DNS/SSRF/model-injection/quote/excerpt bounds, pools/abort/limiter and
no evidence persistence. Independent code reviewer checks intent, distinct taste
coverage, search reuse, state/focus races, exact save schemas and actual evidence.
Address findings within the same reviewed scope, rerun only affected checks,
record turn/evidence and stop at the human merge gate. Never fabricate readiness.

## Verification commands

- `pnpm install --frozen-lockfile`
- `pnpm run lint`
- `pnpm run typecheck`
- `pnpm run build`
- `pnpm test`
- `pnpm run test:menu`
- `pnpm run test:family`
- `pnpm run test:auth`
- `pnpm run test:plans`
- `pnpm run test:migrations`
- `node --import tsx --test tests/verification/*.test.ts`
- `node --import tsx --test tests/deployment/*.test.ts`
- `node --import tsx tests/menu/discovery-browser.ts`
- `node --import tsx tests/menu/browser.ts`
- `python3 -m unittest discover -s tests`
- `python3 scripts/check_plan_sync.py --base a39fea1711c6aa4ca12e9a2b87bafdee7a76f509 --head HEAD --plan intent/recipe-discovery/plan.md`
- `git diff --check`
- `python3 scripts/scan_secrets.py --staged`

Run build before compiled-server suites. Node24.15.0/pnpm10.33.0 and exact frozen
installation are established by root. Read installed Next guides listed in spec
before code. Native fixture config is ignored and owner-only, containing only
restricted runtime/test role URLs. Fixtures migrate only owned random mp_test_
databases; tests force empty paid keys. Use scoped escalation for denied local
sockets/server/Chrome processes instead of loosening security or verification.
After any stopped dev QA server, handle only inactive generated dev/types cache
as repository instructions permit; never weaken typecheck/exclusions.

## Risks, alternatives and operational limits

The highest-risk slice is preserving ordinary search while adding a different
curation context and a planner under the same ceilings. Run historical provider
and HTTP regressions before UI work. One OR Brave query keeps cost bounded but
can favour a subset of tastes; fixtures prove structural coverage, not live
provider quality or balanced recall. Each explanation is an inference anchored
by exact observations, not a likelihood score or proof of enjoyment. A missing
ingredient list reduces inference evidence; do not refetch selected sources.

A separate new endpoint would duplicate or widen exact handler guard policy;
reuse the protected menu query mode instead. Per-seed searches multiply costs;
one planner and one retrieval avoid that. A local keyword-only recommender would
miss texture/method relationships; a bounded planner adds semantic direction.
A new result grid drifts from owner-requested search styling; reuse actual shared
presentation. No schema/release/config change is necessary. Real paid QA, hosted
migration/grants, push, merge and release remain separately authorized gates.


## Implementation clarification — native string declarations

Discovery contracts reuse the existing exact menu recipe validator, which calls
String.isWellFormed. This exposed a pre-existing mismatch between the recipe-test
config's ES2022 library declarations and pinned Node24.15.0's supported native
string APIs (the main config already uses esnext). Architect independently
reproduced TS2550 from compiled recipe tests on2026-11-28 and checked the actual
runtime functions and installed TypeScript6.0.3 ES2024.String declarations. Allow
only addition of ES2024.String to the recipe-test lib list; retain strict target,
error/check settings and test inclusions. Developer owns implementation and rerun
evidence. This declares the actual runtime API; it does not weaken a quality bar,
change app semantics or authorize any vendor patch/new dependency.
