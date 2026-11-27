# Documentation separation inventory

This is a bounded first-stage reorganization, not complete removal of installation
metadata or a certification to publish the existing Git history.

## Preservation checkpoint

Before public entry-point edits, a separate owner-only local operations Git repo
committed the complete tracked tree at application source
`9c16d5220fa2b297b3bf970182a89d339880801a`. Its immutable snapshot retains original
relative paths, bytes, Git modes/blob IDs, attachments, embedded source/licenses,
structured metadata, original gate ledger/messages/history and existing historical
inconsistencies. The [receipt](preservation-receipt.json) records the actual private
baseline commit, source tree, manifest SHA256,7,110 paths and95,653,133 bytes.

Mapping for every preserved file: `<original-relative-path>` →
`snapshots/9c16d5220fa2b297b3bf970182a89d339880801a/<original-relative-path>`.
The private manifest enumerates every entry; full copied source is intentional
for evidence/source/license link closure, not a new executable deployment checkout.
No `.git` history, ignored/untracked files, `.env.local`, `.data`, `.vercel`,
`.verification`, dependencies/build caches, credentials or session handoffs were
copied. Snapshot pattern-based secret checks are not a comprehensive history audit.

## Reorganized current surfaces

| Source entry point | Current destination |
| --- | --- |
| README application introduction/usage | [README](../../README.md), [features](../../docs/features.md) |
| README development/PostgreSQL/testing/worktrees | [development](../../docs/development.md) |
| README authentication/providers/storage settings | [configuration](../../docs/configuration.md) |
| README deployment requirements | [self-hosting](../../docs/deployment/self-hosting.md), [Vercel option](../../docs/deployment/vercel.md) |
| README installation targets/status/approvals | Private maintained installation map/runbooks; original prose preserved in snapshot |
| AGENTS dated installation-authority narrative | Private runbook entry sequence; public [handoff](../../docs/maintainer-operations.md) retains general safeguards |
| CLAUDE duplicated stale SQLite/session guidance | Concise pointer to shared [AGENTS](../../AGENTS.md) and private operations boundary |
| `.env.example` comments | Links to focused guides; all variable assignments unchanged |

Private maintained surfaces are `README.md`, `AGENTS.md`, `installation.md`,
`runbooks/staging.md`, `production.md`, `migrations.md`, `recovery.md` and
`releases/README.md`. They separate current procedure from dated evidence and
require fresh target/source/profile inspection and current approval before effects.
The local repo has no remote; this stage creates no GitHub-private repository or
remote backup and grants no publication/deployment authority.

## Retained application records and functional dependencies

- All pre-existing `intent/` and `org/` files remain unchanged. This includes shared
  feature specifications, old/currently referenced deployment runbooks, release
  receipts, structured evidence, screenshots, messages, memory history and embedded
  `org/archive/`, `org/archives/`, `org/merge/` snapshots. They still expose dated
  domains, project/deployment/resource IDs and completed approvals. The private
  maintained runbooks are the installation entry point; old app runbooks are evidence.
- Specific retained trees include `intent/vercel-deployment/`,
  `intent/vercel-candidate-validation/`, `intent/staging-first-release/`,
  `intent/postgresql-persistence/`, `intent/agent-deployment-verification/`,
  `intent/weekly-plan-scheduler/`, `intent/dependency-aware-migrations/`,
  `intent/saved-recipe-menu/` and `intent/t-rex-refinements/`.
- `gates/ledger.jsonl` stays byte-for-byte unchanged. The previous workflow loop
  was archived separately before selecting this feature. This feature adds its
  own artifacts and normal append-only messages/memory/current workflow state.
- `intent/postgresql-persistence/hosted-resources.json` and other functional
  manifests remain unchanged. `scripts/postgres-hosted.ts`,
  `scripts/verification-access.ts` and verification tests read/import/copy that
  manifest; removing/redacting it requires a reviewed functional change.
- Runtime files such as `lib/plans/scheduler.ts`, `lib/verification/target.ts`,
  database lifecycle integration, checked-in deployment config and operator scripts
  retain fixed installation/provider bindings. Server-only allowlist configuration
  remains tracked. Application source/manifest/privacy review is separate work.

## Deferred work

Broader tracked-record extraction/redaction, all-history privacy/credential audit
and any history rewrite/publication decision need a separate reviewed scope.
Moving current prose does not erase previous commits. Runtime portability,
arbitrary target configuration, alternate scheduler/auth setup, other-host deployment
certification and Docker/adapter infrastructure also remain outside this change.
No merge, push, remote creation, hosted access, migration/grant, release or data
change is performed here. [Verification](verification.md) records actual results.
