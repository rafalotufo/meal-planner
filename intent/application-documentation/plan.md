# Application-only documentation — implementation plan

- Author: architect
- Date: 2026-11-27
- Status: Approved
- Independent review: sibling `design-review.md`
- Inputs: sibling `intent.md` and `spec.md`

## Files that change

- .gitignore
- lib/verification/build-manifest.ts
- tests/verification/build-manifest-permissions.test.ts
- tests/audit_merge_proof.py
- tests/test_recipe_discovery_main_merge.py
- README.md
- AGENTS.md
- CLAUDE.md
- .env.example
- docs/architecture.md
- docs/development.md
- docs/configuration.md
- docs/features.md
- docs/deployment/self-hosting.md
- docs/deployment/vercel.md
- docs/maintainer-operations.md
- intent/README.md
- intent/t-rex-runner/provenance.md
- intent/application-documentation/intent.md
- intent/application-documentation/spec.md
- intent/application-documentation/plan.md
- intent/application-documentation/design-review.md

The maintainer handoff file is deleted; env assignments are unchanged. Optional
neutral verification evidence stays under the current feature folder and must
contain no installed targets or installation handoff.

Finite removal sets:

- All tracked files under `org/archive/`, `org/archives/`, `org/merge/`,
  `org/loop/archive/`.
- Historical contents under `org/messages/`, `org/reviews/`,
  `org/intake/forms/`, `org/intake/email/`, `org/intake/github/`; retain only generic
  root README scaffolds where present, rewritten if needed.
- `org/memory/events.jsonl`, historical `org/memory/context.md`,
  `org/loop/history.jsonl` and old `org/loop/state.yaml`.
- Entire `gates/ledger.jsonl` (not a filtered or rewritten chain).
- Every tracked `intent/` file except the specification's explicit retention list
  and the current feature's neutral docs. This includes old release helper prose,
  screenshots/structured evidence, merge reports, planning/history records and the
  superseded documentation-split feature directory.

Neutral reset surfaces, if the current workflow needs them:
`org/status.yaml`, `org/loop/{config,state,history}`, `org/memory/context.md`,
`workflow-graph.yaml`, and generic message/review/loop/memory/intake README scaffolds.
No retained state may carry old assignments, target identifiers or release authority.

Already staged changes retained as-is:
`.gitignore`, `lib/verification/build-manifest.ts`,
`tests/verification/build-manifest-permissions.test.ts`. Preserve the staged old
feature plan's amendment before that old plan is removed. No other source/test/
package/migration/deployment configuration is changed by this cleanup.

## Ordered implementation

### Main synchronization follow-up

When merging newer application changes, retain this documentation boundary and
the generated-policy permission hardening. Application changes from main merge
without manual runtime edits. The audit-integration regression uses a generic
verification helper and independently constructed temporary fixtures, preserving
its archive, append-only stream, alias, review and completed-loop tamper checks
without requiring historical installation records in the application tree.
Validate the integration with lint, typecheck, build, recipe tests, workflow
regressions and independent review before committing the requested merge.

1. Obtain PM scope acceptance and independent design review. Confirm the complete
   latest committed tree and staged content have been preserved before deletion,
   including all original Git modes/bytes and the staged plan amendment. Keep that
   preservation methodology out of application docs. Stop on any unresolved loss.
2. Rewrite README/AGENTS/CLAUDE and focused guides to application-only language.
   Remove every handoff and installation narrative; retain security/compatibility
   invariants, setup prerequisites and the generated Next.js rules. Add current
   generic architecture guidance from current code/tests. Keep truthful limitations
   for optional guarded features without exposing specific installed targets.
3. Enumerate the finite deletion/retention sets from Git rather than shell directory
   guesses. Assert required manifest/helper/test/provenance allowlist entries exist.
   Remove only identified tracked historical files; do not recurse ignored local
   credential/data directories or touch unrelated worktrees. Remove entire old
   ledger; do not rewrite its historical rows. Reset workflow state neutrally.
4. Repair all retained Markdown relative file/fragment links and generic template
   examples. Review source/license provenance carefully; retain upstream author/pin/
   hash/license facts and linked assets. References to removed app contracts must
   point to current architecture/configuration/feature guides or be removed with
   obsolete status claims; never add an installation handoff.
5. Validate the complete retained Markdown surface with path/fragment checks and
   contextual installed-resource/handoff scan. Check env assignments and Next.js
   rules unchanged. Compare every retained app/runtime/test/configuration/manifest
   against pre-cleanup staged state; only the existing permissions amendment may
   differ from the earlier application baseline. Verify no hidden test/helper is
   deleted by the historical-document allowlist.
6. Run lint, typecheck, build, Python workflow regressions, focused permissions
   regression, diff/secret and applicable org workflow checks. Record actual
   results and limits in neutral current-task evidence. Do not add installed
   environment details or installation identifiers to satisfy reporting.
7. Independent security/final review checks complete documentation surface, source
   preservation, immutable functional manifest/helpers, staged-change retention,
   license provenance, and no runtime/authority change. Address blocking findings,
   stage the reviewed cleanup and stop for the owner; no application commit or merge
   is authorized for this follow-up.

## Risks and limits

Historical Git commits remain; current-tree cleanup is not a history rewrite.
Functional target constants/manifests remain in executable/configuration source
under the stated boundary. Removing them would need functional redesign rather
than documentation redaction. Generic deployment guidance must describe actual
requirements and limitations without claiming new runtime portability. No remote,
hosted data, migration, grants, deployment or publication is touched.
