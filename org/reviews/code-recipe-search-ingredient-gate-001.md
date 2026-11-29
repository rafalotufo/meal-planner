# Independent code review — recipe search ingredient gate

- Reviewer: reviewer, independent of application/test implementation
- Date: 2026-11-28
- Implementation reviewed: `1d291d7`; verification: `91a9448`; security: `992939b`
- Inputs: accepted intent, approved sibling spec/plan, `REVIEW.md`
- Verdict: **Approved; no blocking or nonblocking findings.** Human merge/release gates remain separate.

## Bugs and behavior

The entire two-file application diff matches the approved scope.
`lib/menu/store.ts:44–51` rejects a missing parsed ingredient list before its
transaction and duplicate lookup. Existing exact-key/ingredient validation still
handles malformed lists; valid null yield is accepted. The store and protected
HTTP regressions exercise both new and duplicate source attempts, compare full
stored rows after each failure, and retain sanitized error/header assertions
(`tests/menu/store.test.ts:13–40`, `tests/menu/http.test.ts:58–79`).

The client uses the same canonical list validator, checks it independently in
the save handler, and disables unavailable actions. Known saved state precedes
unavailability, preserving Added/View menu for historical recipes. `useId` binds
the visible live explanation to its own button without untrusted DOM identifiers
(`app/menu/save-recipe-button.tsx:10–19,30–39`). Valid-list checking/retry/pending
behavior remains unchanged. Source cards and links are untouched.

I read all changed test/fixture diffs. Backfill fixtures and historical plan
fixtures explicitly clear ingredients within owned disposable databases before
using their original assertions; the missing-list URL-curation cases are still
missing-list cases. Shared parsers, direct URL insertion, extraction, snapshots
and plan runtime behavior did not change. Fixture changes enable legitimate new
saves without a production bypass. The Chrome additions assert zero blocked
POSTs, no blocked rows, failed/checking membership states, saved-state priority,
source links and a successful valid null-yield save
(`tests/menu/browser.ts:241–285`).

## Security and compliance

No authentication/family, routing, transaction, SQL, dependency, schema,
provider/network, logging or hosted configuration boundary changed. The snapshot
trust limitation is honestly retained in the specification. File scope is covered
by the approved manifest; no skipped/deleted assertions or weakened checking was
introduced. The security reviewer independently removed the server requirement,
observed the new regression fail, then restored the exact source hash; I reviewed
that recorded mutation evidence rather than repeating its database run.

## Independent validation

A direct React static-render matrix passed16 cases: absent/null/empty/overlong
lists under available/checking/error membership, historical saved priority,
valid null-yield enabled action, and valid checking/retry labels. Every unavailable
case checked the native disabled attribute, exact visible reason and matching
`aria-describedby` target. The first attempt encountered tsx CommonJS default
import interop; unwrapping that test import produced the passing matrix without
changing application source. Plan-sync against `a39fea1`/current HEAD and
`git diff --check` passed.

I reviewed committed evidence for456 Node tests, seven Python tests, five real
Chrome harnesses, lint/typecheck/build and inspected320/1440 screenshots. Those
broad runs and visual inspection were performed by implementation/orchestrator
and were not repeated in this review. No merge, release or hosted action is
performed or authorized by this approval.
