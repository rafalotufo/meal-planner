# Application-only documentation — scope and design review

- Date: 2026-11-27
- Roles: product-manager and independent design reviewer
- Artifacts: sibling `intent.md`, `spec.md`, `plan.md`
- PM verdict: Accepted for Design
- Design verdict: Approved

The revised request makes every remaining documentation surface application-only,
including agent guidance and historical workflow records. The finite retention
list and complete Markdown/link verification match that scope. Useful current
application contracts belong in architecture/configuration guidance; stale planning
and release records are not required runtime inputs.

The approved design preserves source/license provenance, the exact generated
Next.js instruction block, security and migration invariants, and functional
JSON/TypeScript inputs used by operator tools and strict tests. Browser screenshot
output retains a generic reviews-directory scaffold. The prior credential-ignore
and policy-permission changes remain unchanged, including their regression test.
No guard, manifest, helper test, migration or deployment behavior is generalized
by deleting documentation.

Before any removal, the implementation must verify the latest tracked and staged
source preservation checkpoint, including the superseded plan amendment. This
review does not assert that checkpoint has completed. Delete only enumerated
tracked historical paths after verification; do not recurse local data or rewrite
an audit chain. Neutral workflow scaffolding must not carry old assignments or
recreate historical authority.

All surviving Markdown and documentation metadata require contextual review for
installed-resource identifiers, local installation paths, release narratives and
installation handoffs, plus complete local file/fragment link checks. Functional
configuration and code remain an explicit scope boundary; generic guides must
state real portability limits. No broad public-source or history-sanitization
claim follows from those documentation checks.

No blocking design findings. The plan's final action is staging the reviewed
cleanup for the owner. This follow-up authorizes no application commit, merge,
publication, hosted access, configuration, migration or deployment.
