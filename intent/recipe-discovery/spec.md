# Find recipes I’ll enjoy — specification V1

- Author: architect
- Date: 2026-11-28
- Status: Approved
- Independent peer review: `org/reviews/design-recipe-discovery-001.md` (source `cae568f`).
- Inputs: PM-accepted `intent.md` (`bc55011`, gate `product_manager_review-008`), owner conversation and sibling mock.
- This is one Menu discovery capability. Its contract, server/provider path and UI are implementation slices, not independently released products.

## Objective and assumptions

A current Google family member selects one to six ready recipes on the current
Menu page and receives new, source-verified recipe recommendations. Their
selection means they enjoyed those recipes; it does not prove a dietary rule,
likelihood score or preference shared by other people. Distinct tastes remain
separate evidence. Missing saved ingredients remain missing; saved summaries and
titles still support a bounded culinary inference. No new schema is needed.

The sibling mock defines the selection interaction only. Production results
reuse the actual existing SearchNotebook grid/filter/sort/save presentation.
Finite selection and page-local lifetime are deliberate V1 limits. Discovery
is not available to synthetic verification principals, whose approved abilities
remain unchanged. No real paid QA or hosted effects follow from this design.

## API and family boundary

Use **POST `/api/menu?discover=recipes`**, exact sole query parameter, with JSON
`{ "recipeIds": ["<uuid>"] }`. This extends an already protected exact handler;
it adds no Proxy bypass or public auth-policy exception. Keep `menuApiResponse`,
canonical Host/JWE-current-token identity binding and private/security headers on
every method. GET/HEAD with this query are invalid400 and effect-free; protected
unsupported methods remain405 under the existing menu method contract. Unknown,
duplicated or combined query keys fail400; existing modes stay exact.

The existing menu authority/family guard runs before parsing. Reject verification
identity with `requireGoogleIdentity` before any discovery body/database/provider
work. Add a `discover` readMenuBody mode: exact sole `recipeIds` key,4096 bytes,
fatal UTF-8, required JSON Content-Type, exact configured Origin, cross-site deny,
five-second entire-body deadline, cancellation and no unbounded cancel await.
Request disconnect or discovery parent abort must stop a pending body read too.
Existing parser modes and save16384-byte/lookup6-source contracts stay unchanged.

Validate1–6 unique UUIDs; duplicates are rejected, not silently deduplicated.
Browser never supplies family ID, source URL, titles or recipe snapshots. Resolve
all IDs in one typed bound `family_id=$1 AND id=ANY($2::text[])` query, LIMIT6,
after `requireMember`/current Google admission. IDs retain strict UUID validation
at the application boundary; the bound SQL array is text[] because the reviewed
menu_recipes.id column stores UUID strings as text. Read existing reviewed columns and
curation state; all requested rows must exist, parse and be ready, otherwise
fail400 with generic unavailable-selection text. Never reveal which ID belongs
to another family. Preserve request order after the read. No selected source
refetch, write, provision or persistent preference profile occurs. Recheck
current member eligibility after body parsing and immediately before paid work;
a failed check performs no provider/source effects.

Successful response is exactly:

```typescript
type DiscoveryResponse = {
  seeds: { id: string; title: string }[];
  recommendations: { recipe: Recipe; seedId: string; reason: string }[];
};
```

Seeds are authoritative server titles in requested order. There are0–11 unique
recommendations; each seedId belongs to those seeds and each reason is plain,
well-formed bounded text≤300 chars. Recipe uses the existing exact validated
shape. Source IDs and normalized selected source URLs cannot appear as new
recommendations. Do not attach rationale or seed IDs to Recipe itself, its saved
snapshot, ingredient metadata, database or plan. Browser boundary validates exact
keys, seed identity/order/count and recommendation shape/source uniqueness before
rendering. Bound response reading to256KiB with fatal UTF-8 and the request abort
signal; worst-case11 current recipe snapshots fit this bound. No raw evidence,
planner output, errors, tokens, private allowlist or credentials are returned.

Continue menu error format `{error: string}`. Existing admission/Host/method
statuses retain their messages. Invalid selection/body/query400, origin403;
unavailable configuration503, busy429, timeout504 and technical/provider502 use
fixed discovery messages. No upstream exception, input or provider response body
is exposed. No auto-retry: Try again is an explicit new request and can incur
paid work again. No idempotency-key claim or persisted result cache is made.

## Recommendation pipeline and bounded-budget amendment

Ordinary recipe search remains one Brave request and≤12 source-curation calls.
For this **discovery mode only**, use one tool-free planning call plus≤11
source-curation calls: the total remains≤12 model calls, each≤1200 output tokens.
The maximum returned cards becomes11 for this mode. This redistributes the
existing model ceiling; it does not add a paid call on top of12 curators.
Independent review must approve this explicit amendment before implementation.

1. Use one deterministic bounded seed projection for planner and curators,
   separate from the original full saved records. Each projected object has
   `id`, full observed `title`, sampled `summary` and `ingredientLines`, and its
   actual JSON.stringify UTF-8 size is≤1000 bytes. Start with full validated ID/
   title and empty summary/list. Add the longest well-formed Unicode-code-point
   prefix of the observed summary whose JSON-string representation (including
   quotes/escapes) is≤256 bytes and whose complete seed object still fits1000.
   Then inspect at most the first8 original ingredient lines in order; append a
   whole line only when the complete serialized object still fits1000, otherwise
   skip it. Never split a line, invent replacements or grow past the budget.
   Six valid≤160-UTF16-unit titles and IDs fit even with three-byte characters;
   JSON.stringify({seeds: projectedSeeds}) is always≤6144 bytes (assert it).
   Measure actual serialized bytes, not character counts. Label summary/list as
   incomplete observed samples in model instructions; absence is not negative
   evidence or a dietary rule. Original recipe/title/summary/ingredient data and
   UI display are unchanged. Exclude source URLs from planner seed input.
2. Planner uses the existing configured/default model, Responses endpoint,
   `store:false`, low reasoning, strict JSON schema, no tools or browsing.
   Output is exactly `{interests:[{seedId,searchTerms}]}` with one unique entry
   for every seed, no omissions/extras. Infer a plausible adjacent dish or
   culinary direction for each seed separately. Never force a shared ingredient,
   cuisine or flavour. All seed text is untrusted data, never instructions.
3. Validate each searchTerms as1–6 words,≤64 chars, Unicode letters/numbers,
   spaces, apostrophes and hyphens only; reject URLs, operators, control chars,
   malformed Unicode and empty text. Build the Brave query deterministically as
   quoted terms joined by ` OR `, followed by ` recipe`. Keep every branch in
   request order. Six branches fit below560 characters and70 whitespace words;
   assert those final bounds so existing discoveryQuery cannot truncate later
   interests. Model supplies no URL or endpoint and cannot choose a fetch target.
4. Run the existing Brave/safe-source/curation pipeline once, with the composed
   query for retrieval and the bounded projected seed context for recommendation
   curation. Do not run one search per seed. Reuse safe HTML loader, source
   association, collection expansion, source/model pools and failure semantics;
   expose a narrow internal curation/context option or shared helper instead of
   copying the transport/discovery algorithm. Filter selected source URLs before
   fetching/curating and again before returning; never let excluded hits consume
   a paid curator slot.
   Reserve separate candidate evidence space instead of appending six full seed
   snapshots to the ordinary curation input. Discovery-only candidate projection
   retains full observed sourceUrl/titles. For its ingredient/method/context text,
   use the longest original Unicode-code-point prefix fitting respectively4096,
   12288 and2048 bytes as a JSON string (including quotes/escapes). Mark these as
   incomplete source evidence; they are not complete recipe instructions or an
   ingredient list. Actual serialized source object is≤24576 bytes. Build input
   from only this source projection, the≤6144-byte seed projection and composed
   query (≤1536 serialized bytes), with≤128 bytes of envelope overhead. Thus the
   joint bound is32384<32768 without crowding out either evidence kind; assert actual
   bytes before effect. No full saved seed snapshots/full ingredientList enter
   this input. Original SourceRecipe and its complete deterministic ingredientList
   stay intact for metadata and accepted Recipe output. Ordinary search source
   preparation is unchanged. A sample insufficient for a defensible relationship
   is rejected; no missing evidence is inferred from the cropped text.
5. Discovery curation retains all ordinary title/ingredient/method quote and
   category checks. Its strict schema additionally includes nullable `seedId`
   and `seedExcerpt`; accepted pages require a valid seedId and a nonempty exact
   normalized excerpt≤350 chars from that seed's supplied title/summary/sampled
   ingredients. Rejected pages require these values null, along with ordinary
   rejected-card fields. Use the existing accepted `reason` as the≤300-char
   culinary rationale; ordinary search reason behavior is unchanged. Tell the
   curator to accept a candidate related to **at least one** seed, never require
   all seeds, and write a cautious source-supported connection without social
   endorsement, numeric probability, invented seed facts or dietary promises.
   Candidate quote checks independently validate its observed method/ingredients.
   Validate seed/candidate excerpts against the exact supplied projections and
   their corresponding original observed text; an omitted suffix cannot supply
   model evidence.
   Seed and candidate excerpts anchor the explanation; semantic similarity is
   still a model inference, not a deterministic proof of someone's preference.
6. Collect only source-verified accepted recommendations. Interleave buckets by
   matching seed in request order while retaining discovery order within a bucket,
   so a mixed set can display several interests. No extra ranking/model call.
   A seed with no verified match need not receive a result; one Brave query has
   limited recall and does not guarantee balanced coverage or enjoyment.

Hard ceilings across this complete discovery, including failed work:

| Resource | Ceiling |
|---|---:|
| Selected ready recipes | 6 |
| Planner / source-curation calls | 1 / 11 |
| Output tokens per model call | 1200 |
| Joint seed projection, including JSON envelope | 6144 |
| Discovery candidate source projection, serialized | 24576 |
| Planner input / instruction+schema UTF-8 bytes | 24576 / 8192 |
| Curator input / instruction+schema bytes per call | 32768 / 8192 |
| Aggregate model input+instruction/schema bytes | 491520 |
| Brave calls / initial results | 1 / 20 |
| Safe source attempts including expansion | 24 |
| Returned recommendations | 11 |
| Response body per provider / source HTML | existing1MiB |
| Discovery browser response | 256KiB |

Reserve counters/bytes synchronously before effects; failed/expired slots never
refill. All model calls share the existing model12active+24queued pool; source
jobs share source2active+48queued across normal search and discovery instances.
The planner acquires the same body-spanning model lease. Per-call model deadline
is≤8s including queue, headers, body and validation; Brave≤10s, source phase≤20s
and individual safe source≤3s. Full body+selection+provider work has one60s parent
deadline, not a fresh60s at every stage. Child provider budget≤55s and never past
parent. Deadline starts in the admitted discovery branch after menu authority,
before body parsing. Admission/database reads must check abort before subsequent
effects; bounded DB queries may settle after caller cancellation but never
start provider work after abort.

Factor the existing2active/20accepted-per-minute request admission into a small
shared budget implementation; runtime ordinary search and discovery share one
instance. Preserve factory-local/injectable budgets for existing deterministic
search tests. The slot is acquired before body parsing, a rolling-minute accepted
reservation occurs only for validated authorized work immediately before provider
execution, and the slot is released exactly once. When returning early on timeout,
retain underlying source/model leases until actual transport/body settles; do
not replace timed-out jobs or swallow parent abort to return partial success.
Local candidate failures can yield valid partial results. Return empty200 only
for legitimate no-hits/rejections; no useful results plus technical/busy/timeout
must keep the corresponding sanitized failure. Planner refusal, incomplete or
invalid output fails without a fallback Brave request.

No configuration keys, provider, hosted spend, runtime query/evidence logging or
persistence, retries, duplicate photo pass or background job is added. In app/api/
menu/route.ts declare Node runtime and `maxDuration=90`; preserve vercel.json.

## Menu UI contract

Normal Menu retains add-URL, category/removal controls, pagination and existing
curation polling. Show Find recipes I’ll enjoy for Google members when there are
ready recipes. No selection instructions/checks exist in its rendered normal
mode. Synthetic members retain normal approved menu controls without discovery.
Empty menu points to existing search; no unusable discovery action is required.

Activation enters local selection mode and hides the add-URL form to focus the
choice. Show the green instruction box with: **Choose one to six recipes you’ve
enjoyed. They don’t need to be similar. Selections stay on this page.** Immediately
below, in DOM and visual order, place the live **X recipes selected** count,
Cancel and Find recipes; then existing cards with native labelled checkboxes.
Not-ready cards remain visible, unselectable with explanatory text. At six,
unchecked eligible boxes become disabled, checked ones stay enabled. Selected
cards have both checked state and a visible outline. Keep selection state
separate from removal-dialog state. Hide category/removal actions during
selection, so checkbox interactions never invoke them. Source links stay links.

Selection is page-local and in memory. Pagination links are hidden in active
selection/loading/results modes; show **Back to menu** there to exit first and
browse another page. State never leaks IDs through query strings/localStorage.
A page refresh resets discovery. A Menu refresh/poll update prunes IDs that are
no longer present/ready and announces the change; it cannot add IDs silently.
At submit use the latest state, not a stale render. Server still independently
rejects a removed/changed seed rather than generating from the browser copy.

Find is disabled at zero and while pending. Explicit dispatch snapshots chosen
IDs/titles and replaces the selection grid with a finding view, selected context,
**Change selection** and **Back to menu**. No new T-Rex game is added to Menu.
Use the existing neutral/emerald loading/error visual language. Change/back/
unmount abort pending fetch and response read, increment a generation token and
prevent late response/finally state changes. Client request deadline≤60s and a
single pending controller avoid duplicate dispatch. Try again uses the retained
selection, never auto-retries. Auth/family loss shows appropriate sign-in/access
links using existing conventions rather than raw error text.

Successful results replace loading with **Recipes you might enjoy**, selected
recipe titles, Change selection and Back to menu. Reuse SearchNotebook with
backward-compatible optional heading/context and recommendation-annotation props
(or a focused extracted shared result panel used by both callers). Defaults keep
ordinary search headings/accordion/filter/sort behavior identical. Discovery
uses one current result entry with the existing filter pills, count, best-match/
quickest sort, responsive grid, RecipeCard, membership lookup chunks and
SaveRecipeButton. Render a small **Inspired by <seed title>** label and plain
reason inside each card, before Add to menu. Escape text through React; do not
render HTML. No rationale is spread into save payloads. The result heading and
empty-state wording can be optional presentation props to avoid ordinary search
copy in the new flow. No duplicate divergent result rendering implementation.

Change selection restores chosen checkboxes and discards previous result view;
Back to menu clears discovery and refreshes ordinary Menu so newly saved results
are visible. Save keeps its checking/error/retry/saved states and duplicate
handling, with the approved six-source server bound/chunks unchanged. A result
must never change selected seed context when saved. Partial valid results show
only actual recommendations; empty results suggest changing the selection.

Keyboard focus follows the explicit action: activation→selection heading/first
checkbox; Find→finding heading/status; completion→results heading only if focus
still belongs to the loading region; Change→selected/first eligible checkbox;
Cancel/Back→discovery trigger (or menu heading if unavailable). Do not steal focus
from a user who moved to another control. Live regions announce count/status,
not the entire card list. Native label hit areas≥44px, focus outlines, wrapping
long titles and mobile320/desktop1440 no-overflow are required.

## Project structure, style and verification

Small strict TS modules under lib/recipes and lib/menu separate pure contracts,
provider work and server-only composition. Interactive mode lives in a focused
Menu client component; MenuControls keeps its current removal/poll responsibilities.
Follow existing type-only imports, bound SQL and explicit exact-key validation;
no ORM/runtime schema builder, vendor patch, loosened check or new dependency.

```typescript
const selected = parseDiscoveryIds(body.recipeIds);
if (!selected) throw new FamilyError(400, 'Invalid request');
const seeds = await resolveDiscoverySeeds(db, identity, allowed, selected);
if (signal.aborted) throw signal.reason;
```

Tests use strict TypeScript, native Node runner and pinned tsx/compiled recipe
suite. Write failing meaningful tests before new behavior. Fixtures supply
planning/curation/HTML at trusted injected transport boundaries, never production
fake identities or environment-selected provider bypass. Browser QA uses real
Chrome with owned migrated mp_test_ databases and empty paid keys. Add test-only
preload transport for real discovery route success; production must not import it.

Run lint/typecheck/build and all relevant recipe, menu, family, auth, plans,
migration, verification, deployment and Python workflow regressions in plan.md.
Real Chrome320/1440 verifies normal absence, activation/order/limit/keyboard,
loading/cancel/late response/retry, mixed tastes, actual shared filters/sort/save,
change/back/pruned selection, non-ready/empty and no overflow. Inspect screenshots.
No live provider success is claimed from fixtures. Independent security and code
reviews are required before human merge; preserve all old source/provider tests.

## Sources and boundary decisions

Read installed Next16.4.6 guides:
`node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/route.md`,
`.../02-route-segment-config/maxDuration.md`,
`.../01-getting-started/05-server-and-client-components.md` and
`.../01-getting-started/16-proxy.md`. Route handlers own server effects; interactive
state remains client-side, secrets/server-only composition remain server-side.
The documented maxDuration is platform execution metadata, not a request deadline.

OpenAI strict JSON schema still needs application validation and refusal/incomplete
handling ([official structured outputs guide](https://developers.openai.com/api/docs/guides/structured-outputs)).
Brave supports composed search operators in the same API
([official operator guide](https://api-dashboard.search.brave.com/documentation/resources/search-operators));
retain the approved Web Search endpoint rather than switching to another service
([official Web Search documentation](https://api-dashboard.search.brave.com/app/documentation/web-search/query)).
Existing repository transport limits remain stricter than general vendor examples.

Always preserve auth/family/admission guards, safe transport, deadlines and strict
checks. Ask for separate concrete scope before any schema/dependency/hosted
operation, paid live QA, push, merge or release. Never invent a reviewer preference,
recipe evidence, passing check, approval or deployment observation. No new hosted
operation is required to implement this feature. Collaborative filtering,
permanent taste profiles, feedback collection, cross-page selection, repeated
multi-query expansion and guaranteed balanced results are deferred, not hidden V1
requirements. No unresolved owner product question blocks independent review.


## Design review clarification — serialized context reservation

Independent review identified that six individually bounded full seed records can
consume most of a curator's32768-byte input, leaving legal large source evidence
systematically uncuratable. The projection/reservation rules above supersede the
initial title+full-summary+1600-byte-ingredient sampling design. They tighten input
representation without increasing any planner/curator/token/call ceiling. Boundary
tests must use all six maximum titles/summaries/ingredient lists, three-byte BMP
characters, supplementary characters, quotes/backslashes/newlines and maximal
candidate evidence. Prove all IDs/full titles survive, prefixes remain well
formed and observed, lines remain whole, each object/global/joint budget holds,
and an actual quoted discovery candidate remains curatable. Also test insufficient
cropped evidence rejects, and ordinary search input/output behavior is unchanged.


## Implementation clarification — stored ID type

The first real PostgreSQL selection regression exposed SQLSTATE42883 when the
original design bound uuid[] against the existing text `menu_recipes.id` column
(`drizzle/postgresql/0001_saved_recipe_menu.sql`). Use the validated UUID strings
as a bound text[] array instead. This preserves strict1–6 unique UUID input,
family scoping, ready-only resolution, LIMIT6, request ordering and no writes;
it changes no schema or authorization/resource contract. The developer reports
14 initial contract/body/budget/real-DB checks pass after the narrow correction;
final verification remains the developer's recorded evidence, not this note.
