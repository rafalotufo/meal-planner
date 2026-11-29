---
artifact: intent/t-rex-challenge/plan.md
reviewed_at: 2026-11-29T17:01:28+00:00
reviewer: reviewer
verdict: approved
round: 1
---

# T-Rex challenge independent design review

Reviewed architect design35855f1 and amendment1a6a4e4, accepted intent a9ae79a,
and orchestrator archive correction010d3d4. Approved for test-first implementation.
This is a design gate, not verification of unwritten application code or merge/release authority.

## Findings

No unresolved blocking or important findings. One concrete readiness issue was
resolved during this review: the prior-loop archive initially omitted README.md
and mixed in status/graph snapshots. Orchestrator010d3d4 preserved those metadata
bytes in a separate context archive and supplied the exact four historical loop
files. Independent comparison confirms the complete file set and byte equality
against the immutable operational-feature snapshot. No historical verifier or
snapshot was edited. The planned temporary fixture adapter must preserve all
mutation rejections and add missing/extra/tampered archive negative cases.

## Evidence and review lenses

- Read accepted intent, sibling spec/plan, current engine/canvas/client entry,
  existing runner/asset/session tests, real Chrome runnerFlow and historical
  Python preservation tests/verifier. Assessed clarity, decision honesty,
  specificity, simplicity, handoff integrity, tests-first proof and scope.
- Independently checked full-jump displacement against every detailed dinosaur
  and proposed cactus/member box over conservative horizontal overlap intervals
  for continuous speeds240–330px/s and discrete trigger leads19.5–25px. Minimum
  clearance margins: small29.325px, large17.988px, double-small29.325px and
  triple-small18.981px. The min227px leading-edge separation at330px/s allows
  about688ms between trigger positions, leaving over115ms after556ms airtime
  and one16.7ms trigger phase. This establishes numerical feasibility; actual
  engine tests still must prove all pairs/gap bounds/seed streams and step sizes.
- Independently calculated tap peak48.588px. A1ms scratch detailed-box collision
  simulation finds useful tap-small trigger leads at both240 and330px/s, while
  large fails the tap at25px lead and succeeds held. The full-jump trigger policy
  is a separate safety certificate; tap players can choose later timing.
- Confirmed original large1×/2× sprite offsets and three collision boxes against
  the [pinned upstream source](https://raw.githubusercontent.com/wayou/t-rex-runner/5455bfa408ec6b707c7300ff194b7390733a766d/index.js),
  spriteDefinition and Obstacle.types. New sibling provenance will map the
  additional usage without changing shipped bytes/notices or historical records.
- Input design explicitly covers native button semantics, Space hold/release,
  Enter/assistive tap, compatibility-click duplication, source ownership,
  primary-pointer capture/cancel and stale hold cleanup on every lifecycle exit.
  It preserves scoped interception, reduced-motion opt-in, explicit Resume,
  request ownership and at-most-one RAF; browser proof remains required.
- Restart design guarantees a different initial variant by round rotation while
  remaining reproducible from explicit state; Hide/Show and Resume do not reroll.
- Exact manifest and ordered thin slices are sufficient. No speculative module,
  external asset/dependency, server/auth/database/provider change, flying/ducking,
  push/merge or hosted action enters scope. Full regressions, mobile/desktop
  actual Chrome and inspected feature screenshots are mandatory before final
  implementation review; no paid-provider claim follows from fixture evidence.
- Ran independent archive equality check: exact four-file set, all bytes match.
  Read root baseline157 passing Node tests and20 Python tests/2 workflow errors;
  the design expressly addresses those errors rather than skipping assertions.

## Handoff

The most consequential improvement is executable clearance and input lifecycle
proof, already specified as acceptance work. No open product question blocks
implementation. Senior developer must report red→green evidence and actual final
commands; later independent code/security reviews decide implementation readiness.

## Mechanical approval marker normalization

During implementation, the plan-sync parser correctly rejected the prose added
to the Status value: its contract requires the exact `- Status: Approved` marker.
The reviewer normalized both sibling markers to that exact value and retained
the separate independent-review references. No scope, design, manifest, test,
implementation requirement or review verdict changed. Existing peer-review
ledger approvals remain valid; this is format normalization, not a new gate.
