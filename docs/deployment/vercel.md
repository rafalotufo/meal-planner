# Vercel deployment option

Use your own project, domains, databases and credentials. These instructions
describe application requirements; validate your target and obtain approval for
any resource, migration or release effects before executing them.

## Build and configuration

Use the Next.js preset and project root `.`, Node.js 24.x, the checked-in
[vercel.json](../../vercel.json) and frozen pnpm install policy. Configure the
`ENABLE_EXPERIMENTAL_COREPACK=1` build setting and inspect the effective exact
pnpm 10.33.0 build executable. Vercel controls Node patch updates; do not infer one
from the major pin. Build with `pnpm run build`. No runtime/startup migration is allowed.

Provide separate Preview/Production canonical origins, Google OAuth callbacks,
authentication secrets, restricted database URLs and provider configuration from
[configuration](../configuration.md). Use your own origins, such as
`https://staging.meals.example.com` and `https://meals.example.com`. Keep secrets
server-only and sensitive; migration/bootstrap credentials stay outside Vercel.
A protected or keyless Preview is not proof that OAuth/providers work. Do not copy
Production credentials into Preview or enable paid coverage without budget scope.

Review and explicitly apply the exact source's migrations using the operator role
before compatible activation, preserving existing data/catalog history. A managed
PostgreSQL connection must match the reviewed profile; no arbitrary provider/ACL
compatibility is implied. Keep database pool lifecycle integration and inspect
actual deployed duration/cancellation settings. Recipe search and the scheduler
use 90-second route declarations and 60-second application deadlines.

## Optional features and release checks

The checked-in cron entries and optional synthetic verification depend on
fixed-target runtime checks. Keep these features disabled on a new project unless
a reviewed implementation supports its target configuration.
Merely adding a secret or choosing a domain does not pass fixed project/origin/
system-metadata checks. Never override provider-owned `VERCEL_URL` or weaken Host
validation to bypass a target check.

Select an explicit Git integration/manual-release policy; this repository does not
authorize automatic Production rollout. Validate the exact release source and
configuration on isolated staging, record actual checks and gaps, then follow your
reviewed Production build/approval/promotion/recovery process. Verify actual
anonymous health, auth/provider flows within scope, canonical Host handling,
database compatibility and any enabled scheduled work. Do not claim release success
from a local build, protected helper or synthetic/fixture proof alone.
