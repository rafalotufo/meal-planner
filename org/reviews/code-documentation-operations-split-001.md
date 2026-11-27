# Final review — documentation and private operations separation

- Role: reviewer, independent of implementation author
- Date: 2026-11-27
- Application implementation: `28702c2`, security review `acb9f69`
- Comparison baseline: `9c16d5220fa2b297b3bf970182a89d339880801a`
- Operations baseline: `36e6095db3a2404e32da89017003bcdf7a5188a3`
- Operations results: `9cd55f61d2f5fee92205527bfa871b8751b45acd`
- Verdict: **Approved for human local merge review**
- Findings: none requiring changes; no nits requested.

## Bugs and correctness

Read all changed public entry-point guides and the private agent/Production
handoff against the approved spec/plan. README links the concise setup to detailed
configuration/development rather than treating placeholder credentials as usable.
`docs/development.md:18–68` retains native macOS PostgreSQL, separate roles,
explicit migration, private cluster, ownership and compatibility constraints.
`docs/configuration.md:9–46,86–141` retains exact OAuth origin/callback,
allowlist/invitation/current-admission semantics, fixed session expiry and copied
cookie limits, restricted runtime/operator separation, verified TLS and disabled
installation-bound scheduler/verification. Recipe provider and evidence/abort/
pool/deadline limits remain documented at `docs/configuration.md:48–84`.

Feature descriptions match the existing notebook/menu/family and classified-plan
behavior without introducing an alternate runtime contract. The self-hosting and
Vercel guides explicitly distinguish a Node build/start path from certified
non-Vercel behavior, and keep fixed-target features disabled for other installations.
No Docker, scheduler portability, static-host support or live service success is
invented. Historical evidence and functional manifests remain explicitly retained.

Independent targeted checks passed: all11 `.env.example` assignment lines equal
the baseline; the entire generated Next.js rules block is byte-identical; scoped
Git diff is empty for app/lib/scripts/tests/drizzle/public, package/lockfile,
`vercel.json`, the functional hosted resource manifest and original gate ledger.
`git diff --check 9c16d52 HEAD` passed. No executable logic changed, so mutation
experiments, application runtime regressions or fresh UI screenshots are not
applicable to this documentation-only diff.

## Security and architecture

The two-repository handoff is explicit rather than dependent on sibling-directory
autoloading (`docs/maintainer-operations.md:16–49`). Both revisions, actual targets,
source/profile staging evidence, fresh separate authorities and the no-context
stop rule remain required. The private `AGENTS.md` and `runbooks/production.md`
retain isolated credentials/environments, Hobby/paid-provider bounds, separate
Production candidate/manual promotion, restricted synthetic proof, expiry/attempt
scope, schema/data-compatible recovery and honest interrupted-observation limits.
Private immutable source is historical evidence, never the deployment checkout.

Read the independent security report and durable preservation procedure. The
security review independently verified all7,110 source/manifest/committed paths,
Git modes/blobs and filesystem hashes, owner-only permissions, no remote and clean
state, with94 current-entry links passing. The procedure is read-only Git/path/
hash inspection, without network/database/credential effects. Snapshot metadata
and receipts bind exact source and private baseline; later results modify only
the maintained verification record. Pattern-scan limitations and fixture URL
classification are explicitly recorded, not represented as a full history audit.

The full source snapshot is a bounded preservation decision from the approved
plan and retains evidence attachments/licenses and relative-path closure. No
runtime abstraction, dependency or performance behavior changed. Current guides
are separated by task and private wrappers retain one authoritative operational
entry sequence. `inventory.md` and the handoff explicitly disclose remaining
historical IDs, tracked configuration and Git history; no publication-sanitization
claim is made.

## Verification evidence and gate

Reviewed `intent/documentation-operations-split/verification.md:68–101` and the
private preservation result: actual lint/typecheck/build exits0, frozen locked
install, Python workflow7tests passed, exact preservation checks, zero staged
secret findings,94 relative links and plan-sync/org checks are recorded. Initial
missing-dependency/DNS/formatting/plan-manifest failures are retained with their
resolution, without changing dependencies or weakening checks. The immutable
snapshot's historical whitespace was correctly not reformatted into a fake pass.

This final review does not rerun already completed broad checks; the targeted
boundary checks above are new reviewer verification and the full preservation/
security checks remain separately attributed. The orchestrator must record final
turn6 and recheck changing message/memory/loop state after this verdict.

Approval is for the human merge decision only. No merge, push, publication,
hosted access/configuration, migration/grant, synthetic issuance, deployment or
release authority is granted. Runtime portability and broader history/privacy
cleanup remain separate work as specified.
