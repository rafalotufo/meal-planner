# Repository guidance

## Commands

- Install reproducibly: `pnpm install --frozen-lockfile` (Node.js 24.x; tested with 24.15.0/pnpm 10.33.0).
- Package manager: exact `pnpm@10.33.0` in `package.json`; bootstrap missing pnpm
  with `npm install --global pnpm@10.33.0`, then check `pnpm --version`.
- Develop: `pnpm run dev`.
- Verify: `pnpm run lint`, `pnpm run typecheck`, `pnpm run build`; all must pass.
- Family regression: `pnpm run test:family` after build (owns temporary migrated databases).
- Menu regression: `pnpm run test:menu` after build; real Chrome menu QA:
  `node --import tsx tests/menu/browser.ts` (owned test database/server/profile).
- Local explicit migration: `pnpm run db:migrate` after `pnpm run db:setup` (separate owner/runtime URLs).
- Recipe/photo regressions: `pnpm test` (compiled TypeScript and native Node runner).
- Deployment regression after build: `node --import tsx --test tests/deployment/*.test.ts` (includes isolated compiled proxy/page/API operation without migration/source files).
- Authentication regression: `pnpm run test:auth` after build (owns isolated servers).
- Workflow regression tests: `python3 -m unittest discover -s tests`.
- Production preview: `pnpm run start` after build.
- Secrets: `python3 scripts/scan_secrets.py --staged` (zero findings).

## Architecture and scope

TypeScript, Next.js App Router, and Tailwind CSS v4. Root layout owns metadata
and global CSS; the home page is a server component composing main’s approved
recipe-search form and Meal Planner heading. Family/invitation controls live on
separate pages. PostgreSQL is the sole runtime database locally and when deployed. Use typed bound native pg queries, reviewed SQL/journal/catalog in
`drizzle/postgresql/`, and the public Drizzle migration loader. Native Mac setup
uses Homebrew postgresql@17 and a dedicated on-demand private cluster; no Docker
or global brew service. Preserve the original SQLite migration evidence.
No runtime ORM/schema-builder imports: see the reviewed storage compatibility
amendment. Never relax strict checking or patch vendor declarations.

Google sign-in uses server-verified Better Auth sessions with stable verified
Google subject, not its ephemeral stateless user ID. Shared session reads recheck
current DB eligibility. Require `lib/session.ts` family context before all family
reads/effects; derive family IDs server-side. Only explicit auth/invite/static
exceptions in `lib/auth-policy.ts` are public. Exact POST acceptance checks raw
cryptographic identity then rechecks admission/token/recipient/membership in its
immediate transaction; only logout may clear cookies despite lost admission.

Server-only `lib/allowed-google-emails.json` authorizes allowlist-only users;
edit/rebuild/restart to activate list changes. Empty denies those users, while
pending valid invitees get onboarding only and accepted invitation grants permit
access independently. Malformed lists fail closed for all admission. Match email
by trim/lowercase only; never expose this configuration in client code, props,
errors or logs. Family membership alone never grants sign-in eligibility.

Require server-only DATABASE_URL; remote URLs require verified TLS. Runtime never
creates/migrates schema. Family provisioning, invitation creation/acceptance/revocation
and metadata writes use single-connection READ COMMITTED transactions with a common
transaction advisory lock acquired before decision reads and bounded local timeouts.
GET/HEAD/proxy/render/session reads never provision or consume.
Only verified Google callback admission may update an existing subject's email.
Keep shared entities scoped by required family owner. The approved saved-menu
exception permits validated search-result snapshot save/list/remove only;
general recipe creation/editing and meal CRUD remain outside scope.
Exact `/api/menu` and `/api/menu/[id]/remove` paths use the equivalent menu
handler guard because pinned Next Proxy buffers unfinished request bodies before
dispatch. Keep canonical Host, mandatory current JWE/session-token identity
binding, family/admission checks and private/security headers on every method,
including protected405. These are not public auth-policy exceptions; retain
Proxy for all other shapes and `/menu`. See the feature request-timeout note.

Recipe search uses the reviewed Brave parallel-search amendment in
`intent/brave-parallel-recipe-search/`: one Brave Web Search call/20hits,
24safe source fetch attempts including bounded collection expansion, at most
12tool-free per-source curation calls/1200output tokens each and12cards. Keep
Node24,90second Vercel route duration,60second request deadline/cancellation,
family guard before effects, server-only configuration and sanitized errors.
Use source-associated observed titles/ingredient/method evidence; required quote
failures reject, optional time/photos derive deterministically from the same
page. Do not fetch model URLs or treat collections/snippets as recipe evidence.
Preserve strict all-address DNS/pinned HTTPS/no redirect/proxy/credentials and
byte/time/encoding limits. Shared pools cap source2/model12 across new provider
instances, with bounded queues and body-spanning leases; never swallow parent
abort or release a lease before its underlying work settles. No automatic
provider fallback/retries. Keep menu lookup's six-source server bound; notebook
chunks up to12sources. Runtime never logs/persists queries, evidence or secrets.
Old single-call OpenAI adapter/photo-enricher regression evidence is historical;
no duplicate photo-fetch pass is attached to the new Brave runtime.

## Installation operations boundary

The maintainer installation's current targets, release procedures and operational
evidence live in a separately supplied local operations Git repository. Follow
[the two-repository handoff](docs/maintainer-operations.md). Explicitly read both
roots' `AGENTS.md`, the operations installation map and relevant runbooks before
hosted access/configuration, migration/grant, synthetic issuance, deployment or
recovery effects. Sibling placement does not load context. Missing, contradictory
or drifted context stops effects; never guess targets, fall back to Production or
reuse historical approval. Ordinary development needs no private operations access.

Preserve environment/credential isolation, `vercel.json`, immutable migration
history/schema/data, and human merge/release gates. No completed release grants
standing future authority. Exact-source/profile staging acceptance and separate
Production build/manual approval/promotion remain installation requirements in the
private runbooks. Keyless/protected/synthetic checks never prove real OAuth/provider
success. No DROP, ledger rewrite, backup restore, SQLite import, incompatible old
artifact rollback, new grant, paid plan/feature or automatic deployment is implied.
Use only reviewed compatible recovery or explicitly scoped pause authority.

Keep private cluster/config files owner-only. Test databases use the distinct
restricted CREATEDB role and owned random names, never development/hosted data;
test servers force empty paid keys. Hosted checks require recorded targets,
verified TLS and read-only or explicitly rollback-only approved scope, with no
persistent fake data. Historical `intent/`, `org/`, gate records and functional
manifests remain evidence with installation metadata, not current release authority.
See [the separation inventory](intent/documentation-operations-split/inventory.md).

## Verification and workflow

Use approved intent/spec/plan and `org/protocol.md`. Preserve org audit records,
independent review, and human merge/release gates. Report actual command output
and verify visible UI in a real browser at mobile and desktop widths. Python
unittest covers workflow tooling. Node's built-in runner covers authentication
through real HTTP and a test-process-only Google transport fixture; production
code must never import it or add a fake-user bypass. New Google sessions expire
after a fixed 30 days without refresh; existing sessions retain their signed expiry.
The separate Google account-data cookie remains one hour; staging verification
durations stay unchanged. Browser logout cannot revoke copied cookies before expiry,
potentially up to 30 days for new Google sessions, subject to current admission checks.
The dev-only `bun-types/sqlite` ambient declaration supports Better Auth's public
types; keep Node/React types and strict checks. Never suppress
checks or remove failing tests to get a passing run. After fixture development QA has
stopped its owned dev server, Next16.4.6 may leave duplicate global LayoutProps
in .next/dev/types and .next/types. Move only the inactive generated dev/types
directory to a private temporary backup, then regenerate production types/build.
Do not exclude application/tests or weaken the compiler to handle this cache issue.

## Conventions

Prefer small server components and static Tailwind utilities. Do not add client
state, external assets, database infrastructure, or additional UI without scope.
Pin exact stable dependency versions and commit pnpm's generated `pnpm-lock.yaml`.

## Feature artifacts

Use `intent/<feature-slug>/` for every intent and all of its specifications,
including `intent.md`, `spec.md`, `plan.md`, and any feature-specific design
notes. Use lowercase kebab-case slugs. The active feature is selected by `org/loop/state.yaml`.
Before dispatch, read the active work item from `org/loop/state.yaml` and its
sibling spec/plan; keep graph artifact paths aligned. See `intent/README.md`.

## Test language

New application tests and test helpers must use TypeScript, including HTTP,
provider-fixture and browser helpers. Use the pinned tsx loader with Node's
built-in test runner and keep them in strict TypeScript checking. Preserve
the existing Python workflow regression tests; do not migrate or weaken them.

## Staging verification identities

The approved agent-deployment-verification feature adds a distinct synthetic
principal and revocable opaque cookie for explicitly enabled Preview builds only.
Google identities retain verified Google subjects and exact Better Auth JWE/token
binding; exact menu handlers independently bind verification cookies to current
run/member admission. Never forge Google claims or widen the Google allowlist.
Malformed Google allowlist configuration fails closed for every admission path.
Exact `/api/verification/session` bypasses body-buffering Proxy only because its
handler supplies canonical Host, target, method, Origin/nonce, throttle, deadline
and security-header checks. `/verification` stays behind Proxy; only its exact
GET/HEAD uses a Proxy-generated signed nonce and matching HttpOnly cookie.
Ordinary/Production manifests stay disabled; runtime Production always denies.
Synthetic members may use approved snapshot menu and plan read/approve/suggest
flows, never provisioning/invitations/URL curation or unrelated background jobs.
Operator CLI issuance/revocation/cleanup changes only the exact approved staging
database over verified TLS; browser agents receive only a private short-lived
handoff. No runtime migration or new hosted authority is implied. See
`intent/agent-deployment-verification/spec.md`, `plan.md` and `implementation.md`.

## Hosted weekly scheduler

The current HTTP scheduler is fixed to the maintainer installation and remains
disabled by default elsewhere. Its exact schedule/targets and approved delivery
limits belong in the supplied private operations runbooks. See
`intent/weekly-plan-scheduler/spec.md` for the historical application design. Exact `/api/plans/generate` is a narrowly
authenticated machine GET effect, excluded from Proxy only because its handler
owns all-method exact project/env/service-Host, Bearer, method/target and security
checks. It is not public auth policy; browser cookies never grant this authority.
Only this route may accept the fixed Production machine origin and its exact own
generated Host from validated server-side VERCEL_URL; retain canonical
browser/menu Host and Google admission boundaries unchanged. Missing/malformed
system metadata fails503 for both service Hosts; never suffix-match incoming
Hosts, trust forwarding headers, override the system variable or guess a fallback.
Staging must exercise both approved service origins, ordinary generated
browser/menu421 and exact post-release cron-host attribution before success.
Enabled hosted
configuration requires explicitWednesday, separate server-only64hex CRON_SECRET
and exact reviewed MEAL_PLAN_SCHEDULER_ORIGIN. Defaultdisabled; runtime never
migrates. Requests own60second deadlines/pools, stop new families on abort and
settle started work before returning. Preserve existing/final plans and synthetic
exclusion. Probe is Preview-only and rollback-only; native unattended dispatch
cannot be claimed from Preview/manual checks. Production activation/configuration
and release remain separately gated; no standing authority follows from this work.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
