# Meal Planner

A Next.js App Router application protected by Google sign-in for finding existing
web recipes from a description. Results show source links, cooking summaries,
available photos and source-supported cooking times, styled with Tailwind CSS v4.

> This branch uses PostgreSQL for local development and Vercel-compatible family
> persistence. Native Mac setup is below. Separate Neon Preview/Production
> databases are migrated and their Vercel connection variables are configured.
> Main is merged. The first PostgreSQL Production attempt is paused after a
> proxy packaging failure; see org/reviews/postgresql-production-live-001.md.
> A reviewed correction and renewed release authorization are required to resume.

## Recipe search notebook

Search results appear in a responsive recipe grid, grouped under each search.
Open a previous group to revisit its results. Filters and sort choices stay
with that group and run locally without making another search request.
History stays in this page's memory and clears on refresh or navigation.

Every valid search automatically opens **T-Rex Runner** while recipes are
loading. Tap Space on the focused game surface or **Jump** for a short jump;
hold for a higher jump over large cacti and clusters. The run accelerates to its
maximum speed in 18 active seconds, with varied tighter gaps and breathing room.
After a collision, Jump restarts with a fresh obstacle sequence. **Pause / Resume** and **Hide game**
keep play optional. Hidden games can be shown again while that search is
pending, restoring the same paused round. Reduced motion starts paused until
Resume is selected. Leaving the game, hiding the tab or window blur pauses it;
returning does not resume automatically.

The game fills the available content width, runs locally and makes no recipe
requests. Results, including zero matches, immediately close the game. Search
errors also close it; history remains available. Scores are transient and clear
on each new valid search or navigation. Original T-Rex sprites and adapted
Chromium-derived calculations are pinned locally; the game links to complete
[third-party notices](public/games/t-rex/THIRD-PARTY-NOTICES.txt). See the
[provenance record](intent/t-rex-runner/provenance.md) for source mapping,
original copyrights and exact asset hashes.

Chickpeas and Pasta pills appear when those words occur in returned recipe
titles; they do not verify ingredient lists. The “25 min or less” pill uses
only exact reported total times. Missing, ambiguous and cook-only times stay
under All recipes and sort after known totals when choosing Quickest first.
Original source links, reported time labels and optional-photo fallback remain
available on every card.


## Shared recipe menu

Choose **Add to menu** on a search result to save its text, source link, time and
available publisher photo URL for your family. **Menu** opens `/menu`; every
current family member can save, browse or remove recipes. Repeated saves of the
same normalized source URL retain the first saved snapshot.
The button shows disabled **Added to menu** once saved, including recipes already
saved before the current search. Active searches check at most six recipe URLs
for this family's saved status; reopening a search checks again. **Retry checking
menu** retries only this status check when unavailable, while a failed save has
its separate retry. The app does not poll for another device's changes.
There is no maximum collection size; **Older recipes** replaces each 50-entry page and **Newest
recipes** returns to the beginning. Reload to see another device's changes.

Google members can choose **Find recipes I’ll enjoy** on Menu, then select one
to six ready recipes from the current page. Checkboxes appear only in this mode.
The favourites can express different tastes; recommendations infer possible
connections from recipe knowledge, without claiming that other users liked them.
Results use the same filters, sorting, recipe cards and **Add to menu** action as
ordinary search, with a short **Inspired by** explanation. **Change selection**
keeps the checked choices; **Back to menu** refreshes saved recipes. Selections,
results and explanations last only on this page until refresh; only an explicit
save persists the normal recipe snapshot. Unprepared links cannot be selected.

Discovery explores two broad culinary directions per selected recipe in one
Brave request. It safely observes up to24 candidate recipes within the existing
source limits, then uses one bounded semantic comparison to group equivalent
meals before verifying at most10 representatives. This keeps the existing
12-model-call ceiling: one planner, one grouping call and up to10 curators.
Different publishers or title aliases of the same meal should occupy one result;
short lists remain short rather than being padded with duplicates. Grouping is
a model judgment using sampled observed evidence, so live variety and balanced
coverage are not guaranteed. Ordinary recipe search keeps its existing behavior.

**Remove from menu** first asks for confirmation and names the recipe. Cancel,
Escape or clicking the backdrop keeps it saved. Failed actions can be retried;
each removal retry asks again. Images remain direct browser-loaded publisher
URLs with **Photo unavailable** only for absent/failed images. They are saved
links, not archived photos. Saving and browsing do not trigger another search
or fetch a recipe/photo on the server.

This feature adds PostgreSQL migration `0001_saved_recipe_menu` and its narrow
runtime SELECT/INSERT/DELETE grant. Runtime never migrates schema. Apply reviewed
migrations explicitly through the existing operator workflow before running a
new build against an older database. Runtime requires its immutable migration
IDs and an exact reviewed schema/security profile; unknown additions fail closed.
This branch's local tests migrate only disposable
test databases. Development and hosted migrations, deployment and promotion
remain separate authorized operations. The original hosted provisioning verifier
expects empty targets and is not a populated-data upgrade runbook.

The separately approved November24 cutover applied this migration to development,
Preview and Production; see the [release record](intent/saved-recipe-menu/production-result-2026-11-24.md)
for actual verification and observation status. Initial-only deployments are
incompatible with the new exact catalog. Preserve saved data and follow the
reviewed schema-compatible recovery plan; an old artifact is not a safe rollback.

## Local development

Use Node.js 24.x and pnpm 10.33.0 (pinned in `package.json`).
Verified with Node.js 24.15.0 and pnpm 10.33.0.

If pnpm is not installed, bootstrap the exact version once:

```bash
npm install --global pnpm@10.33.0
pnpm --version
```

Existing pnpm/Corepack users can use the pinned version from `package.json`.
Install native PostgreSQL and configure authentication as described below, then:

```bash
pnpm install --frozen-lockfile
pnpm run db:setup
pnpm run db:migrate
pnpm run dev
```

Commit the generated `pnpm-lock.yaml` with dependency changes. Dependency build
scripts are reviewed explicitly in `pnpm-workspace.yaml`; unreviewed scripts
fail installation. Scoped pnpm overrides remove Drizzle’s unused optional SQLite
peers; no native SQLite build is needed for this PostgreSQL application.

Open the configured origin, for example <http://localhost:3000>. Anonymous
navigation redirects to `/sign-in`. Local family storage is required in this
branch. Google eligibility comes from the server-only allowlist or a valid
recipient invitation; acceptance creates its independent durable grant.

## Google authentication setup

1. Copy `.env.example` to `.env.local` **before** `db:setup`, or add its authentication settings to the generated file. Do not overwrite generated database URLs. Keep real credentials out of Git.
2. Set `BETTER_AUTH_URL` to the exact application origin (for example,
   `http://localhost:3000` locally or `https://meal-planner.example` in production).
   Use HTTPS outside localhost/loopback. No URL path, query, username or password
   is allowed. Open that exact host; reverse proxies must preserve its Host header.
3. Generate a random secret with `openssl rand -base64 48` and set
   `BETTER_AUTH_SECRET` to that value. At least 32 bytes are required.
4. Create a Google OAuth **Web application** client. Register exactly
   `<BETTER_AUTH_URL>/api/auth/callback/google` as its authorized redirect URI,
   e.g. `http://localhost:3000/api/auth/callback/google`. Configure Google's consent
   screen/test users as appropriate for your project. Put the client values in
   `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`; neither is a public browser variable.
5. Restart the server, visit `/sign-in`, and select **Continue with Google**.
   To end the current browser session, visit `/sign-out` and select **Sign out**.

Maintain authorized accounts in `lib/allowed-google-emails.json`. This checked-in
server-code array contains the owner-approved Gmail addresses; it is not sent
to browser code or exposed by an endpoint. To add or remove access, edit the
array, rebuild, and restart/redeploy the application through the normal review
and release gates. An empty array denies allowlist-only users; valid pending recipients and
accepted invitation grants retain their intended admission. Malformed
configuration fails closed for all application admission. Address matching trims whitespace and lowercases only; dots, plus
suffixes and `googlemail.com` aliases are not merged. Google must assert a
verified email. Eligibility is checked before creating sessions and on every
protected request, so removing an allowlist-only account blocks its old sessions after the
updated code is activated. A separately accepted invitation grant remains tied
to its verified Google subject; family membership alone never creates eligibility. The UI uses the same generic failure for denied
accounts and other sign-in failures.

Missing or invalid configuration returns a closed `503` response. Builds do not
require secrets. Application pages and endpoints verify sessions on the server;
protected APIs return `401` for anonymous requests. Only exact sign-in/OAuth, invitation shell/context POST, and non-sensitive
framework asset exceptions are public. New pages,
route handlers and actions must also check the shared server session helper
before reading protected data or performing side effects. Current family context
is also mandatory for the recipe home/search endpoint, before any paid provider
work; pending onboarding identities cannot search.

Sessions use encrypted HttpOnly, SameSite=Lax, host-only cookies, Secure on HTTPS.
New Google sessions expire after a fixed 30 days without refresh. Existing sessions
keep their original signed expiry; sign in again to obtain the longer lifetime.
The separate Google account-data cookie remains limited to one hour and is not
required to keep the application session active. Logout clears the current browser's
auth and invitation-context cookies, including after admission loss; it cannot revoke a previously copied cookie before expiry, potentially up to 30 days for new sessions, subject to current admission checks. Rotate
`BETTER_AUTH_SECRET` to invalidate all sessions in an emergency. Google access
uses identity scopes only; no offline/refresh-token access is requested.

Sources: [Better Auth Next.js integration](https://better-auth.com/docs/integrations/next),
[Google provider](https://better-auth.com/docs/authentication/google), and
[stateless sessions](https://better-auth.com/docs/concepts/session-management#stateless-session-management).

## Local worktrees

The tracked `.worktreeinclude` copies the ignored root `.env.local` into future
local Codex-managed worktrees. The file must already exist at the source
checkout's root. Existing worktrees are not backfilled, and `.env.local` remains
ignored by Git. Create worktrees from a branch containing the committed rule. See the
[Codex worktree documentation](https://learn.chatgpt.com/docs/environments/git-worktrees#copy-ignored-local-files-into-managed-worktrees).

## Recipe-search configuration

Set server-only `BRAVE_SEARCH_API_KEY` and `OPENAI_API_KEY` in local ignored
`.env.local`, with `RECIPE_SEARCH_PROVIDER=brave`. Restart after configuration
changes. The retired runtime `openai` selector and missing keys fail with the
existing unavailable state; there is no automatic paid fallback. Hosted keys
and selectors require a separately approved release/configuration change.

| Variable | Default | Purpose |
| --- | --- | --- |
| `RECIPE_SEARCH_PROVIDER` | `brave` | Brave Web Search plus parallel per-source curation. |
| `BRAVE_SEARCH_API_KEY` | Required | Existing Search-plan key for `/res/v1/web/search`; Answers is not used. |
| `OPENAI_API_KEY` | Required | Existing project key for tool-free Responses curation. |
| `OPENAI_RECIPE_MODEL` | `gpt-6.2-sol` | Curation model supporting strict structured output. |

One Brave request discovers up to20source URLs. The server safely fetches up
to24pages, including bounded nonrecursive expansion of at most two relevant
collections. Collections are never returned as recipe cards. Each individual
candidate needs source-associated title, ingredients and cooking steps. Up to
12independent model calls curate these pages concurrently, with no web tools,
retries or repair calls, and up to12unique cards are returned in discovery order.
The full user query is retained for curation; Brave receives a bounded discovery
prefix when the1000character form input exceeds its600character/75word limit,
which can reduce discovery recall for long descriptions.

The model writes a concise summary and source excerpts. The server checks
observed titles and exact cooking/ingredient evidence before projecting the
existing Recipe shape. These checks do not independently prove every source
fact, dietary constraint or family preference; live source sampling remains
necessary. Optional time/photo metadata is derived from the same associated
source HTML, not generated by the model. Unknown metadata stays null, and there
is no duplicate photo-page fetch pass. Photo display retains its fallback and
no-referrer behavior; no server image downloads or image proxy are introduced.

Every source and collection child uses all-address DNS validation and pinned
native HTTPS with verified hostname, no redirects/proxy/credentials, strict
encoding/header/1MiB body bounds and a3second page timeout. Source parsing is
bounded and never executes scripts or renders publisher HTML. Shared process
pools allow2active source jobs/48queued and12active model requests/24queued.
Queued aborts are removed; active leases cover complete response processing.
Each curation is capped at1200output tokens,32768payload UTF-8 bytes and8192
instruction/schema bytes; aggregate input is capped at491520bytes per search.
Each item has an8second absolute deadline including shared-pool wait, response
body and validation. Expired queued items never start; slow candidates are
cancelled and skipped while valid siblings can return. With no valid card,
any curation expiry reports a timeout even if another candidate rejected.
Queries, source evidence, provider errors and credentials are not logged or
persisted by runtime. Brave receives the discovery query; OpenAI receives the
full query and bounded public-source evidence with `store:false`.

Keep the60second request/90second route contract,2active searches and20accepted
searches per process per rolling minute. Internal phase limits reserve time for
bounded discovery/source/curation work. Candidate failures can preserve valid
siblings; parent cancellation always times out the whole request. These are per-process limits,
not distributed spending controls. Provider project controls and multi-instance
usage require separate review before deployment.

The notebook displays up to12cards and checks saved-menu membership in at most
two authenticated chunks of six, preserving the menu endpoint's existing bound.
A failed chunk remains unknown until retry; existing successful saves are
reconciled against stale lookups.

## Verification and production preview

```bash
python3 -m unittest discover -s tests
pnpm test
pnpm run lint
pnpm run typecheck
pnpm run build
pnpm run test:auth
pnpm run test:family
pnpm run test:menu
node --import tsx --test tests/deployment/*.test.ts
pnpm run start
```

The production preview also runs at <http://localhost:3000>, with the configured
Google credentials. Check sign-in and the authenticated home page at mobile and
desktop widths, including recipe cards, missing-photo fallback, keyboard use,
loading, errors and no horizontal overflow.

`test:auth` uses Node's built-in runner with the pinned tsx loader for TypeScript tests and helpers, starts its own production servers, and
owns temporary migrated databases and needs no real Google credentials. It intercepts outbound Google token/JWKS HTTP
responses only in a test-process preloader and then exercises real OAuth state,
provider signature verification, encrypted sessions, denial/expiry and logout.
Production code has no fake user, test provider, or alternate session verifier.
These local tests do not prove a real Google consent/credential round trip;
perform that with a dedicated Google test account in the configured environment.
Optional isolated macOS Chrome QA after build: `node --import tsx tests/auth/browser.ts`
and `node --import tsx tests/family/browser.ts`. These use test-only Google/recipe/image
fixtures and a temporary browser profile, with no paid calls or production DB.
Menu QA: `node --import tsx tests/menu/browser.ts` checks the actual compiled menu
API/store in an owned database, with Google/search/photo and deliberate one-shot
failure fixtures only; it captures mobile/desktop/confirmation screenshots.

Recipe behavior tests and fixtures use TypeScript compiled into ignored
`build/recipe-tests/` by `pnpm test`, then run with Node's native runner.
They use injected transport fixtures without credentials or production fixture modes.
Live recipe discovery still requires separate provider/source verification.

Python's standard-library tests cover workflow tooling, including the active
feature plan path used by the PR and staged-change checks. Select a plan via
`--plan intent/<feature-slug>/plan.md`, or let `workflow-graph.yaml` select it.
Repositories without a graph retain the legacy root `plan.md` fallback.

## Vercel deployment

Future releases validate the exact reviewed release SHA on isolated staging,
then obtain owner acceptance of the Preview deployment/configuration and actual
checks/known gaps before a separate Production build. Follow the
[staging runbook](intent/vercel-candidate-validation/staging-runbook.md),
[Production runbook](intent/vercel-deployment/deployment-runbook.md) and approved
[process amendment](intent/staging-first-release/spec.md). Main ancestry or
similar source bytes do not substitute for exact-SHA acceptance. Later audit/gate
commits may reference a fixed source; deploy that pinned clean source, not an
implicitly newer HEAD. Source/configuration/alias/scope drift requires fresh
attributed staging validation and acceptance.

OAuth, UI and scoped provider/cancellation/WAF functional validation belong on
staging. The last recorded staging setup is keyless; verify the actual release
profile. Missing-key evidence does not establish provider success; required paid
coverage needs separate bounded authority, or the owner must explicitly
accept that named gap. Protected/inconclusive helper results stay inconclusive.
No Production-key copying or automatic fallback to Production functional checks.
The intended Production origin `https://lotufo-meals.vercel.app` must serve the
app directly with separately authorized matching auth/Google callback/database
configuration before release; its last recorded old-host redirect is insufficient.

Production still requires human merge and fresh committed release authority:
`--prod --skip-domain` builds a distinct candidate, followed by readiness/parity
inspection, manual promotion and minimal canonical anonymous health with scoped
recovery. Do not promote Preview. An explicit concrete approval may combine
staging acceptance and Production authority; generic hooks do not automatically
verify staging SHA/profile parity. No Git auto-production deployment or paid
hosting feature is introduced; existing OpenAI project limits stay unchanged.

`vercel.json` keeps pnpm's frozen lockfile and Node search cancellation, with a
90-second platform duration and60-second app deadline. Set the existing
`ENABLE_EXPERIMENTAL_COREPACK=1` build policy for exact pnpm10.33.0 and inspect
effective settings. Node24.x is pinned by major; Vercel controls patch updates.
Private env and operator/audit/test/cache files remain excluded from uploads.

### Weekly plan scheduler

The hosted scheduler integration targets **Wednesday09:00 America/Toronto**.
The owner accepts Vercel Hobby delivery during09:00–09:59, rather than an
exact-minute start. Two Wednesday cron entries at13:00/14:00UTC cover daylight
saving: winter's early call skips before09; summer's later call reconciles
existing plans or provides an extra recovery opportunity as late as10:59ET.
Each due invocation fills only missing upcoming Sunday weeks from eligible
families' saved recipes. Existing drafts, family edits and final history remain
unchanged. It makes no paid-provider calls. Vercel does not retry failed cron
requests; manual same-Wednesday retries are idempotent. A missed entire day has
no automatic backfill.

Activation requires separate release approval. Enabled configuration requires
`MEAL_PLAN_SCHEDULER_ENABLED=true`, explicit `MEAL_PLAN_DRAFT_DAY=Wednesday`, and
an independent random32-byte `CRON_SECRET` encoded as64hex characters. Keep
separate staging/Production credentials private in their exact deployment
scope; never pass a secret through URLs, command arguments or browser state.
Set `MEAL_PLAN_SCHEDULER_ORIGIN` to the exact Preview origin
`https://meal-planner-staging-rafalotufos.vercel.app`, or the separately reviewed
Production machine origin `https://meal-planner-rafalotufos-projects.vercel.app`.
The latter applies only to this service route; Production browser auth/menu
still require `https://lotufo-meals.vercel.app`. Project and Vercel environment
attribution must match the reviewed target. Disabled/unset is404; incomplete or
mismatched enabled configuration fails closed.

Enabled configuration also requires the platform-supplied `VERCEL_URL`: this
deployment's exact lowercase ASCII generated `.vercel.app` hostname, without
scheme, port, path or other URL syntax. Do not override it in project settings
or guess a fallback. Missing or malformed metadata fails503 even on the stable
service hostname. Only this service handler accepts either the configured stable
machine Host or that exact own generated Host; it never suffix-matches incoming
requests or trusts forwarding headers. Normal browser/menu/auth canonical Host
checks remain unchanged.

`GET /api/plans/generate` requires an accepted machine Host and dedicated Bearer
credential; user cookies cannot invoke it. Authenticated non-GET methods return405.
The route returns only aggregate counts and logs one sanitized completion/failure
event. Review cron invocation status/errors after activation and confirm actual
registered target/Host and first scheduled delivery; manual success alone does
not prove native dispatch. The first attempt was rolled back when registered
cron definitions exposed a generated hostname that the original fixed-alias
guard rejected. Corrected staging must test both stable and exact own generated
origins, and a separately approved Production release must compare installed
cron hosts with the current deployment's own generated URL. See the
[corrective contract](intent/weekly-plan-scheduler/hosted-target-correction.md).
No runtime date/family override is supported. Each
request owns a60-second deadline and pool; partial completed family transactions
remain safe for same-day reconciliation. Native cron runs only in Production.

The optional `scripts/check-meal-plan-scheduler.ts` operator probe is restricted
to the recorded verified-TLS Preview database through private
`MEAL_PLAN_SCHEDULER_PROBE_DATABASE_URL`. It has no arguments, commit mode or
Production fallback. Its deterministic due-clock/storage proof is rollback-only,
separate from hosted HTTP evidence. Follow the reviewed
[scheduler spec](intent/weekly-plan-scheduler/spec.md) and actual
[verification record](intent/weekly-plan-scheduler/verification.md).
Production release preparation must bind the exact accepted staging source and
profile. Rotate credentials through reviewed private environment configuration
and redeployment under the corresponding staging/release authority. Recovery
disables this scheduler through an approved compatible correction or scoped
cron toggle; never remove plans/schema or deploy an incompatible old catalog.

## Families and invitations

Visit `/family` after signing in to see your family, invite someone by verified
Google email, or revoke a pending invitation. Copy the generated link and share
it with its intended recipient. It is shown only once, expires after seven days,
and is never emailed automatically. Revocation affects pending invitations; it
does not remove accepted members or their independent sign-in grants.

The link's fragment is removed before navigation and placed in an HttpOnly
selection cookie; only its SHA-256 hash is stored in the database. A recipient
must sign in with the matching Google-verified email and explicitly **Join family**.
A pending invitation blocks automatic family creation even if its recipient signs
in without the link; reopen the link to accept. Anyone already in a family cannot
accept another invitation, including one-person families with no data.

An eligible new user without a pending invitation or presented invitation context
automatically receives a family through a guarded POST. Page loads never create
families. Canceling onboarding signs out and leaves the invitation pending; invalid,
expired or revoked links never fall through to family creation. An allowlisted
person can later sign in normally without an active invitation/context to create
their own family. An unlisted person needs a valid invitation or an accepted grant.

Membership is keyed by verified Google subject and persists across logout/restart.
Pre-feature cookies require a fresh Google login. A fresh verified login may update
that subject's email; stale cookie reads cannot rewrite it or merge identities.
Recipes and meals are not implemented. Every future shared record must have a
required family owner; reads/updates/deletes must constrain record ID and the
server-derived family ID, and related records must share that ownership.

## Native PostgreSQL development

Install the versioned Homebrew formula (verified PostgreSQL 17.11 on Apple Silicon):

```bash
HOMEBREW_NO_AUTO_UPDATE=1 HOMEBREW_NO_INSTALL_CLEANUP=1 brew install postgresql@17
pnpm install --frozen-lockfile
pnpm run db:setup
pnpm run db:migrate
pnpm run dev
```

`db:setup` creates a dedicated private cluster at
`~/Library/Application Support/MealPlanner/postgresql-17/data`, starts it on
`127.0.0.1:5432`, and creates `meal_planner_dev`. It uses SCRAM passwords and
separate `mp_bootstrap` (setup only), `mp_migrator` (schema owner), `mp_runtime`
(DML only; read-only migration ledger) and `mp_test` (isolated DB creation) roles.
Test credentials cannot connect to development data. Directories are 0700;
credentials and `.env.local` are 0600, excluded from Git and CLI uploads.
Generated credentials stay in the private cluster directory; ignored
`.data/postgres/development.env` and `.env.local` hold local connection settings.
Never paste these URLs into shell arguments, logs, issue reports or chat.

Homebrew may create its own default cluster at `/opt/homebrew/var/postgresql@17`;
this project does not use/start that cluster or register `brew services`.
The formula is keg-only; scripts resolve its bin directory through `brew --prefix`.
Docker is unnecessary. Its initial evaluation created no project containers or
volumes. Database files persist through stop/start and Mac restarts.

```bash
pnpm run db:status
pnpm run db:stop    # only this project's cluster; preserves data
pnpm run db:start   # start on demand, including after restarting the Mac
pnpm run db:check   # read-only history/schema/runtime-permission diagnosis
pnpm run db:migrate # explicit reviewed migrations; never runs on requests/build
```

If port 5432 is occupied, stop and resolve the conflict explicitly; do not kill
other services. Preserve the private cluster and credentials when changing
worktrees. Running `db:setup` in another checkout reuses this project cluster and
writes that checkout's ignored config. It rejects symlink/ownership ambiguity.
It never deletes/reset databases or replaces an unrelated cluster. Use a separate
reviewed setup if another development project already owns these role/database names.

Runtime requires server-only `DATABASE_URL`; migrations use the schema-owner
`MIGRATION_DATABASE_URL`. Builds need no database/secrets. Missing/unmigrated,
changed-history or unexpected-schema databases fail closed. `drizzle/postgresql/`
contains reviewed SQL, legacy journal/checksum evidence and bundled compatibility
metadata. Runtime validation needs no SQL files or source tree. It checks required
columns, constraints, indexes, ownership, effective table/column privileges,
ledger security, functions, triggers and row-security state. The current finite
profiles reject application functions, custom triggers and policies; adding them
requires a new reviewed contract. The original SQLite SQL/journal/snapshot are
historical evidence and never executed by the new runtime.

Migration identity uses stable UUIDs and immutable checksums, with explicit
dependencies and digest-bound reviews for independent migration pairs. The
existing `__drizzle_migrations` rows keep their original IDs, hashes and timestamps.
Future UUID-native migrations use a separate ledger; existing rows are never
renumbered, rewritten or backfilled. Pending SQL and its ledger records execute
atomically under the migration advisory lock. Runtime grants and final validation
are part of that same explicit transaction.

An application can accept additional migrations only when its reviewed manifest
covers their identities, checksums, dependencies, independence and exact combined
schema/security effects. An older branch obtains this trust through a reviewed
source backport, rebuild and restart. For pre-curation application code, that
backport also needs curation-aware meal-generation and suggestion/acceptance
filters so unfinished saved links cannot become meals. A checksum observed in
the database is not compatibility approval. Unmodified older binaries still
fail closed. See the [design](intent/dependency-aware-migrations/spec.md),
[Drizzle evaluation](intent/dependency-aware-migrations/tooling-assessment.md) and
[local adoption/troubleshooting guide](intent/dependency-aware-migrations/local-adoption.md).

For an already configured native database, run `pnpm run db:check` first. It uses
the runtime credential and a bounded read-only snapshot; it never migrates.
Success means the reviewed application can use that state. Operator failures
distinguish database-ahead, missing dependencies, checksum/identity mismatches,
incompatible schema, connection and permission problems using sanitized fixed
messages. Public application errors remain generic. If required SQL is missing
from the database, separately authorize the exact target/pending migrations and
verify a backup before `db:migrate`; this feature does not authorize that action.

The recorded PostgreSQL17 Neon targets have a narrowly reviewed creator/default-
ACL baseline. Catalog-derived provider indicators require the exact managed
owner/platform SUPERUSER binding, one administrative creator membership and all
nine platform-owned default ACL rows; unknown, partial or altered sets fail
closed. Native databases retain the empty-set policy. This does not waive
runtime role flags, actual table/column grants or schema security, and requires
no grant or migration operation. See the
[hosted permission correction](intent/dependency-aware-migrations/hosted-permission-correction.md).
Do not revoke platform creator grants or change default privileges to repair a
validator failure; inspect the sanitized category and use reviewed source.

Patched PostgreSQL may add its internal `pg_attver` safety marker to row-type
columns. Validation accepts only its documented canonical positive unsigned64
shape; NULL/empty arrays remain valid for older installations. Other column
options (including `n_distinct`) still fail closed. Do not clear or modify
internal safety metadata. See the reviewed
[attribute-options amendment](intent/dependency-aware-migrations/attribute-options-amendment.md).

Typed native `pg` queries and the public Drizzle migration loader preserve strict
checking. The pinned ORM's PostgreSQL entry point independently reproduced 70
strict declaration failures; see
[compatibility evidence](intent/postgresql-persistence/storage-compatibility.md).
Family mutations hold one transaction-level advisory lock before their decision
reads on the same connection. This retains conservative cross-process ordering,
with transaction-local timeouts supported by Neon transaction pooling and bounded
client queries. Global mutation serialization is a deliberate small-app tradeoff.

### Tests and backups

After build, `pnpm run test:family` and `pnpm run test:auth` use real PostgreSQL.
`pnpm run test:migrations` exercises dependency order, independent branches,
rollback, concurrent runs and fail-closed schema/security checks on disposable
databases; it also characterizes the pinned Drizzle migrator's ordering limits.
They load the dedicated `TEST_DATABASE_URL` from the ignored development config,
require loopback and the `mp_test` role, create random `mp_test_<hex>` databases,
and clean up only their own databases after checking ownership. They never reset
the development database. PostgreSQL must be started and local migration applied
before the runtime-role regression. Test servers force empty provider keys and
use test-process-only Google fixtures. Browser commands are
`node --import tsx tests/auth/browser.ts` and
`node --import tsx tests/family/browser.ts` (isolated real Chrome, 320/1440).

Use PostgreSQL `pg_dump` custom format and `pg_restore`, with `PGHOST`, `PGPORT`,
`PGUSER`, `PGDATABASE` and `PGPASSWORD` supplied through a private process
environment or 0600 pgpass file; never put the URL/password in arguments. Use
Homebrew's versioned `bin` directory. Keep backup directories 0700 and files 0600,
and verify restore into a fresh isolated database before relying on a backup.
The real-PostgreSQL regression performs dump/restore and verifies durable invited
access across complete application restart. No backup/deletion scheduler is installed.

The initial rollback SQL is a destructive proof **only for disposable test DBs**;
the suite exercises it and remigrates. It is not a development or production reset.
For operational recovery, preserve PostgreSQL data and verify artifact/schema
compatibility. Backup restoration needs a separately authorized reviewed plan
that preserves writes since the snapshot; possessing a backup grants no restore
authority. Old SQLite code cannot read PostgreSQL invitation grants.
Retain encrypted backups for 30 days under the host's policy. Membership identity
and grants persist for the membership lifetime; record purging/erasure/export need
separately reviewed procedures.

Read-only discovery found no DATABASE_PATH config or `.data` entries in main,
the source family checkout, or this migration checkout at task start. That is a
limited discovery, not a claim that no SQLite data exists elsewhere. Nothing was
deleted or imported. If an existing SQLite DB is identified, preserve it and a
consistent backup; review transfer/identity/grant/count validation before cutover.

### Hosted Neon / Vercel database configuration

Rafael authorized hosted setup on 2026-11-23, with an explicit stop before deployment.
Both independent PostgreSQL17 projects are provisioned in AWS N. Virginia, matching
Vercel iad1, on the Neon Free plan with fixed0.25CU and plan-default auto-suspend:

| Vercel environment | Neon project | Database |
| --- | --- | --- |
| Production | [meal-planner-production](https://console.neon.tech/app/projects/plain-pond-82425009) | meal_planner |
| Preview | [meal-planner-preview](https://console.neon.tech/app/projects/withered-night-50194672) | meal_planner |

Each has distinct endpoints and passwords. The SQL-created mp_migrator owns the
four migration/domain tables and has public-schema USAGE/CREATE, without database
creation, role creation, superuser, replication or RLS-bypass privileges. mp_runtime
has only CONNECT, schema USAGE, migration-ledger SELECT and domain-table DML;
neither role inherits privileged roles. PUBLIC database/schema privileges are revoked.

The reviewed initial migration passed exact catalog/history validation on both.
Vercel meal-planner has a separate sensitive DATABASE_URL per Preview/Production,
using the corresponding mp_runtime pooled endpoint with sslmode=verify-full.
MIGRATION_DATABASE_URL and bootstrap credentials remain only in owner-private,
ignored .data/neon files; no migration-owner credential is stored in Vercel.
Local .env.local continues to target native Mac PostgreSQL.

At the hosted-setup checkpoint there was no deployment/promotion, no local-data
import and no fixture data left in either hosted database. The later first Production
attempt and current pause are recorded above. Preview currently has only its database
variable: before deploying that app, configure its own auth origin/secret and Google
OAuth credentials/callback. Do not silently reuse Production auth/provider secrets.

Resource mapping and sanitized Vercel metadata are in
intent/postgresql-persistence/hosted-resources.json and hosted-vercel-metadata.json.
The explicit scripts/postgres-hosted.ts helper reads only these recorded targets
and mode0600 .data/neon credentials. Its initial-setup verify action makes read-only
remote checks and expects empty domain tables; provision is an operator action requiring fresh scope verification, never a
startup/build hook. It cannot reset/delete a database or rotate existing passwords.

Keep Preview and Production isolated. Future deployments/migrations need their
applicable fresh authorization and backup/recovery review. Free platform history is
six hours; no offsite backup scheduler has been deployed. Before release, review
pool lifecycle integration recommended for Vercel Fluid (attachDatabasePool) and
complete real hosted app verification. No app deployment was used to verify this setup.
See [hosted evidence](org/reviews/postgresql-hosted-verification.md) and the
[deployment runbook](intent/vercel-deployment/deployment-runbook.md).

## Agent workflow

The agent org contract is in `org/org-chart.yaml` and `org/protocol.md`.
Every feature keeps its intent and specifications in `intent/<feature-slug>/`:
`intent.md`, `spec.md`, `plan.md`, and related design notes. The current feature
is in `intent/postgresql-persistence/`; prior family/Vercel artifacts and loop snapshots remain historical evidence. See `intent/README.md` for the convention; review and
verification evidence lives in `org/reviews/`.
Human approval remains required for merges and releases.

Runtime catalog and ordered migration hashes/timestamps are bundled into server
code, including the separate proxy. `pnpm run build` first compares the committed
runtime migration metadata with the public Drizzle loader's current SQL/journal
and refuses stale inputs. Explicit migrations perform that same check before
opening the database. Any reviewed schema change must update the corresponding
runtime metadata together; never skip the verifier or regenerate it at startup.
The deployment regression runs the compiled app without source/migration files
against an isolated PostgreSQL database, so local filesystem availability cannot
hide a missing production dependency.


## Google-free staging verification

The local implementation supports a dedicated verification member on isolated
staging. It does not enable a deployed target by itself. Ordinary and Production
builds generate a disabled policy; Preview requires an explicitly reviewed build
manifest and exact runtime project/deployment/source/profile/origin/database
binding. The entry page is `/verification`, using an ordinary password-style form,
with a five-minute single-use credential and a revocable fifteen-minute session
capped by the thirty-minute run. Google authentication remains separate.

A trusted operator, under separately approved hosted scope, uses a private
`VERIFICATION_OPERATOR_DATABASE_URL` for the recorded Preview Neon target. The
CLI validates the recorded project/origin/database and a recent operator inspection
record, then changes staging data directly over verified TLS; it does not deploy.
The record has `environment: "preview"`, `inspectedAt` in epoch milliseconds and
`target` containing `projectId`, `deploymentId`, `sourceSha`, `profileSha256`,
`origin` and `databaseIdentity` (the nonsecret canonical host/port/database SHA256).
It is an operator attestation of independent exact-deployment inspection, not a
platform signature. The record must be inspected within ten minutes of use.

```sh
node --env-file=/absolute/private/operator.env --import tsx scripts/verification-access.ts issue --record /absolute/private/target.json --output /absolute/private/run.json --scope app
node --env-file=/absolute/private/operator.env --import tsx scripts/verification-access.ts revoke --record /absolute/private/target.json --run RUN_UUID
node --env-file=/absolute/private/operator.env --import tsx scripts/verification-access.ts cleanup --record /absolute/private/target.json --run RUN_UUID
```

The output directory must be canonical and owner-only. Issuance writes a new0600
handoff file, refuses symlinks/overwrite, and prints only sanitized run/member
identifiers. Give a local agent the file path and run ID, never the raw credential
in chat. Delete the handoff after use/expiry. Password masking does not redact
browser-tool arguments or traces: private tool-session handling is a prerequisite.
Remote-agent transfer and scoped Vercel Shareable Link/canonical-origin access
remain separately verified hosted prerequisites. Never give the browser database
credentials, a Vercel account or project-wide protection-bypass credentials.

V1 permits family summary, saved-result menu snapshots and plan read/approve/
suggest; invitations, provisioning, plan finalization/resolution and URL curation
are denied for synthetic members. Local tests use owned random PostgreSQL databases,
isolated Preview-like builds and empty provider keys. Synthetic app evidence stays
separate from real Google OAuth, provider success and release acceptance. See the
[feature specification](intent/agent-deployment-verification/spec.md) and
[local implementation evidence](intent/agent-deployment-verification/implementation.md).

The issuer defaults to an empty household. An operator inspection record with
`allowFixtureSeed: true` plus the explicit `--seed-fixture` flag permits only the
fixed reviewed v1 seed: two clearly labeled synthetic menu snapshots under
`https://example.com/verification-fixture-v1/`, no images/provider work, and one
current-week draft containing the first snapshot. The second snapshot supports
a suggestion check. Setup is atomic with the new run and touches no other family.
This is not arbitrary recipe input or a general recipe-creation endpoint. Cleanup
revokes first and refuses cross-family approvals/suggestions before deleting only
that run's owned rows.
