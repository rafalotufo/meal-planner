# Independent security review — recipe discovery

- Reviewer: security-researcher, org turn 5.
- Date: 2026-11-28.
- Candidate: `6ba4721`; application `127f8eb`, final tests `e38494b`, implementation evidence `33cb35e`.
- Verdict: **Approved for final independent code review. No blocking security findings.**
- Scope: local source review and owned fixtures only; no merge, hosted operation, live paid call or release approval.

## Threat model and reviewed boundaries

Assets are current Google/session authority, family recipe isolation, server
credentials and bounded provider/source capacity. Untrusted boundaries are the
browser's IDs/body/origin, stored recipe text, Brave/source content, model output
and browser response. The model has no tool/action authority; only an explicit
existing snapshot save writes a recommendation.

- **Spoofing/elevation:** exact Menu authority is retained at `lib/menu/http.ts:43`:
  canonical Host, current cryptographic session/JWE/token binding, current family
  and protected methods precede the new query branch. `app/api/menu/route.ts:37`
  accepts discovery only as the sole decoded query mode. `lib/menu/discovery.ts:27`
  rejects synthetic principals before body/selection/provider work. No Proxy,
  auth-policy, cookie/admission or synthetic capability changes were introduced.
- **Tampering/disclosure:** `lib/menu/discovery.ts:13–20` validates one to six
  distinct UUIDs and resolves a bound `text[]` query with server-derived family,
  LIMIT6 and ready-only/all-requested validation. A second current-member check
  at line40 precedes provider configuration/effects. Failures are fixed text;
  `menuApiResponse` protects successful and failed responses with private/security
  headers. Foreign/removed/unready/malformed selections do not start provider work.
- **Injection/SSRF:** the planner has one fixed Responses endpoint, no tools,
  `store:false`, strict schema and application validation. Its output supplies
  bounded quoted search words, not fetch URLs (`discovery-planner.ts:28–38`).
  Actual fetch targets come through the existing Brave/safe source pipeline;
  all-address DNS checks, pinned HTTPS, identity encoding, no redirects/proxy/
  credentials and body/time limits in `photo-transport.ts` are unchanged.
- **Untrusted model output:** `curation.ts:65–84` verifies exact fields, observed
  candidate title/ingredient/method excerpts and the seed excerpt against both
  supplied projections and original observations. Rationale is transient text,
  escaped by React; save receives only the exact Recipe object. Quote matching
  supports provenance, not a deterministic proof of culinary preference.
- **Denial of service:** `body.ts` retains actual-byte/fatal-UTF8/origin checks
  and entire-body5s, with4096bytes for discovery. Full request60s, shared2active/
  20accepted-per-minute process budget, source2/model12 bounded queues and
  body-spanning leases are preserved. Planner absolute8s checks prevent an
  expired queued job starting before timer dispatch (`discovery-planner.ts:54`).
  `parallel-search.ts:66–96` reserves planner-inclusive input bytes, at most11
  curators/12total calls, selected-source exclusion and honest failure precedence.
  Browser response parsing is abortable, fatal-UTF8 and capped256KiB.
- **Persistence/supply chain:** no new schema, grant, dependency, lockfile or
  configuration key. Selection/rationale are not persisted/logged. The only
  recipe-test compiler change adds native `ES2024.String`; targetES2022, strict,
  noEmitOnError and test inclusions remain unchanged. The existing in-memory
  limits remain process-scoped, not distributed account-spend enforcement.

## Independent verification

All commands below exited0 using actual local code; real paid keys stayed empty
except inert test-preload keys behind intercepted/deny-external transports.

1. Compiled discovery contract/planner/pipeline/request-budget tests: **18 pass**.
2. `node --import tsx --test tests/menu/body.test.ts tests/menu/discovery.test.ts tests/menu/discovery-http.test.ts`: **13 pass**. Includes real restricted PostgreSQL and built HTTP guards/pipeline/snapshot save, plus origin/Host/method/query and foreign/current-admission denials without provider effects.
3. `node --import tsx --test --test-name-pattern='synthetic member uses' tests/verification/integration.test.ts`: **1 pass**. Synthetic discovery is rejected before invalid-body parsing, DB selection or provider configuration while approved synthetic flows work.

These are **32 distinct passing focused tests**, not a claim to have independently
rerun the author's477-test suite. Author evidence in `verification.md` was read;
its optional post-browser copy-wrapper failure is distinguished honestly from
the actual existing browser subprocess exit0. No successful wrapper is invented.

An independent mutation inverted the projected seed-ID association in the
compiled `curation.js` (`===` to `!==`). The six pipeline tests then exited1 with
two failures (mixed-seed grounding and total-call/result coverage). The compiled
file was restored byte-for-byte (SHA256
`4838833171f008cb68a0c464ea6e5613a8cb43ea1199f5f2520938fba01354ae`);
the same six tests then all passed. Application/config Git diff is clean after
the experiment. No application fix was authored by this reviewer.

## Disposition

No required security correction or open blocking finding remains. Proceed to
the independent code/intent review; human merge/release and separately scoped
hosted/paid validation gates remain intact. Deterministic fixtures do not establish
live recommendation quality, balanced recall or measured enjoyment probabilities.
