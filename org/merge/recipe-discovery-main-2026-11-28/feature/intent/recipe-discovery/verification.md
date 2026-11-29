# Recipe discovery — local implementation verification

- Author: senior-developer, org implementation turn 4.
- Date: 2026-11-28.
- Application source: `127f8eb` (includes UI `e66df2c`, pipeline `c6b192b`, guarded composition `f7eedd6`, selection contracts `cf07ff1`).
- Final additional test source: `e38494b`.
- Approved design: `cae568f`, peer approval `ea2db7e`; narrow stored-ID/type-library clarifications `e6a7f97`/`d15ecd6` and `f732f7c`.
- Status: Implementation and local verification complete; independent security/code reviews and human merge/release gates remain pending.

## Result

Google family members can enter discovery from Menu, select one to six ready
recipes and explicitly request recommendations. Ordinary Menu renders no selection
checkboxes/instructions. Active selection shows the green instructions followed
immediately by the count, Cancel and Find controls. Loading/results replace the
selection grid; Change restores choices, Back refreshes normal Menu. Results use
the same SearchNotebook filters/sort/cards/save controls as ordinary search, with
transient per-seed explanations. No new database fields or dependencies exist.

The exact protected Menu mode resolves UUIDs from current same-family storage,
rechecks admission before paid work and rejects synthetic principals before body
or discovery selection/provider work. Planner one plus at most eleven curators
uses one Brave query, existing safe source acquisition/pools and the reviewed
deadlines/byte budgets. Distinct favourites retain separate query branches and
result buckets. Seed URLs are excluded before acquisition and again at output.
Accepted candidate and seed excerpts are checked against supplied observations;
the taste relationship itself remains an inference.

## Commands and actual results

Node 24.15.0 / pnpm 10.33.0. Root completed the exact frozen installation (435
packages, lockfile unchanged). All following application/test results are local;
test servers clear real paid keys and databases are owned random `mp_test_` fixtures.

| Command | Exit | Actual result |
|---|---:|---|
| `pnpm install --frozen-lockfile` | 0 | Root completed exact locked installation. |
| `pnpm run lint` | 0 | Zero warnings/errors. |
| `pnpm run typecheck` | 0 | Next typegen and strict TypeScript pass. |
| `pnpm run build` | 0 | Production webpack compile, strict types, static pages and traces pass on final application source. |
| `pnpm test` | 0 | 141 passed, zero failed/skipped/cancelled. |
| `pnpm run test:menu` | 0 | 98 passed, zero failed/skipped/cancelled. |
| `pnpm run test:family` | 0 | 35 passed, zero failed/skipped/cancelled. |
| `pnpm run test:auth` | 0 | 16 passed, zero failed/skipped/cancelled. |
| `pnpm run test:plans` | 0 | 42 passed, zero failed/skipped/cancelled. |
| `pnpm run test:migrations` | 0 | 71 passed, zero failed/skipped/cancelled. |
| `node --import tsx --test tests/verification/*.test.ts` | 0 | 30 passed, zero failed/skipped/cancelled. |
| `node --import tsx --test tests/deployment/*.test.ts` | 0 | 44 passed, zero failed/skipped/cancelled. |
| `node --import tsx tests/menu/discovery-browser.ts` | 0 | Real Chrome selection/results/keyboard/cancellation/retry/save/pruning flow at 320/1440. |
| `node --import tsx tests/menu/browser.ts` | 0 | Existing real Chrome search/save/menu/removal/pagination/auth-loss/photo regression passes. See wrapper distinction below. |
| `python3 -m unittest discover -s tests` | 0 | 7 tests, OK. |
| `python3 scripts/check_plan_sync.py --base a39fea1711c6aa4ca12e9a2b87bafdee7a76f509 --head HEAD --plan intent/recipe-discovery/plan.md` | 0 | All changed application paths fit reviewed manifest. |
| `git diff --check` | 0 | No whitespace errors. |
| `python3 scripts/scan_secrets.py --staged` | 0 | Zero findings before every implementation commit. |

The eight Node suite totals above sum to **477 passed**. Browser and Python
results are separate, not added to the Node count. No result is inferred from
an unrun command or a fixture being configured.

## Meaningful regression evidence

Tests were written before the respective behavior. Initial contract/planner/
pipeline imports and discovery body mode failed before implementation. The real
production browser RED reached an authenticated Menu with seven saved recipes
and failed the missing explicit discovery trigger before UI code was wired.

- Exact unique 1–6 UUIDs, response keys/seed order/source uniqueness, Unicode,
  untrusted text and a fatal UTF-8/256KiB abortable browser reader are covered.
  Eleven maximal legal recipe snapshots plus six maximal seed titles fit the
  response bound and parse successfully.
- Real restricted PostgreSQL fixtures prove same-family current ready resolution,
  request order, pending/processing/failed/interrupted exclusion, foreign/removed
  IDs, malformed allowlist and current admission failures without writes.
- Deterministic model/native-source transport fixtures exercise the real built
  handler and real pipeline: one planner, one Brave request, two unrelated seed
  matches with independently observed candidate ingredients/methods, and actual
  same-family snapshot saves. Wrong Host is tested with raw HTTP (fetch's Host
  override was unsuitable), alongside origin, query, method and admission denials.
- At most twelve model calls (one planner plus eleven curators), no per-seed
  search multiplication, selected-source prefetch exclusion, missing/fabricated
  excerpts, omitted source suffixes, failure versus legitimate empty results,
  queue deadlines and an abort-ignoring underlying model lease are covered.
- All six maximal three-byte/supplementary/escaped seed contexts and maximal
  source evidence reach successful quoted curation within the reserved budgets.
  Six 64-character CJK query branches survive the existing Brave transform.
- A test exposed an expired planner queue lease starting before its timer callback
  dispatched. Explicit absolute timestamp checks now prevent that paid effect;
  the formerly failing test passes. Existing ordinary-search regressions stay intact.
- Synthetic tests deny both selection resolution and the actual discovery handler
  before malformed-body parsing, database selection or provider configuration.
  Existing approved synthetic snapshot/menu/plan flows continue passing.

## Real browser observations

The discovery browser uses real Chrome, Google transport fixture, protected Menu
HTTP, isolated PostgreSQL and the actual shared SearchNotebook/save behavior.
Recommendation responses are browser fixtures; the separate built HTTP test
exercises real discovery planning/curation with intercepted trusted transports.
Neither test is live provider quality evidence.

Observed: normal absence of checkboxes; native keyboard checkbox toggles and
accessible names; six-seed cap; instruction/action/grid DOM order; zero discovery
effects before Find; Cancel focus; mixed seed context; request cancellation and
late-response suppression; retry; original filter pills and native time sorting;
real save without `reason`/`seedId` persistence; Back refresh; non-ready cards;
stale selection pruning during polling; no horizontal overflow at 320/1440.

Four screenshots were captured and visually inspected by the UI helper; the
implementation owner also inspected the mobile selection and desktop results:

- `org/reviews/recipe-discovery-selection-320.png`
- `org/reviews/recipe-discovery-selection-1440.png`
- `org/reviews/recipe-discovery-results-320.png`
- `org/reviews/recipe-discovery-results-1440.png`

The existing Menu browser reported all save/retry/duplicate/cache freshness,
cancel/Escape/backdrop, removal persistence/focus, invalid cursor/read errors,
photos/literal text, paging and session/family-loss checks passed. Its Node
subprocess returned zero. A preservation wrapper then exited **1** while trying
to copy an optional new image from a nonexistent `menu-photos-390.png` (that test
captures photos at 320/1440). This was a post-test artifact-copy failure, not a
passing wrapper claim or failing browser assertion. Its `finally` restored every
pre-existing historical image byte-for-byte; Git showed no historical image diff.
No optional copied image is presented as evidence. The four discovery images
above were produced by the separately successful discovery browser command.

## Corrections and verification limits

Actual PostgreSQL IDs are stored as text; an initial UUID-array comparison failed
42883. The reviewed correction binds `text[]` while retaining strict UUID input,
family/readiness/limit/order guarantees. Reusing exact saved-recipe validation
also exposed missing native string declarations in the recipe test compiler;
the reviewed addition is only `ES2024.String`. Target ES2022, strict checking,
noEmitOnError and every inclusion/exclusion remain unchanged.

After owned development RED QA stopped, Next left duplicate generated dev/types
and production/types. Only the inactive `.next/dev/types` directory was moved to
a private temporary backup, as AGENTS.md permits; the final production build and
typecheck then passed. The committed browser test uses production, and all owned
fixture servers/browser profiles/databases were stopped/cleaned.

No real paid provider request, hosted connection, existing-database migration,
grant, backfill, deployment, push, merge or release occurred. Deterministic
fixtures prove behavior and bounds, not live recommendation quality, equal
recall across interests or a measured probability of enjoyment. Final independent
security/code reviews must assess this source and evidence before human merge.
