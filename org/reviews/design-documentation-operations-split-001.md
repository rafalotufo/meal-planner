# Design review — documentation and operations separation

- Role: reviewer (independent of specification and plan author)
- Date: 2026-11-27
- Source: `7d3fe78`
- Artifacts: `intent/documentation-operations-split/spec.md`, `plan.md`
- Verdict: Approved

## Evidence and review passes

**Compliance:** The design implements the accepted bounded first stage. The
public guides and agent handoff are a finite surface (`spec.md:25–85`), while
`spec.md:175–199` explicitly retains historical org/intent/gate evidence and
functional installation bindings. It does not claim publication sanitization,
provider independence or deployment authority. The plan's changed-file manifest
and unchanged-runtime boundary match that scope (`plan.md:10–47`). No unrelated
feature or hosting work is introduced.

**Bugs and feasibility:** The preservation baseline resolves to an existing Git
commit. Independent `git ls-tree -r 9c16d5220fa2b297b3bf970182a89d339880801a`
inspection found 7,110 tracked entries: 7,109 mode100644 and one mode100755,
with no symlinks/submodules or explicitly excluded local-state/env paths.
The proposed operations destination is absent at review time. Complete tracked
snapshot preservation, original relative paths, independent path-set/hash checks
and preservation before public edits (`spec.md:89–123`, `plan.md:61–89`) avoid
fragile evidence-link selection. The executable index-mode provision permits
owner-only archival working files while retaining original Git mode evidence.
The public inventory is an implementation deliverable, so its current absence
is expected rather than a missing design input.

**Security:** Export is restricted to fixed Git blobs, not live worktree copying;
ignored credentials, history bundles, handoffs and unsafe paths are excluded
(`spec.md:99–107`). Redacted content checks, owner-only permissions, no remote,
clean baseline commit and source/hash attribution precede public changes. The
maintained private wrappers require fresh target/source/profile inspection,
explicit current approval, schema/data preservation and separation of real versus
synthetic proof (`spec.md:132–170`). Historical approvals confer no new authority.
Both roots must be explicitly read; sibling placement is not implicit context.

No blocking findings or requested changes. The snapshot deliberately retains
existing historical inconsistencies and public history remains discoverable;
these limits are accepted and must remain visible in the implementation result.

## Implementation attention

The exporter must preserve the complete enumerated path set even where nested
`.gitignore` files would ordinarily exclude a tracked file during staging; verify
the private committed snapshot against the manifest after staging/commit, not
only its filesystem copy. This follows the existing set-equality requirement
and adds no scope. Run the stated secret checks without printing values; a
scanner pass is not a guarantee that history or every credential format is clean.
