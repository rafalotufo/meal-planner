# Weekly plan ingredients — local main merge approval

- Owner instruction in this conversation: “merge to main”.
- Date: 2026-11-27 (America/Toronto).
- Approved candidate: `871f60eec83a8dc56293184f10706071a005cff2`.
- Application source: `ba65da4`; test correction: `de8b92b`.
- Verification evidence: `27c012d`, sibling `verification.md`.
- Independent security approval: `bf63939`; code approval: `bd4074b`.
- Existing local main: `9c16d5220fa2b297b3bf970182a89d339880801a`.

The owner authorizes fast-forwarding local main to the reviewed candidate plus
approval and audit records. Main is an ancestor and the feature worktree is clean.
Main has unrelated unstaged `.gitignore` edits and staged removals of
`.worktreeinclude` and `lib/allowed-google-emails.json`. The feature changes none
of those paths. Preserve their exact staged and unstaged diffs; do not stash,
restore, stage or commit them. Private pre-merge hashes record their state without
printing configuration contents.

Verified application and test source remain unchanged, so existing full application
and browser evidence applies. Run workflow regressions and governance checks for
the approval metadata. Record and verify the actual fast-forward outcome.

This approval covers local main merge only. Remote push, existing-database
migration, grants or ingredient backfill, staging deployment and Production release
remain separate operations. The ten-identity schema and scoped backfill have not
been applied to development or hosted databases by this work.

## Actual local merge outcome

Local main fast-forwarded from `9c16d52` to `831fb9d` (reviewed `871f60e`
plus owner approval metadata), with no conflicts or application edits. The exact
pre-existing staged diff, unstaged diff and porcelain status were compared by
private SHA-256 hashes after the merge and are unchanged. Main's unrelated edits
remain local and are excluded from all approval/audit commits.

Owner gate `code_owner_approve-026` advances the implementation graph to merged.
This audit-only completion accompanies main through a second fast-forward; the
verified application source remains `ba65da4`, with test correction `de8b92b`.
Workflow regressions passed7/7, governance checks passed, and staged secret scan
found zero findings. Existing full application and real-browser verification
continues to apply to the unchanged committed source. No remote push,
existing-database operation or deployment was performed.
