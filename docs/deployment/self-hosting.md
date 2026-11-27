# Self-hosting requirements

This application needs a full Node.js server and PostgreSQL. Static export or
GitHub Pages cannot supply its server authentication, database and API effects.
The included `build`/`start` scripts are the Node server contract; a complete
non-Vercel production installation has **not** been certified by this documentation change.

## Prepare your installation

1. Provision Node.js 24.x and exact pnpm 10.33.0. Install with
   `pnpm install --frozen-lockfile`; do not relax dependency-script policy.
2. Provision PostgreSQL matching the reviewed schema/security contract and separate
   runtime/migration roles. The included macOS helper is a development convenience,
   not a universal production provisioner. Remote connections require verified TLS.
3. Configure your own canonical HTTPS origin, Google OAuth callback/eligible accounts,
   authentication secret and recipe-provider keys. See [configuration](../configuration.md).
   Keep migration/bootstrap credentials outside the runtime environment.
4. Review the exact source's pending migrations/catalog and backup/recovery plan.
   Apply explicit approved migrations with a private operator environment before
   activating an application requiring them. `pnpm run db:migrate` reads the local
   ignored `.env.local` owner/runtime pair; prepare that file securely for the exact
   target rather than passing URLs in arguments. It is not an automatic startup step.
5. Build and run the same reviewed source:

   ```bash
   pnpm run build
   pnpm run start
   ```

Builds require no live database/secrets; runtime configuration is still mandatory.
Use an appropriate process supervisor and reverse proxy/TLS termination. Preserve
the exact canonical Host rather than trusting caller forwarding headers. Verify
authentication, database access, provider behavior and changed UI in your actual
environment; successful build or local fixture checks are not hosted certification.

## Process and data requirements

Allow the 60-second application request deadline/90-second route budget and preserve
abort/disconnect cleanup until started work settles. Size database connections and
provider limits across processes; process-local throttles are not a distributed
budget or rate limiter. Review proxy body/time/streaming limits and shutdown grace
rather than relying on Vercel settings to apply to another host.

Use a persistent external PostgreSQL database, never ephemeral filesystem/SQLite
as a substitute. No runtime schema creation/migration is allowed. Keep distinct
restricted runtime versus operator credentials, separate environments and verified
TLS. Backups belong in owner-private storage with a tested isolated restore path.
No backup scheduler is supplied; do not assume provider history is a backup policy.
Recovery must preserve schema/data and verify compatibility: older artifacts can
reject a newer exact catalog. No DROP, ledger rewrite, automatic restore or unsafe
rollback is implied by a deployment command.

## Current portability limits

The core app already has a Node server entry point, configurable auth origin and
PostgreSQL connection. However, this is a documentation-only first stage:

- `lib/plans/scheduler.ts` validates a fixed installation's project/origins and
  Vercel system metadata. Keep it disabled for other installations; provider cron
  configuration is not a portable scheduler implementation. Review any alternate
  scheduling integration separately; the plan-generation CLI writes real data.
- `lib/verification/target.ts` binds synthetic verification to a specific enabled
  Preview deployment and must stay denied elsewhere. It is not a generic login path.
- Database pool lifecycle and the scheduler's request settlement use Vercel function
  integrations. Their behavior must be checked on another runtime; no compatibility
  or cleanup guarantee is established by removing Vercel from documentation.
- The migration validator accepts only reviewed catalog/security profiles. Another
  PostgreSQL provider or privilege baseline may require a reviewed compatibility
  amendment, never suppressed checking or relaxed target/authentication guards.

No Docker image, new adapter, alternate-host deployment or runtime portability
refactor is included. See the [Vercel option](vercel.md) and
[maintainer handoff](../maintainer-operations.md) for the two-repository boundary.
