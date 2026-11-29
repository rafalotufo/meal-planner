# Application architecture

Meal Planner is a TypeScript Next.js App Router application with PostgreSQL,
server-verified Google authentication and family-scoped recipe data. Tailwind CSS
v4 styles the interface. Server components read protected data; narrowly guarded
handlers perform mutations. [Configuration](configuration.md) describes runtime
variables and [development](development.md) describes tools and checks.

## Identity and admission

[Authentication](../lib/auth.ts) uses Better Auth with Google identity scopes.
The stable identity is the server-verified Google subject, not Better Auth's
transient stateless user ID. Shared session reads recheck current eligibility.
Only a verified Google callback may update an existing subject's email.

The server-only [email allowlist](../lib/allowed-google-emails.json) admits
allowlist-only users. Valid pending invitations permit onboarding; acceptance
creates an independent durable admission grant. Membership alone grants no login
eligibility. Malformed allowlist configuration fails closed for every admission
path. Email matching trims/lowercases only and never merges dot/plus aliases.
The allowlist must not enter client code, HTML, props, errors or logs.

New Google sessions have a fixed 30-day expiry without refresh; signed existing
sessions retain their expiry. The separate Google account-data cookie lasts one
hour. Cookies are host-only, HttpOnly, SameSite=Lax and Secure on HTTPS. Logout
clears browser context even after admission loss; copied cookies remain usable
until expiry while current admission checks still permit them. No fake-user,
fixture transport or synthetic Google claims belong in production authentication.

## Request and family boundaries

[Session context](../lib/session.ts) derives family identity on the server before
all family reads/effects. Queries constrain both record and required family owner;
related entities must share that owner. Page loads, GET/HEAD, Proxy and session
reads never provision families or consume invitations. Provisioning and invitation
creation/acceptance/revocation use explicit guarded effects and locked transactions.
An invitation binds its recipient, expiry, token digest and membership decision.

Only explicit [auth-policy exceptions](../lib/auth-policy.ts) are public. Protected
requests retain exact canonical Host, current admission, identity binding and
private/security headers on every method, including protected405. Trust neither
caller-supplied family IDs nor forwarding headers as authority.

Exact `/api/menu` and `/api/menu/[id]/remove` use equivalent handler guards because
Next Proxy buffers unfinished bodies before dispatch. Their handlers independently
bind current JWE/session-token identity, validate target/method/Host/admission and
retain request deadlines. These are not public auth exceptions; other shapes and
`/menu` retain Proxy. The exact verification exchange and machine scheduler routes
also own their complete guards rather than becoming generally public paths.

## PostgreSQL and migrations

PostgreSQL is the only runtime database. Typed bound native `pg` queries operate
on reviewed SQL and bundled runtime compatibility metadata; no runtime ORM/schema
builder is imported. The public Drizzle migration loader reads the explicit SQL
migration artifacts. Keep strict declarations and the narrow development-only
`bun-types/sqlite` ambient support needed by Better Auth's public types.

Runtime uses restricted `DATABASE_URL`; explicit migrations use the separate owner
URL and validated target pair. Remote URLs require verified TLS. Build/start/
request reads never create or migrate schema. Runtime rejects missing, changed or
unreviewed migration/catalog/security state: expected columns, constraints, indexes,
ownership, effective privileges, functions, triggers and policies all matter.
Managed-provider ACL metadata requires a reviewed compatibility profile.

Migrations have immutable identities/checksums and explicit dependencies; reviewed
independent changes need digest-bound compatibility evidence. Historical ledger
rows are not renumbered or rewritten. Pending SQL, ledger changes, final grants
and validation execute atomically under the common advisory lock. Mutations use
single-connection READ COMMITTED transactions, acquire that lock before decision
reads and apply bounded local timeouts. Conservative cross-process serialization
is intentional. Runtime retains no schema-owner or TEMP authority.

An older binary can reject a newer database even when both once worked separately.
Recovery must preserve data and use a reviewed compatible correction or explicitly
scoped pause. Do not DROP, rewrite ledgers, restore backups, import local data or
alter grants as an implicit repair. Preserve original SQLite migration evidence;
SQLite is not a runtime fallback. See [deployment requirements](deployment/self-hosting.md).

## Recipe search and curation

A search performs one Brave Web Search request for at most20 hits, then up to24
safe source fetch attempts, including bounded collection expansion. At most12
tool-free model curation calls produce at most12 cards. Source-associated observed
titles, ingredients and method evidence support the result; failed required quotes
reject it. Collections/snippets cannot substitute for recipe evidence. Optional
time/photos derive deterministically from the same fetched page. Never fetch a
model-proposed URL, attach a duplicate photo-fetch pass, retry automatically or
fall back to another provider.

All-address DNS checks, pinned HTTPS, no redirect/proxy/credentials and strict
byte/time/encoding bounds protect source fetching. Shared pools cap active source
work at2 and model work at12 across provider instances, with bounded queues and
body-spanning leases. Parent cancellation is never swallowed; started work must
settle before releasing its lease. Search has a60-second application deadline and
90-second route budget. Provider keys, search queries, raw fetched pages, model
verification excerpts and raw provider errors are never logged or persisted. See [exact configuration limits](configuration.md#recipe-search).

The complete ingredient list is extracted deterministically from the same associated
structured Recipe node, separately from bounded model evidence excerpts. Validation
accepts 1–100 nonblank lines, at most 500 code units per line, an optional published
yield of at most 160 code units and at most 8192 serialized UTF-8 bytes. Invalid or
oversized lists are unavailable as a whole; never truncate them into a claimed
complete list. Preserve published order, repetitions, quantities and units without
inference or scaling. Search results can remain visible without ingredients, but
the browser and snapshot-save server effect both require a valid nonnull list before
an unsaved result can be added. Historical readers and separate URL curation still
accept missing lists. This validates the existing client-submitted snapshot contract,
not cryptographic provenance or fresh server verification of the remote page.

Saved URL curation uses a guarded family-owned workflow, distinct from general
recipe CRUD. Pending/failed saves remain distinguishable; only ready eligible
recipes enter plans and suggestions. Images are attributed direct publisher URLs,
not archived copies or another server-side photo-fetch pass.

### Menu-based discovery

Discovery accepts 1–6 unique saved recipe IDs through the exact guarded Menu POST
mode. It requires a Google principal and resolves every ready seed within the
server-derived family before provider effects; browser-supplied URLs, snapshots
and family IDs are not seed authority. It does not refetch selected recipes, write
preferences or auto-save results.

One tool-free planner infers two separate culinary directions per seed. Validated
plain terms become application-composed OR branches for one Brave request, with
no model URLs or operators accepted. The request observes up to 24 eligible source
candidates within the same 24-fetch/20-second source budget. One tool-free grouping
call partitions observed dishes; the server chooses the earliest source in each
group and curates at most ten representatives. Invalid grouping fails closed;
there is no retry or URL-only fallback. Ordinary text search has no grouping step
and retains its twelve-curator/card limit.

Discovery redistributes twelve model calls across planner1, grouping1 and at most
ten final curators, within the existing shared pools and aggregate input budget.
Final curation checks source title/ingredient/method quotes and a quote tied to at
least one seed. Temporary explanations are cautious culinary inferences, not
other-user ratings or dietary evidence. Results exclude selected sources and
interleave by matching seed without promising equal coverage. Seed projections
and grouping samples are incomplete; absence cannot establish ingredient absence.
All stages share one 55-second provider deadline under the 60-second request bound.

## Menu and weekly plans

Snapshot menu save/list/remove preserves family scope and normalized-source
uniqueness. Search-result saved-status lookup accepts at most six source URLs per
request; notebook callers chunk larger sets. Menu listing is bounded/paginated.
Classification is one of Main, Side or Veggie; it describes a meal role, not a
dietary claim.

[Composition policy](../lib/plans/composition.ts) targets four Main dishes, two
Sides and two Veggies, at most eight distinct sources. Generation ranks ready,
classified recipes within their categories using recent use and deterministic
week tie-breaking. Shortages produce partial plans without borrowing categories;
no eligible recipes produces no draft. Repeated generation retains an existing
week. Reads never recompose or rewrite historical snapshots.

Suggestions and acceptance recheck current eligibility, family ownership,
source uniqueness, plan revision and category. A categorized slot can accept only
a same-category replacement; legacy unclassified snapshots retain their supported
behavior. Approval/finalization and other-slot suggestions preserve the existing
revision and conflict boundaries. These are weekly choices, not daily assignments.

Saved recipes and plan snapshots can carry complete published ingredient lists.
Generation and swaps copy stored lists. Finalization fills only missing snapshot
lists from ready same-family saved recipes with matching source URLs, within its
existing locked database transaction; it makes no network or model call and does
not replace existing snapshot lists. Confirmed plans render ingredients by recipe
with unscaled published quantities/yield and an honest unavailable fallback. An
explicit bounded, target-checked operator backfill can enrich older saved recipes;
reads and confirmation do not run it automatically.

Plan reads separately obtain recent finalized history and all retained week keys
for the current family. The dropdown uses the latter without scanning other families
or creating missing plans. Selecting a week is a read-only GET; past drafts and
finalized plans retain their existing edit/finalization restrictions.

## Plan generation and scheduling

The plan-generation CLI is an explicit database write, not a health probe. Its
weekday is configurable; unset defaults Thursday. The optional HTTP scheduler is
disabled by default. It has fixed target, project/environment and canonical service/
browser origin checks; setting a secret does not make an arbitrary target valid.
An enabled contract requires Wednesday, independent64-hex `CRON_SECRET`, exact
service origin and provider-owned generated hostname metadata.

Only exact `/api/plans/generate` may accept the validated machine service origins
and its own generated Host. Browser cookies/forwarded headers never grant machine
authority. The handler checks every method, exact path/no query/body, Bearer token,
Host, environment and private/security headers. Missing/malformed system metadata
fails closed; never override `VERCEL_URL`, suffix-match an incoming Host or weaken
ordinary browser/menu Host validation. Requests own60-second deadlines/pools,
stop starting families on abort, settle started work, preserve existing/final plans
and exclude synthetic families. Preview/manual/probe checks do not prove native
unattended dispatch. A new scheduling integration requires reviewed implementation.

## Synthetic verification

Synthetic verification is explicitly enabled Preview-only and fixed-target. Its
build policy and runtime bind project, deployment, source/profile, origin and
database identity; ordinary/Production policies remain disabled and Production
always denies. It uses a distinct revocable principal/cookie, not forged Google
claims or a widened allowlist. Build-generated policy files are private, generated
artifacts rather than tracked configuration or public environment variables.

Exact `/api/verification/session` supplies canonical Host, target, method,
Origin/nonce, throttle, deadline and security checks. `/verification` stays behind
Proxy, with exact GET/HEAD using its signed nonce and matching HttpOnly cookie.
Exact menu handlers bind synthetic cookies independently to current run/admission.

Issuance/revocation/cleanup is a target-scoped operator effect over verified TLS;
browser agents receive only a private short-lived handoff. Five-minute single-use
entry credentials create sessions capped at fifteen minutes and a thirty-minute
run. Synthetic access permits only approved snapshot-menu/plan collaboration,
never invitations, provisioning, URL curation or unrelated jobs. Cleanup revokes
first and acts only on proven-owned data. Synthetic/fixture/protected/keyless
checks cannot establish real OAuth, live-provider or release success.
