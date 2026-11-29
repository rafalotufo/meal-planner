---
artifact: t-rex-challenge-implementation
reviewed_at: 2026-11-29T17:22:32+00:00
reviewer: reviewer
verdict: approved
round: 1
---

# T-Rex challenge independent final code review

Reviewed fixed application/test source
`7a534ea62e6b01e7c2491bd691820c739ed27684` against baseline
`ba8ddef50e61fe4f73d18d17873675cef1b6e3f4`, accepted intent and approved sibling
spec/plan. Consumed developer verification/provenance, source handoffaa162d2 and
independent security approvalbd78557. Later audit-only commits do not change the
reviewed application source. The reviewer did not author the application/tests.

## Findings

No required findings. Approved as a local implementation ready for the separate
human merge decision. No merge, push, deployment, hosted operation or release is
authorized by this verdict. Mechanical clearance is established; the owner's
judgment of gameplay feel remains the practical acceptance question.

## Correctness, architecture and scope

- `lib/t-rex-runner.ts:16` raises acceleration to5px/s², retaining exact integrated
  distance and330px/s cap. Executable tests prove5130px at18active seconds,
  cap-crossing distance/obstacle synchronization, pause freeze and restart reset.
- The four-entry catalog preserves original small/large detailed geometry and
  translates small member hitboxes for clusters. Drawing, culling and spacing
  use actual variant dimensions (`lib/t-rex-runner.ts:75`, `:158`, `:170`;
  `lib/t-rex-canvas.ts:55`), avoiding stretched sprites or mismatched collision.
  First spawn retains three active seconds; tight210–260 and breathing320–400
  empty gaps are bounded and width-aware. No runtime generation search is added.
- `lib/t-rex-runner.ts:153` and `:183` implement the80ms minimum tap and exact
  release-boundary split. Distinct short/intermediate/full arcs, pause release
  without physics advancement and frame-partition equivalence are tested.
  Grounded/repeat guards reject extra impulses. The detailed continuous-box
  certificate checks all speed/trigger envelopes, with minimum clearance>17px,
  and actual pair simulations cover91integer starting speeds ×16adjacencies ×4
  band endpoints. Seeded long streams and varied frames exercise real spawning.
  Quick tap clears small at useful20px timing and fails a triple cluster; the
  full-jump certificate supplies a composable safe schedule for every variant.
- Explicit round mixing and first-variant rotation (`lib/t-rex-runner.ts:111`,
  `:126`, `:163`) guarantee different adjacent restart openings while retaining
  deterministic replay. Hide/Show preserves seed/round/snapshot and releases the
  hold; resuming does not reroll or retain stale input.
- Controller eligibility, owner matching, repeat/airborne rejection, discrete tap
  and unconditional lifecycle release are coherent (`lib/t-rex-canvas.ts:69–105`).
  RAF/observer/image/global-listener disposal remains owned and bounded. React
  event handling (`app/t-rex-runner.tsx:29–91`) keeps Space scoped, supports
  primary captured pointer holds and native Enter/assistive taps, ignores extra
  contacts and compatibility pointer clicks, and releases on cancellation/lost
  capture. The section capture specifically consumes game-owned stale Space-up
  after focus moves to Pause/Hide while fresh native control Space still works.
- Input controls remain actual accessible buttons with44px targets and visible
  focus. Reduced motion still starts paused; no focus-return auto-resume or game
  effect on recipe requests was introduced. Existing request/lifecycle/browser
  checks remain present. New state is transient and local; no speculative module,
  dependency, backend/database/auth/provider change or excluded feature is added.
- `tests/test_recipe_discovery_main_merge.py:32–55` validates the exact historical
  archive file set/bytes against immutable operational origins, rejects symlinks,
  reconstructs only the temporary historical fixture and restores its current
  loop in `finally`. Missing/extra/tampered archive cases and current-loop
  preservation are added; original prefix/import/alias/mutation checks remain.
  The historical verifier/origin evidence and shipped asset/license bytes have
  an independently confirmed empty diff.

## Independent verification and visual evidence

- Ran `node --import tsx --test tests/recipe-t-rex-runner.test.ts tests/recipe-t-rex-session.test.ts tests/recipe-t-rex-assets.test.ts`:
  **26 passed,0 failed/cancelled/skipped**. This reruns executable physics,
  generation, replay, session and pinned asset/license assertions.
- Mutation experiment in an owned temporary compiled-engine copy replaced actual
  variant width with fixed17px when scheduling the next obstacle. Runner tests
  failed **2 of19**: seeded-gap safety and varied generated-stream bounds. The
  copy was removed and shared application source was untouched. This confirms
  the new tests detect a real width-spacing regression rather than merely echo
  catalog constants.
- `python3 scripts/check_plan_sync.py --base ba8ddef --head 7a534ea --plan intent/t-rex-challenge/plan.md`:
  exit0. Secret scan over that fixed source range:0findings. `git diff --check`:
  exit0. CurrentHEAD versus fixed source has no app/lib/test/README/asset diff.
- Empty diff independently checked for API/auth/session/provider/database/schema,
  package/lockfile/hosting configuration, original sprite/licenses and all
  historical `org/merge` evidence. Security assessment independently reran26
  focused tests and separate release/repeat guard mutations; no blocking finding.
- Opened and inspected both actual feature PNGs:320×505 mobile and1440×541
  desktop. Both show the large cactus and three-member small cluster with complete
  unclipped world, crisp original sprites, readable instructions/control labels,
  visible focus and no horizontal overflow. Mobile controls wrap cleanly.
- Read the actual real-Chrome added assertions and final developer evidence:
  five widths320/390/768/1024/1440, two expanded input matrices, capture/cancel,
  native Space/Enter/assistive activation, ownership/stale-Pause regression,
  lifecycle/resources, retina and distinct restart rendering. The developer-run
  full evidence is **362Node /25Python**, lint/typecheck/build and final Chrome
  pass. Recipe/Google responses are owned fixtures, not paid-provider validation;
  this review does not claim a second full Chrome or full application-suite run.

- Independently ran `python3 -m unittest discover -s tests -p test_recipe_discovery_main_merge.py`:
  **18 tests,OK** in93.829s. All historical preservation and new archive
  rejection/current-loop isolation cases pass; original mutation defenses remain
  active. Temporary fixtures cleaned themselves up through unittest ownership.
