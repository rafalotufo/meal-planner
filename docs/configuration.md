# Application configuration

Use [.env.example](../.env.example) as a variable-name/placeholder reference. Real
local values belong in ignored `.env.local`; hosted values belong in the target's
private environment/secret storage. Never put secrets in browser props, public
variables, logs, command arguments, issue reports or source control.
Restart after environment changes; allowlist/code changes also require rebuild.

## Authentication and canonical origin

| Variable | Purpose |
| --- | --- |
| `BETTER_AUTH_URL` | Exact application origin, e.g. `http://localhost:3000` or `https://meals.example.com`. |
| `BETTER_AUTH_SECRET` | Random authentication encryption/signing secret; at least 32 bytes. |
| `GOOGLE_CLIENT_ID` | Your Google OAuth Web application client ID. |
| `GOOGLE_CLIENT_SECRET` | Your matching private Google OAuth client secret. |

Generate a secret locally with `openssl rand -base64 48` and save it privately.
Create a Google OAuth **Web application** client and register exactly
`<BETTER_AUTH_URL>/api/auth/callback/google`, for example
`http://localhost:3000/api/auth/callback/google`. Configure your project's consent
screen/test users as appropriate. Use HTTPS outside localhost/loopback. The origin
must have no path/query/credentials; open that exact host. A reverse proxy must
preserve the canonical Host; forwarded headers are not a substitute for host checks.
Missing/malformed runtime configuration fails closed; protected APIs deny anonymous
access. Pages/routes/actions authenticate on the server before protected effects.

### Eligible accounts and sessions

Maintain the server-only array in `lib/allowed-google-emails.json`, rebuild and
restart/redeploy through review. It is checked-in configuration: review personal
account information before publishing a fork. Never expose it in client code,
props, errors or logs. Empty denies allowlist-only users; valid pending invitees
receive onboarding only, while an accepted invitation creates an independent
durable sign-in grant tied to the verified Google subject. Malformed configuration
fails closed for all admission. Membership alone never grants sign-in eligibility.
Email matching trims/lowercases only; dots, plus suffixes and domain aliases are
not merged. Google must verify the email. Current eligibility is rechecked on
protected reads as well as sign-in. Only a verified callback may update a subject's email.

Sessions use encrypted host-only HttpOnly/SameSite=Lax cookies, Secure on HTTPS.
New Google sessions have fixed 30-day expiry without refresh; existing cookies
retain their signed expiry. The Google account-data cookie is separately one hour.
Logout clears browser auth/invitation context even after admission loss, but cannot
revoke a copied cookie before its expiry, subject to current eligibility checks.
An approved emergency auth-secret rotation invalidates sessions. Identity scopes
only are requested; no offline/refresh-token access is requested.

## Recipe search

| Variable | Default or requirement |
| --- | --- |
| `RECIPE_SEARCH_PROVIDER` | `brave`; retired `openai` selector is unavailable. |
| `BRAVE_SEARCH_API_KEY` | Your Brave Web Search-plan key; Answers is not used. |
| `OPENAI_API_KEY` | Your OpenAI project key for curation and Menu discovery stages. |
| `OPENAI_RECIPE_MODEL` | `gpt-6.2-sol`; strict structured-output curation model. |

Both keys are required for ordinary search and Menu discovery. There is no automatic provider fallback, retry
or repair call. Review provider budgets independently; per-process limits do not
cap total multi-instance spending. Brave receives the bounded discovery query;
OpenAI receives the full query plus bounded public-source evidence with `store:false`.
Runtime does not log/persist queries, evidence, provider errors or secrets.

One Brave request discovers at most 20 hits. Up to24 safe source fetch attempts
include bounded nonrecursive expansion of at most two collections; collection/
snippet text is never recipe evidence. At most12 tool-free curation calls and12
cards use observed title/ingredient/method evidence from their associated page.
These are ordinary text-search bounds; Menu discovery has its own allocation below.
Optional time/photos derive from that same page, never invented/model-fetched URLs.
The1000-character input may use a 600-character/75-word discovery prefix, reducing
recall for long requests. Source validation cannot independently prove every dietary
constraint or publisher fact; consult the original recipe.

All-address DNS validation/pinned HTTPS rejects unsafe addresses, redirects,
credentials and proxies; bodies/encoding/header/time bounds remain strict. Shared
process pools cap sources at 2 active/48 queued and models at 12 active/24 queued.
Each source body is bounded to 1 MiB/3 seconds; curation has an 8-second total deadline,
1200 output tokens, 32768 payload bytes/8192 instruction-schema bytes and a 491520-byte
aggregate input cap. A lease covers complete body processing. Parent abort is
never swallowed; source/model work settles before resources are released.

The request deadline is 60 seconds, route duration 90 seconds; there are 2 active
searches and 20 accepted per rolling minute per process. Platform/reverse-proxy
limits must accommodate these bounds and disconnection/cancellation semantics.
Menu status lookup remains six URLs per request; notebook results use chunks.

A valid complete ingredient list is required to save an unsaved search/discovery
result. The list comes from the same source-associated structured Recipe node,
not the model excerpt. Lists contain 1–100 lines of at most500 code units each,
optional published yield up to160 code units and at most8192 serialized UTF-8
bytes. Whole-list rejection never silently shortens published ingredients. Missing
lists do not hide search cards or invalidate previously saved historical recipes.

### Menu discovery

Discovery uses the same provider keys/model and shared request/source/model pools;
there is no additional provider or persistent taste-profile configuration. A Google
family member selects one to six ready saved recipes. The model receives bounded
projections of their titles, summaries and available ingredient lines; Brave receives
validated inferred culinary directions. Treat those provider requests as disclosure
of selected recipe data when setting your provider/privacy policy. No other-user
ratings or dietary profile is inferred.

The provider makes one planner call, one dish-grouping call for a nonempty observed
pool and at most ten final curation calls: at most twelve model calls total, not
twelve curators plus planning. It observes up to24 source candidates within the
existing24-fetch budget and returns at most ten recommendations. Model calls remain
tool-free, `store:false`, at most1200 output tokens each and within491520 aggregate
input bytes. The planner/grouping/curation stages share a55-second provider deadline
under the60-second request deadline. There are no automatic retries or alternate
publishers after a chosen representative fails. Ordinary search remains unchanged
at up to twelve curators/cards and does not run the discovery grouping stage.

Explanations and selections are transient; results are saved only through explicit
Menu actions. Semantic grouping can reduce duplicate dishes but does not guarantee
diversity or a match for every selected seed. See [discovery architecture](architecture.md#menu-based-discovery).

## Database

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Server-only restricted runtime PostgreSQL connection. |
| `MIGRATION_DATABASE_URL` | Separate schema-owner connection for explicit operator migrations. |
| `TEST_DATABASE_URL` | Dedicated loopback `mp_test` role for owned disposable test databases. |

The native helper writes local URLs; merge authentication settings without
replacing generated URLs. Remote runtime/migration URLs require exactly one
`sslmode=verify-full`; never disable TLS verification or put URLs in arguments.
Hosted runtime should not receive migration/bootstrap credentials. A provider may
use pooled runtime and direct migration endpoints; verify their exact target pair.

PostgreSQL 17 is the development baseline. The runtime checks an exact reviewed
schema/security/migration profile, including column/table privileges, ownership,
functions, triggers, policies and immutable migration history. A generic PostgreSQL
connection alone does not establish compatibility with an arbitrary managed
provider's platform ACLs; review/verify the contract. Unknown additions fail closed.
No runtime ORM/schema builder is used; typed bound `pg` queries and the public
Drizzle migration loader use reviewed SQL and bundled compatibility metadata.
SQLite is not a runtime option.

Builds need no database or live secrets. Build first verifies committed migration
metadata and bundles runtime policy. Runtime needs valid auth/database and provider
configuration for the corresponding feature; builds do not prove service access.
Explicit migrations require the separate owner/runtime pair and target authority.
Never run initial-empty-target provisioning helpers against populated databases.
See [self-hosting](deployment/self-hosting.md) and
[storage architecture](architecture.md#postgresql-and-migrations).

## Optional scheduler and staging verification

`MEAL_PLAN_DRAFT_DAY=Wednesday` and `MEAL_PLAN_SCHEDULER_ENABLED=false` are the
example defaults. The CLI `pnpm run plans:generate` supports a configurable weekday
(unset default Thursday); it writes plans, so authorize the target
before running it. It is not a read-only configuration test.

The HTTP scheduler has **fixed target guards**, with exact project,
Vercel environment, approved service/browser origins and provider-owned
`VERCEL_URL` checks. Arbitrary installations cannot enable it just by setting
`MEAL_PLAN_SCHEDULER_ENABLED=true`. The reviewed enabled contract requires explicit
Wednesday, separate 64-hex `CRON_SECRET`, exact `MEAL_PLAN_SCHEDULER_ORIGIN` and
validated system metadata. Never override `VERCEL_URL`, suffix-match incoming
Hosts, trust forwarded headers or weaken guards to make a new target work.
Default-disabled requests do not grant machine authority to browser cookies.

Synthetic agent verification is also fixed-target, explicitly enabled Preview-only;
ordinary/Production manifests are disabled and runtime Production always denies.
Do not forge Google claims, widen admission or copy short-lived handoffs into Git.
Keep synthetic verification disabled during ordinary setup. Its issuance and
cleanup are privileged effects with explicit target/run scope. See
[verification architecture](architecture.md#synthetic-verification) and
[portability limits](deployment/self-hosting.md#current-portability-limits).

`ENABLE_EXPERIMENTAL_COREPACK=1` is included for Vercel builds;
see the [generic Vercel guide](deployment/vercel.md). It is not an application secret
or a requirement for an already provisioned exact pnpm executable on every host.
