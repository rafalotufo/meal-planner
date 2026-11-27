# Public documentation and private operations — implementation plan

- Author: architect (design-and-plan org turn)
- Date: 2026-11-27
- Status: Approved
- Independent review: `org/reviews/design-documentation-operations-split-001.md`, source `7d3fe78`
- Input: accepted sibling `intent.md` and `spec.md`
- Implementation gate: independent spec/plan approval before public edits or private export

## Files that change

Application repository, finite implementation surface:

- `README.md`
- `AGENTS.md`
- `CLAUDE.md`
- `.env.example`
- `docs/development.md`
- `docs/configuration.md`
- `docs/features.md`
- `docs/deployment/self-hosting.md`
- `docs/deployment/vercel.md`
- `docs/maintainer-operations.md`
- `intent/documentation-operations-split/inventory.md`
- `intent/documentation-operations-split/preservation-receipt.json`
- `intent/documentation-operations-split/verification.md`

`.env.example` changes comments only; assignment names/values remain unchanged.
The original approved manifest carried that qualifier on its bullet; it is now
separate prose so the existing plan-sync parser recognizes the literal path.
This is a formatting correction with no scope change.

Process artifacts: this feature's intent/spec/plan and independent reviews;
`org/status.yaml`, new `org/messages/*.md`, append-only `org/memory/events.jsonl`,
its digest, current `org/loop/{config,state,history}` and `workflow-graph.yaml`.
Preserve the already archived previous loop. No unrelated historical artifacts
are edited. The orchestrator owns loop/graph commits and role handoffs.

New local operations repository, destination provisionally
`/Users/rafael/projects/meal-planner-operations` (honor owner preference if supplied):

- `.gitignore`, `README.md`, `AGENTS.md`, `installation.md`
- `runbooks/staging.md`, `production.md`, `migrations.md`, `recovery.md`
- `releases/README.md`
- `preservation/manifest.json`, `preservation/verification.md`
- `snapshots/9c16d5220fa2b297b3bf970182a89d339880801a/**` (the exact complete tracked
  tree at that application commit, original paths/bytes/licenses retained)

No runtime/test/operator implementation, dependency, lockfile, migration, grants,
functional hosted resource manifest or Vercel deployment configuration changes.
No new reusable tooling is required; use inspectable one-off stdlib/Git commands
and record the exact procedure and outputs in verification artifacts. If reusable
logic becomes necessary, amend this plan and obtain review before adding it.

## Ordered work

### 1. Confirm clean source and preservation preconditions

After independent review, resolve and record baseline full source SHA and tree ID.
Inspect the proposed destination without reading/exposing credentials. Require an
absent path for creation; otherwise stop and resolve the existing repo identity.
Use an owner-only umask, request only required filesystem escalation, create a local
Git repo with no remote, and confirm actual filesystem ownership/permissions.
Do not create GitHub resources or copy `.git` history. Preserve the app's feature
branch and leave main untouched.

### 2. Export and independently verify the complete fixed tracked tree

Enumerate all Git entries at fixed source `9c16d5220fa2b297b3bf970182a89d339880801a`.
Reject unsafe paths/symlinks/submodules and real local-state credential paths at
any depth; allow inspected `.env.example`. Export only enumerated blobs, maintaining
original relative paths under the immutable snapshot. Include all tracked binary
attachments, original audit chains and licenses. Never recurse the live worktree.

Write manifest entries with source/path/blob/mode/bytes/SHA256, fixed tree identity,
counts and policy. Re-enumerate Git independently and reread every destination;
verify path-set equality, all bytes/hashes and absence of unexpected files. Check
original `gates/ledger.jsonl`, messages/history and root docs explicitly. Use
existing scanner and redacted credential URL/provider checks; resolve matches as
fixtures/placeholders or block the commit without printing values. Record limits.

### 3. Create private maintained operations instructions and baseline commit

Write the private entry files defined by the spec. Read the preserved runbooks,
resource mappings and later release records to retain all target, approval,
source/profile, paid-budget, synthetic identity, migration/data-preservation and
recovery boundaries. Label historical status and coverage gaps accurately; no
network inspection is performed. Add release-record convention with application
and pre-release operations commit binding. Do not copy credentials or session
handoffs. Link-check these new entry files and confirm owner-only permissions.

Stage only the defined new operations files, run staged secret/whitespace checks,
commit locally, verify no remote and clean status, record the actual baseline
operations commit plus manifest SHA256. If any preservation step fails, stop
before public edits; no deletion/removal is allowed before this checkpoint.

### 4. Reorganize public docs and agent handoff

Rewrite README into concise navigation and complete quick-start prerequisites.
Extract detailed useful setup/config/features into focused guides, removing only
installation narrative from public entry points. Keep actual source limits:
macOS-specific local helper; fixed-target scheduler/synthetic verification;
Vercel lifecycle integrations; no static-only hosting/full non-Vercel production
certification. Include a generic Vercel option without real resource IDs/domains.

Edit AGENTS to retain application invariants, commands, test language, reviewed
storage/deadline/security constraints and generated Next.js block. Replace dated
installation authority with explicit private-context handoff and the generic
approval/data-preservation rules. Replace stale CLAUDE instructions with a pointer
to AGENTS and the operations boundary. Change only `.env.example` comments to link
the new config guide; preserve all assignments. Do not modify historical runbooks.

Write public inventory/receipt with baseline source, private snapshot mapping,
actual private baseline commit, manifest digest/counts and excluded/retained/deferred
categories. State that current org/intent trees and Git history retain installation
metadata and that this work does not certify publication sanitization or portability.

### 5. Verify the two-repository result

- Rerun independent snapshot path/hash/mode validation and exclusion checks;
  preserve operation commit/remotes/permission evidence without credentials.
- Check relative files and anchors on the changed public/private entry surfaces,
  not every historical embedded snapshot. Check generic public guides for real
  installation IDs/domains. Compare `.env.example` assignments with baseline.
- Verify app allowed-file diff and unchanged runtime/tests/scripts/migrations/
  functional manifests/package/lockfile/Vercel config. Capture actual outputs.
- Run lint, typecheck, build and Python workflow regressions; run diff/secret and
  org message/loop/memory checks. The orchestrator digests memory after state
  mutations. Plan-sync uses this feature's approved plan and records any applicable
  existing ledger requirement rather than forging human approvals.
- No application UI changes: preserve old screenshots in snapshot; do not claim
  fresh mobile/desktop UI QA or paid/provider/hosted success.
- Record `verification.md` in app and `preservation/verification.md` privately;
  append private verification results in a later commit without changing snapshot.

### 6. Independent security and final review, then human merge gate

Security researcher checks no credential/ignored-state copying, scoped local repo
creation, original audit bytes, immutable snapshot verification, preserved release/
migration/target rules and honest residual public exposure. Reviewer independently
checks spec/plan compliance, critical setup information, links/anchors, unchanged
runtime and actual command output. Address blocking findings within the org bound.

Orchestrator records turns, messages, memory and evidence and marks implementation
ready for owner review. No merge, push, publication, hosted config/migration, staging
or Production release occurs. Report both repository paths/commit IDs and remaining
history/portability limits to the owner.

## Risks and recovery

- Snapshot size (~95.7MB) is intentional evidence/source closure; do not trim binary
  evidence or licenses to make the change smaller. Stop on unexpected content.
- Partial private export cannot justify public prose removal. Resolve preservation
  first. Never overwrite/delete an unrelated operations directory.
- Public historical target references remain by design, including manifests consumed
  by scripts/tests. Broad scrubbing needs a separate runtime/history-aware intent.
- Stale legacy prose can still appear in historical snapshots; active guides must
  distinguish maintained operations entry points and fresh approval from evidence.
- Revert only the documentation feature if necessary; immutable private evidence
  can remain preserved. No database or deployed artifact recovery is performed.
