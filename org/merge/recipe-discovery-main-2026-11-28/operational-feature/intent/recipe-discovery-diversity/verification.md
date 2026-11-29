# Recipe discovery variety — verification

- Author: senior-developer, corrective implementation turn 4.
- Date: 2026-11-28.
- Status: Corrective implementation and local verification complete; independent security/code reviews and human merge/release remain pending.
- RED reproduction source: `f29cf6a` (existing planner response contract, before any application changes).
- Corrected application source: `e8c4a20`; HTTP/browser/README evidence: `a5ceb44`.

## Actual pre-fix reproduction

Command: `node --import tsx --test tests/recipe-discovery-diversity.test.ts`

Exit **1**: 4 tests, 0 passed, 4 failed. The fixture calls the actual
`createDiscoveryProvider` and initially returns the existing planner's
`searchTerms` shape, so this fails on meal variety rather than a new schema.

Both customer examples (**Sloppy Joe Stuffed Peppers** and **Italian Sausage &
Ricotta Stuffed Shells**) use twenty observed source pages: fifteen early
publisher/title aliases of one meal, followed by five distinct related dishes.
Both failed `later distinct relevant dishes must survive early publisher duplicates`
with **returned=11, loaded=12, uniqueMeals=1**. Later dishes were never observed.
The twenty-duplicate-only case failed **11 !== 1** rather than returning one
honest result. A mixed curry/salad fixture also failed its later unrelated salad
match assertion. Model fixtures inspect observed candidate titles/ingredients/
methods and provide source-grounded curator quotes; they do not substitute a
standalone deduplication helper for the runtime path.

No application file was changed before this RED command. No real paid provider
call or existing-database operation was used.

## Root cause and correction

The old planner produced one named direction as a quoted exact phrase, and the
provider filled eleven curator slots before observing later source pages. URL
uniqueness allowed many publishers of the same prepared dish. Earlier fixtures
supplied naturally different hits and missed this distribution.

The corrected planner returns two different broad directions per seed, with
strict word/punctuation/operator validation and deterministic unquoted branches.
Discovery observes the bounded source pool before selecting final curator work.
One semantic grouping call partitions indexed observed titles and incomplete
ingredient/method previews; the server validates an exhaustive unique partition
and chooses the earliest original-ranked representative of each group, at most
ten. Full observed source/seed quote validation then curates those representatives.
Ordinary recipe search still uses twelve curators and never invokes grouping.

The resource redistribution is planner1 + grouping1 + curators≤10, retaining
twelve total calls/1200 output tokens per call,491520 aggregate input/overhead
bytes, one Brave20-hit call,24 safe source attempts and existing source2/model12
shared pools. Grouping bytes and its slot are reserved before its effect. The
same absolute55-second provider deadline is passed through grouping and final
curation under the60-second request deadline; it is not restarted after planning.
No retry, refill, duplicate padding, model URL, new photo pass or persistent group
is introduced. No UI, route, identity, save-schema or database code changed.

## Actual GREEN proofs

The original four provider-path assertions remain in the corrected regression:

- Both customer examples observe all20 supplied pages and return **6 distinct
  prepared meals**, including later candidates and one earliest representative
  of the fifteen aliases. Each uses planner1 + grouping1 + curators6 (8 calls).
- Twenty equivalent stuffed-shell sources return **1 result**, using one final
  curator, rather than filling slots with other publishers.
- An unrelated salad seed retains its match; substantially different tomato
  chicken, Thai green chicken and red-lentil curries remain separate fixture groups.
- A rejected representative discards that group; it never refills from another
  publisher. Invalid/missing grouping indices fail without final curator work or
  a URL-only fallback. Empty observed pools skip grouping honestly.

Additional tests cover24 maximal Unicode/escaped previews with full principal
titles and observed prefixes; exact exhaustive unique candidate-index partitions;
earliest representative order despite reversed model group order; one strict
tool-free trusted call; malformed/refusal/incomplete/oversized responses; already
aborted and queued-aborted work; expired queue leases before timer dispatch; and
headers/body-spanning ignored-abort lease retention.

Actual provider fixtures prove collection expansion stays at24 total attempts
(23 observed recipes plus the collection), final curators≤10, total calls≤12 and
measured input/overhead bytes≤491520. Adversarial fake-clock tests deliberately
use a deadline-ignoring source fixture to prove the outer absolute55-second guard:
late grouping starts no curator, and provider expiry or parent abort overrides an
already accepted sibling before timer callbacks dispatch. Existing ordinary
search fixtures explicitly assert only `recipe_page_curation` model calls and
retain their prior12-source/12-curator expectations.

## Final commands and results

Node24.15.0/pnpm10.33.0, existing exact dependencies, no new installation.

| Command | Exit | Actual result |
|---|---:|---|
| `pnpm run lint` | 0 | Zero warnings/errors; original source and isolated copy. |
| `pnpm run typecheck` | 0 | Strict types/Next typegen in isolated copy. |
| `pnpm run build` | 0 | Corrected isolated production compile/types/pages/traces. |
| `pnpm test` | 0 | 157 passed; zero failed/skipped/cancelled. |
| `pnpm run test:menu` | 0 | 98 passed from corrected isolated build copy. |
| `pnpm run test:family` | 0 | 35 passed from corrected isolated build copy. |
| `pnpm run test:auth` | 0 | 16 passed from corrected isolated build copy. |
| `node --import tsx --test tests/deployment/*.test.ts` | 0 | 44 passed from corrected isolated build copy, including packaging and clean-upload build. |
| `node --import tsx --test tests/menu/discovery-http.test.ts` | 0 | Separately focused1-test real protected pipeline GREEN; also included in menu98, not double-counted. |
| `node --import tsx tests/menu/discovery-browser.ts` | 0 | Real Chrome320/1440 flow and screenshot inspection. |
| `python3 -m unittest discover -s tests` | 0 | 7 tests, OK. |
| `python3 scripts/check_plan_sync.py --base 5faee3070b41eec01e424b0fc06128b5e9c2744c --head HEAD --plan intent/recipe-discovery-diversity/plan.md` | 0 | Reviewed changed-file manifest passes. |
| `git diff --check` | 0 | No whitespace errors. |
| `python3 scripts/scan_secrets.py --staged` | 0 | Zero findings before implementation/evidence commits. |

The five Node suites total **350 passed**. Python and Chrome are separate.
No unaffected plans/migrations/verification suites are claimed for this correction.

## Isolated artifact identity and reproduction

The user's stopped development preview remained stopped. Root's pre-existing
generated `next-env.d.ts` was neither staged nor changed; final SHA256 remains
`0f70629890b72a0a82e91972cc032c04b658b26c265373cb711cf576bfbf8fcc`.
No root `.next` cache was changed. All typegen/build/server-suite work instead
used this owner-only temporary source copy, retained for independent reviews:

`/private/tmp/recipe-discovery-diversity-build-ms8wc5fk`

- Application source commit: `e8c4a20bfc8c99d69fbd255008c9712f3218e477`.
- `.next/BUILD_ID`: `Wm4rqt8SCgDQpGcYs7PB4`.
- Source identity digest: `0d8cd891a1e92669c569b0e5fa282ab39c83c78cac470fb854eaa7af75440827`.
- `.recipe-discovery-diversity-owned.json` records ownership and126 app/config
  file hashes. Every recorded file was byte-matched against both the original
  source and copy after verification. Both HTTP/browser fixture files also match.
  All four changed compiled-recipe test files (`recipe-discovery-diversity`,
  `recipe-discovery-planner`, `recipe-discovery`, `recipe-parallel-search`) were
  additionally byte-matched against the copy before independent review, so its
  recipe suite uses the same157-test source as the verified original checkout.

The copy contains current tracked source (including the newly committed grouping
module), the exact existing node_modules link and an owner-only copy of the local
runtime/test fixture configuration. It contains no `.env.local`, original Git
checkout metadata or original `.next` cache. The copy's `.data` directories are700
and its fixture configuration600. The private root is700.

Outside the project, shell activation initially selected an unrelated broken
Node22 installation before either command executed. Command-local PATH pinning
to the already installed Node24 fixed that environment issue without changing
global settings or application configuration. Reproduce copy commands with:

```sh
cd /private/tmp/recipe-discovery-diversity-build-ms8wc5fk
export PATH=/Users/rafael/.nvm/versions/node/v24.15.0/bin:$PATH
export OPENAI_API_KEY= BRAVE_SEARCH_API_KEY=
pnpm run typecheck
pnpm run build
pnpm run test:menu
pnpm run test:family
pnpm run test:auth
```

Deployment tests ran from that same private cwd. Only their clean-source export's
`git ls-files` used the original repository's read-only index via GIT_DIR and
GIT_WORK_TREE=the private copy; exported source reads and all built-server effects
still use the corrected copy. No Git mutation occurs in that test helper.

For focused HTTP/browser review from the original checkout, use the existing
test-only working-directory seam so tests never accidentally start the old root
artifact:

```sh
MENU_TEST_BUILD_DIRECTORY=/private/tmp/recipe-discovery-diversity-build-ms8wc5fk node --import tsx --test tests/menu/discovery-http.test.ts
MENU_TEST_BUILD_DIRECTORY=/private/tmp/recipe-discovery-diversity-build-ms8wc5fk node --import tsx tests/menu/discovery-browser.ts
```

## HTTP, browser and cleanup evidence

The real guarded HTTP fixture observes20 native-transport recipe pages: fifteen
sausage/ricotta shell aliases plus five later different dishes. It returns6
distinct results, retains later polenta and the earliest stuffed-shell publisher,
and records exactly planner1/grouping1/curators6/sources20. Canonical Host, origin,
method, malformed/foreign input and current-admission denials still prevent
effects; explicit saving retains only the validated Recipe snapshot.

Chrome uses real isolated Google authentication, Menu HTTP/storage and shared
SearchNotebook/save behavior; recommendation response bodies are UI fixtures.
The separately passing HTTP test exercises the actual corrected discovery
pipeline with intercepted trusted provider/native-source transports. Chrome
asserts different Beef Taco Skillet and Sausage Pasta Skillet cards, both customer
seed contexts, existing filter/sort/save, cancellation/retry/change/back, selection
limits/pruning and no overflow at320/1440. Four new images were captured and all
were inspected by the helper; the implementation owner also inspected mobile
selection and desktop results:

- `org/reviews/recipe-discovery-diversity-selection-320.png`
- `org/reviews/recipe-discovery-diversity-selection-1440.png`
- `org/reviews/recipe-discovery-diversity-results-320.png`
- `org/reviews/recipe-discovery-diversity-results-1440.png`

Every owned fixture server, Chrome profile and random `mp_test_` database was
stopped/cleaned; the marked source/build copy is deliberately retained through
review. Historical screenshots and predecessor artifacts were preserved.
All real paid keys stay empty in fixture servers; inert keys are installed only
after trusted model/native transport interception and denial of real egress.

## Limits and gates

These deterministic model responses prove pipeline enforcement, representative
selection, observed evidence and bounds. They do **not** prove the live model's
equivalence judgments or live Brave recall. Semantic grouping can miss nuances
with incomplete previews, and a one-dish retrieved pool honestly returns one
result. No guarantee of balanced seed coverage, fixed count or enjoyment follows.

No live paid request, hosted connection/configuration, existing-database migration,
grant, schema/dependency/auth/Proxy/UI change, deployment, push, merge or release
occurred. Independent security/code reviews and human merge/release gates remain.
