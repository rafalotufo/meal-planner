# Documentation/operations split — independent implementation security review

- Reviewer: security-researcher, independent of implementation author
- Date: 2026-11-27
- Application source reviewed: `28702c2` against fixed baseline `9c16d5220fa2b297b3bf970182a89d339880801a`
- Operations baseline: `36e6095db3a2404e32da89017003bcdf7a5188a3`
- Operations verification revision: `9cd55f61d2f5fee92205527bfa871b8751b45acd`
- Verdict: **Approved for documentation-only local merge review**
- Blocking findings: none. No requested nits.

## Threat model and evidence

The relevant trust boundaries are fixed Git blobs into the local operations
checkout, public versus private documentation, and historical evidence versus
current operational authority. Assets are credential confidentiality, original
audit/source integrity, target identity, schema/data preservation and human
release/migration gates. Reviewed abuse cases include copying ignored local
credentials, following a symlink outside the source tree, omitting evidence via
nested ignore rules, silently modifying copied history, and treating a dated
release record or sibling directory as current deployment authorization.

**Preservation integrity:** independently reran
`python3 /private/tmp/meal-planner-verify-preservation.py` after reading its source.
It passed exact source/manifest/committed-snapshot path, Git mode and blob equality
for all **7,110 files /95,653,133 bytes**, and independently reread every filesystem
size/SHA256/Git-object hash. Source tree is
`ac2d3984fa8ca9992ed08377810e594cf616f6c5`; manifest SHA256 is
`d5e560ce668065055842b002ac1f2a8565ed2cc331af8f5198807909f2b17590`.
This covers original root docs, complete original audit/ledger/message/history
bytes, structured artifacts, attachments and embedded source/licenses. Receipt
`intent/documentation-operations-split/preservation-receipt.json:2–8` binds the
actual source/tree/private baseline/hash/path/counts. Private baseline is an
ancestor of the verification revision; their diff changes only
`preservation/verification.md`. Snapshot and manifest remain byte-identical.

**Local access and exclusion:** the independent check passed owner UID, no
symlinks, every directory0700/file0600 (including Git metadata), clean operations
worktree and zero remotes. Independently enumerated manifest paths: zero unsafe,
parent-traversal, `.git`, `.data`, `.vercel`, `.verification`, `node_modules`,
`.next` or real `.env*` entries at any depth; `.env.example` is the allowed
placeholder form. Exact source/committed set equality prevents both missing files
from nested ignores and additional untracked files entering the snapshot. No Git
history was copied; ignored local state is not part of this source-tree export.

**Credential handling:** reran the configured scanner on the operations tree:
zero findings. Independent focused token-prefix scan found zero candidate paths.
Credential-shaped URL scan found26 occurrences in18 source paths, all under
security/negative-test fixtures or preserved security review evidence. Inspected
the remaining five less-obvious cases without outputting credentials: invalid
host-auth test, dummy restricted-role URL pair, synthetic target fixture and
sanitized-error sentinel test (`tests/migrations/security.test.ts:116–119`).
These are explicit fixture inputs, not copied live environment values. Scanning
is pattern-based and subject to inline-suppression/format/binary limits; it is
not a full credential-history audit, as `verification.md:37–50` explicitly states.
No credential value was printed, authenticated, transmitted or tested in this review.

**Authority/target isolation:** public handoff
`docs/maintainer-operations.md:16–18,44–49` requires explicitly supplied operations
context and stops before effects on missing/contradictory/drifted state; sibling
placement and historical approval confer no authority. Private `AGENTS.md:3–16`
requires both clean source/revisions, current target/schema inspection and fresh
owner scope, with distinct merge/configuration/migration/issuance/paid/release
gates. Lines18–38 preserve exact-source/profile staging acceptance, separate
Production build/promotion, proof-class limits, credential isolation, Preview-only
synthetic scope and schema/data-compatible recovery. Private Production wrapper
`runbooks/production.md:9–28` retains expiry/attempt scope, separate candidate,
manual same-candidate promotion, scoped access/revocation, canonical health/cron
attribution and observation. Lines30–37 preserve the interrupted/unproven monitoring
limits instead of claiming retrospective success. The installation map labels
its targets as recorded history and requires fresh inspection, not a live attestation.

**Public residual exposure and runtime:** `docs/maintainer-operations.md:51–64`
and the feature inventory explicitly retain historical org/intent/gate metadata,
functional target bindings and Git history; this is not publication sanitization.
The baseline→implementation diff for `app/`, `lib/`, `scripts/`, `tests/`,
`drizzle/`, `public/`, `vercel.json`, package/lockfile and the functional hosted
resource manifest is empty. No authentication, Host/TLS check, runtime privilege,
migration, dependency or deployment behavior was weakened. Existing personal
allowlist/other historical source privacy review remains separately deferred.

## Actual read-only verification and limits

- Full preservation/hash/mode/path/permissions/remotes/clean-state check: passed.
- Private snapshot/manifest unchanged baseline→verification revision: passed.
- Redacted secret and credential-path checks described above: passed within stated limits.
- Rechecked all19 changed/public and maintained/private Markdown entry files:
  **94 relative file/fragment links, zero failures**.
- `git diff --check 9c16d52 28702c2`: passed.
- Unchanged runtime/functional boundaries: confirmed by empty scoped Git diff.

Did not rerun unrelated application suites, browse application UI, contact hosted
services, inspect secret-store contents or assert Google/provider/cron/deployment
success. Developer's required command output remains in the implementation
verification record for final review. No merge, push, publication, migration,
grant, hosted data issuance or release authority is granted by this approval.
