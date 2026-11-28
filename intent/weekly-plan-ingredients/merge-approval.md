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
