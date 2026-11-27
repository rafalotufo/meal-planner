# Local development and verification

Use Node.js 24.x and exact pnpm 10.33.0, pinned in `package.json` (tested with
Node 24.15.0/pnpm 10.33.0). If pnpm is missing:

```bash
npm install --global pnpm@10.33.0
pnpm --version
pnpm install --frozen-lockfile
```

Commit pnpm's generated lockfile with dependency changes. Dependency build scripts
are explicitly reviewed in `pnpm-workspace.yaml`; do not enable all scripts or
weaken strict checks. SQLite peers are not used by the PostgreSQL runtime.

## Native macOS PostgreSQL

The provided helper uses Homebrew PostgreSQL 17 and a dedicated on-demand private
cluster. It does not use Docker, Homebrew's default cluster or `brew services`.
It is not a Linux/Windows database installer. Other hosts need a separately
reviewed PostgreSQL setup matching the runtime schema/security contract.

```bash
HOMEBREW_NO_AUTO_UPDATE=1 HOMEBREW_NO_INSTALL_CLEANUP=1 brew install postgresql@17
cp .env.example .env.local
```

Before continuing, configure your own authentication/provider settings in
`.env.local` following [configuration](configuration.md). Keep credentials private.
Copy the example **before** database setup, or merge settings afterward without
overwriting generated database URLs.

```bash
pnpm run db:setup
pnpm run db:migrate
pnpm run dev
```

Setup creates/reuses the owned cluster at
`~/Library/Application Support/MealPlanner/postgresql-17/data`, starts loopback
`127.0.0.1:5432`, and creates `meal_planner_dev`. SCRAM credentials use separate
`mp_bootstrap` (setup), `mp_migrator` (schema owner), `mp_runtime` (restricted DML)
and `mp_test` (owned disposable database creation) roles. Runtime cannot migrate;
tests cannot connect to development data. Directories are 0700, credentials 0600.
Private cluster credentials, `.data/postgres/development.env` and `.env.local`
are excluded from Git. Never paste credential-bearing URLs into arguments/logs/chat.

```bash
pnpm run db:status
pnpm run db:stop
pnpm run db:start
pnpm run db:check
```

Stop preserves data; start is on-demand after restart. `db:check` is a bounded
read-only compatibility/permission diagnosis, never migration. If port 5432 is
occupied, resolve that conflict explicitly; do not kill an unrelated service.
The helper refuses symlink/ownership ambiguity and never resets another cluster.
Another checkout reuses this private cluster and writes its own ignored config.

Migrations are explicit, reviewed operator effects. Builds/requests/imports never
create schema. Keep reviewed SQL, immutable migration identities/checksums and
runtime compatibility metadata together. Missing, unexpected or incompatible
catalog/history fails closed. See [configuration](configuration.md#database) and
[dependency-aware migration design](../intent/dependency-aware-migrations/spec.md).
Never suppress validation, alter historical migrations or repair grants blindly.

## Worktrees

The tracked `.worktreeinclude` copies an existing ignored root `.env.local` into
future Codex-managed worktrees. Existing worktrees are not backfilled. Treat those
copies as private credentials; their presence does not grant deployment authority.
The native helper checks cluster ownership and reuses local development storage;
never point fixture tests at development/hosted databases.

## Verification

```bash
pnpm run lint
pnpm run typecheck
pnpm run build
python3 -m unittest discover -s tests
pnpm test
pnpm run test:auth
pnpm run test:family
pnpm run test:menu
pnpm run test:plans
pnpm run test:migrations
node --import tsx --test tests/deployment/*.test.ts
python3 scripts/scan_secrets.py --staged
```

Run build before compiled-server regressions. PostgreSQL tests use the dedicated
loopback `TEST_DATABASE_URL`, random owned `mp_test_<hex>` databases and cleanup
only their own data. Test servers force empty paid keys and use test-process-only
Google/recipe/image fixtures. No production bypass or fake-user mode exists.
These tests do not prove live Google consent, paid providers or hosted deployment.

Optional real Chrome fixture QA after build:

```bash
node --import tsx tests/auth/browser.ts
node --import tsx tests/family/browser.ts
node --import tsx tests/menu/browser.ts
node --import tsx tests/plans/browser.ts
```

They own isolated profiles/servers/databases. Verify changed visible UI at mobile
and desktop widths, keyboard/focus, loading/error states and overflow; report
actual evidence. Existing screenshots are historical, not new test results.

After stopping an owned fixture dev server, duplicate generated LayoutProps may
remain in `.next/dev/types` and `.next/types`. Move only inactive generated dev
`types` to a private temporary backup, then regenerate production types/build.
Do not exclude app/tests or relax compiler checks to resolve generated cache state.

Preview the compiled application with `pnpm run start` at the configured origin.
The preview needs valid runtime configuration; a successful secret-free build is
not a working login/database/provider check. Follow [maintainer operations](maintainer-operations.md)
for installation effects; local development does not imply hosted authority.
