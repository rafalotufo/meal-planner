# Public documentation and private installation operations — specification V1

- Author: architect
- Date: 2026-11-27
- Status: Approved
- Independent review: `org/reviews/design-documentation-operations-split-001.md`, source `7d3fe78`
- Input: accepted sibling `intent.md`, PM source `8d8a2df`
- Approval gate: peer approval of this specification and sibling plan before implementation

## Outcome and boundaries

Provide public application documentation for a new installer and a separate local
operations checkout for the owner's Vercel/Neon installation. This is a bounded
first-stage split: current public entry points lose installation narratives;
existing feature/audit trees remain intact and remain potentially public. No
history cleanup, publication readiness, runtime portability or live installation
verification is claimed. No application behavior or hosted resource is changed.

The operations destination is an owner-only local Git repository, provisionally
`/Users/rafael/projects/meal-planner-operations` pending any owner path preference.
It has no remote and is not described as GitHub-private. If the destination
exists, stop creation and inspect it; do not overwrite, reinitialize, merge an
unrelated repository or delete anything. Filesystem approval may be needed for
writes outside this worktree; request only the scoped operation when required.

## Public documentation architecture

Rewrite `README.md` as a short application overview, requirements, local quick
start, navigation and license. It must say Google OAuth and external recipe
providers are needed for their respective features. The quick start links to
complete local setup rather than suggesting that placeholder credentials work.
Keep the real package-manager pin and explicit migration behavior. Do not report
our installation's aliases, project IDs, database endpoints, provisioning dates,
release status, deployment IDs or historical approvals.

Add these focused guides, with relative links and placeholder origins:

- `docs/development.md`: Node24/pnpm10.33.0 installation, native macOS PostgreSQL17
  setup/start/stop/status, environment preparation before setup, separate owner/
  runtime/test roles, local worktrees, verification commands and fixture limits.
  Explain that native helper setup is macOS-specific; other hosts need a reviewed
  PostgreSQL setup rather than an invented Linux helper or automatic infrastructure.
- `docs/configuration.md`: canonical origin, Google callback, Better Auth secret,
  server-only Google allowlist/invitation admission, Brave/OpenAI configuration,
  bounded search behavior, server-only database URLs and verified remote TLS,
  separate migration/test credentials and build-time versus runtime requirements.
  Describe scheduler/verification settings as currently installation-bound and
  disabled by default; do not offer a generic command that circumvents their guards.
- `docs/features.md`: preserve useful end-user notebook/game/menu/family behavior
  from the old README and describe current plan/curation/classification behavior
  from the current code/specs. Correct old claims such as recipes not implemented;
  do not expand scope or claim unsupported provider/browser behavior.
- `docs/deployment/self-hosting.md`: actual Node server build/start contract,
  PostgreSQL provisioning/migration prerequisites, canonical HTTPS/OAuth origin,
  timeouts/cancellation, process lifecycle, secrets, backups and schema-compatible
  recovery. A generic start recipe is documented, but no full non-Vercel production
  certification is claimed. Static-only hosting cannot support this application's
  server authentication/database/API requirements. No Docker implementation added.
- `docs/deployment/vercel.md`: reusable Vercel setup with placeholders, pinned
  Node/package manager, isolated environment variables, explicit migrations,
  platform durations and project-independent deployment caveats. Keep existing
  `vercel.json`; it is code/configuration, not an installation narrative. The
  fixed-target scheduler and synthetic Preview verification cannot be enabled by
  an arbitrary new installation through documentation alone.
- `docs/maintainer-operations.md`: two-repository workflow and deployment handoff,
  generic example sibling checkouts, exact application/operations revision binding,
  approval/evidence sequence, lack-of-context stop rule and current split limits.
  Link to this feature's inventory for retained historical material.

Move the old README's detailed development/configuration/features material into
these guides with factual updates; preserve all original bytes privately first.
This is editorial reorganization, not deletion of useful setup requirements.

Public `AGENTS.md` retains commands, authentication/family/menu/search/storage
invariants, strict/test-language rules, immutable migration compatibility,
workflow conventions and the complete generated Next.js agent-rules block.
Remove the dated installation-authority narrative from the current public
instruction surface. Retain general rules forbidding reuse of old authority,
unsafe rollback, data destruction, unmanaged credentials or deployment without
operations context. Keep scheduler/verification trust boundaries in generic
terms: their current fixed targets do not become configurable in this stage.
Replace `CLAUDE.md` with a concise pointer to `AGENTS.md` and the same deployment
handoff; its stale SQLite/session/release guidance must not remain an alternative
source of instructions. `.env.example` may change comments only to point at the
new configuration guide; existing names, values and default flags stay byte-for-
byte identical at the assignment level.

## Preservation before editing

Use fixed pre-split application source
`9c16d5220fa2b297b3bf970182a89d339880801a` as the preservation baseline. Export
**every tracked file in that commit**, including root docs, complete `intent/`,
`org/`, `gates/`, structured artifacts, screenshots, embedded source trees and
licenses, to `snapshots/<full-source-SHA>/<original-relative-path>` inside the
operations repository. This deliberately copies a full tracked source tree
(about95.7MB), not only prose: it preserves relative evidence/source/license
relationships without a fragile recursive link-selection heuristic. The source
commit remains the historical attribution, not the operations repository's HEAD.

Export Git blobs via `git ls-tree`/`git cat-file` or `git archive` from that
exact commit, never recursive copying of the working directory. Do not copy
`.git`, commit history bundles, ignored/untracked files, environment credentials,
`.data`, `.vercel`, `.verification`, dependencies/build output or browser/session
handoffs. Verify the tracked-path inventory rejects credential/local-state paths
at any depth, except `.env.example` placeholder examples. Reject symlink/submodule
entries or unsafe/absolute/parent-traversal names rather than following them.
Stop and resolve unexpected file modes or sensitive content before committing.
Do not print matching secret values in inspection output.

Write private `preservation/manifest.json` containing the fixed source SHA,
source Git tree ID, explicit selection/exclusion policy, file count/total bytes
and one entry per exported path: original path, snapshot destination, Git blob
ID/mode, byte length and SHA256. Verify set equality against the fixed source
Git tree and independently read/hash every destination after writing. Validate
no unexpected destination files. Snapshot files are immutable after the baseline
commit. Preserve the original gate ledger and org message/history bytes, including
existing inconsistencies, without rehashing/reformatting them.

Before public edits, commit the snapshot, manifest and private operations entry
files locally. Confirm `git remote -v` is empty, worktree permissions are owner-only
(directories0700/files0600; Git executable modes preserved in index if necessary),
and the repository has a clean index. Record that actual private commit ID. Only
then replace public entry points. A later private verification commit may append
results, but must not alter the immutable snapshot.

## Private operations entry points

Create root `README.md`, `AGENTS.md`, `installation.md`, `.gitignore`, and
`runbooks/staging.md`, `production.md`, `migrations.md`, `recovery.md`, plus
`releases/README.md`. These are maintained instructions, while the snapshot is
historical evidence and must never be executed as a working application checkout.

- `installation.md` maps the recorded Vercel/Neon targets to their preserved
  resource metadata and records provenance, observation dates and known stale/
  conflicting history. It distinguishes deployed source from newer application
  HEAD and requires fresh inspection before effects; no live checks occur here.
- The staging wrapper points to preserved `intent/vercel-candidate-validation/
  staging-runbook.md` and `intent/staging-first-release/spec.md`; preserve exact
  source/profile acceptance, real versus synthetic proof classes and named gaps.
- The Production wrapper points to the preserved deployment runbook and later
  scheduler/verification/dependency-aware release evidence. It requires a separate
  Production build, manual approval/promotion and actual health/observation proof.
  Historical successful releases or partial observations are not standing authority.
- The migration wrapper preserves target-specific schema/catalog compatibility,
  restricted runtime versus operator credentials, backup requirements, additive
  native identities and separately authorized migration/grant scope. Never use
  initial-empty-target provisioning helpers to upgrade populated databases.
- Recovery preserves schema/data and requires a reviewed compatible correction
  or scoped pause. No DROP, ledger rewrite, backup restore or incompatible old
  artifact is authorized; possession of a backup does not authorize restoration.
- `AGENTS.md` requires reading current application `AGENTS.md`, operations rules,
  installation map and relevant runbooks before effects; verifies both clean Git
  revisions and explicitly approved targets/scope. Missing or contradictory
  context stops effects. Credentials remain in private environment/secret storage,
  never these repositories, command arguments, traces or chat. Keep Hobby/paid-
  provider boundaries and exact-scoped synthetic data/cleanup rules intact.
- Release records bind full application SHA and pre-release operations revision,
  deployment/configuration profile, actual checks/gaps, approval scope/expiry,
  migration state and compatible recovery. Results are a later operations commit,
  avoiding a self-referential requirement that a commit contain its own hash.

Use source-relative Markdown links into the snapshot for those entry points.
Private `.gitignore` excludes real env files, credential files, local handoffs,
outputs/caches and `.data`/`.vercel`/`.verification`, with placeholder examples
allowed only when explicitly inspected. No automatic deployment or credential
synchronization is introduced.

## Agent handoff and residual public evidence

Public maintainer instructions require an explicitly supplied operations checkout
and revision. The generic example path is not proof of access or authorization.
Agents must explicitly read both roots; sibling placement alone does not load
instructions. Development can proceed without private context, but installation
changes, hosted verification/data issuance, migrations and releases cannot.

Create sibling feature `inventory.md` and `preservation-receipt.json` documenting
which source files were replaced (`README.md`, `AGENTS.md`, `CLAUDE.md`, comment
references in `.env.example`), exact snapshot mapping and private baseline commit/
manifest digest/counts. Do not put specific account/endpoint/credential values in
the public receipt. The private repo's actual path may be reported to the owner,
but public guides use a generic checkout example.

No historical operational file is deleted or replaced in this stage. Explicitly
retain and inventory complete `intent/`, `org/`, `gates/` and their embedded archive/
merge snapshots, `hosted-resources.json`/other functional manifests and fixed-target
runtime/operator tooling. Their IDs/domains/old approvals and all Git history
remain discoverable; the split is organization and preservation, not sanitization.
Existing legacy runbooks are historical records; the public maintainer guide and
agent instructions identify the private maintained runbooks as the release entry.
An all-repo link check or a promise to remove every public ID is outside this
bounded change and must not be claimed.

## Verification and acceptance

Verification records actual commands and their outcomes; no placeholder passes.
Check all exported hashes, blob/tree/path set, exclusions and owner-only permissions;
check private Git status/remotes and staged secret scan. Scan copied text with
existing configured rules plus focused redacted checks for credential-bearing
URLs and known provider tokens; document fixture/suppression limitations rather
than claiming a secret-proof audit. Required screenshot attachments are preserved
byte-for-byte; no new application UI is changed or browser QA invented.

Check relative file links and fragment anchors in changed/new public guides and
private entry files, using GitHub-compatible heading slugs and fenced-code
exclusion. Document the limited checked surface, not a global historical-link
repair claim. Check no installation IDs/origins/resource mappings remain in the
new public entry-point guides. `.env.example` assignment values must equal the
baseline and remain placeholders for credentials.

Compare the application diff against the allowed changed-file manifest, proving
`app/`, `lib/`, `scripts/`, `tests/`, `drizzle/`, `vercel.json`, package/lockfile and
functional hosted manifests unchanged. Run `git diff --check`, staged secret scan,
`pnpm run lint`, `pnpm run typecheck`, `pnpm run build`, Python workflow regressions,
org loop/message/memory checks and plan-sync as applicable. Functional DB/browser
regressions need not be repeated for a documentation-only diff with unchanged
runtime/test/deployment files; record the reason, not a test pass.

Independent design/plan, security and final reviews must approve before the human
merge gate. No repository merge, push, remote creation, hosted operation or release
is included. If the private repository cannot be safely preserved/committed, do
not remove public installation prose and report the concrete blocked portion.
