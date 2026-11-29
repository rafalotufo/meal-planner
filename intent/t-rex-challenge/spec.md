# T-Rex challenge — specification V1

- Author: architect; date: 2026-11-29
- Status: Approved by independent org peer review; test-first implementation may proceed.
- Independent review: `org/reviews/design-t-rex-challenge-001.md` (architect source35855f1/1a6a4e4; archive correction010d3d4).
- Input: accepted sibling intent at a9ae79a and PM review.

## Outcome and capability boundaries

Make short recipe-search waits engaging through faster progression, obstacle
variety and useful tap/hold judgment. This is one local game capability with
three sequential seams: pure simulation/catalog → canvas controller → React
input/rendering. Tests exercise each seam and the real combined browser flow.
No new application page, network effect, dependency or persistent state is needed.

Keep Node24.15.0, TypeScript strict, Next16.4.6, React19.3.1 and existing Tailwind4.
Read local Next `dist/docs/01-app/03-api-reference/01-directives/use-client.md`
before UI edits: the current client entry remains the only interactive boundary.
Function props continue within the existing client tree; no server boundary moves.

## Difficulty and obstacle catalog

Keep the 600×150 logical world, dinosaur x50/44×47, ground y93 and displayed
full-width 5:1 canvas. Start240px/s, cap330px/s, accelerate5px/s²: cap arrives at
18 active seconds. Preserve exact integrated distance, including cap-crossing
steps, obstacle/horizon/score synchronization, pause freeze and restart reset.
The first spawn still occurs after three active seconds, without obstacles before
that threshold. Keep50ms delta cap and ≤1000/60ms simulation substeps.

Use a small readonly catalog, referenced by an explicit obstacle variant in
RunnerObstacle; width, y, drawing and collision all derive from that catalog.
Keep existing small constants/hasCollision defaults if needed by current typed
consumers, but never silently draw one type while colliding with another.

| Variant | Logical dimensions / y | Drawing and hitboxes |
| --- | --- | --- |
| small |17×35 /105| Existing original small crop and three boxes |
| large |25×50 /90| Original large crop and its three original boxes |
| double-small |34×35 /105| Two adjacent copies of the single small crop; translated small boxes per member |
| triple-small |51×35 /105| Three adjacent copies; translated small boxes per member |

Do not stretch one cactus into a larger cactus or collide with opaque rectangular
sprite bounds. Each cluster is one generated obstacle with a full cluster width;
member crops/boxes repeat at17px offsets. Keep original running collision boxes.

The existing pinned sprite contains the large crop at1×(332,2),2×(652,2), and
large boxes (x,y,w,h): (0,12,7,38), (8,0,7,49), (13,10,10,38).
These are additional uses of the already shipped original bytes, not downloaded
assets. Source: pinned [wayou index.js](https://raw.githubusercontent.com/wayou/t-rex-runner/5455bfa408ec6b707c7300ff194b7390733a766d/index.js),
spriteDefinition and Obstacle.types. Record the new adaptation in a sibling
provenance amendment; preserve historical predecessor records and full notices.

Choose seeded varied catalog entries and gaps. Empty edge-to-edge gaps are
integer210–260px for the ordinary tight band and320–400px for a breathing band
with probability1/4. Account for the width of the previously spawned obstacle
when computing its successor's leading-edge distance. No retries or search loop
is needed to generate these bounded values. Across deterministic representative
seeds demonstrate every variant, both bands and multiple gap values.

## Jump control and safe sequence certificate

Keep full jump velocity−600px/s and gravity2160px/s²: full jump height83⅓px,
airtime5/9s. Press starts one jump; a sustained hold preserves this full arc.
Release requests an early cutoff. The first80ms always retain the full impulse,
so even immediate tap is useful; once80ms elapses, a released ascending jump
clamps velocity upward to at least−180px/s. A release after that point applies
immediately; descending release does not alter the descent. Split a substep at
the80ms boundary when needed, so frame partitioning cannot change tap height.
An immediate tap rises approximately48.6px and lands around375ms; full hold rises
83.3px and lands around556ms. Intermediate releases yield intermediate arcs.
No airborne re-press renews a jump; held input never auto-jumps upon landing.

Prove physical clearability rather than only asserting a minimum gap constant:

1. A constructive policy uses full jumps when an approaching obstacle's leading
   edge is about25px beyond the dinosaur's right edge (x119). At60Hz discrete
   crossing, the actual lead lies within19.5–25px at the cap. This is a test
   controller, not runtime auto-play or a requirement that humans use one timing.
2. For continuous travel speeds in[240,330], bound every pair of dinosaur/obstacle
   boxes' horizontal overlap interval using min/max speed and the above lead
   range. Over that interval, verify the concave full-jump displacement keeps
   each dinosaur box above its obstacle box. Checking displacement minima at
   interval endpoints certifies the entire interval, including acceleration.
   A scratch calculation at exact25px lead gave conservative clearance margins
   >18px for all four variants; final tests must establish the discrete bounds
   with actual exported geometry and cannot rely on this scratch observation.
3. Successive leading-edge distances are at least17+210=227px. At330px/s this is
   ≥688ms; allow one16.7ms trigger-phase error and556ms airtime, leaving>115ms
   grounded recovery. Wider previous obstacles and larger gaps only increase it.
   Therefore a per-obstacle safe full-jump schedule composes across all pairs.
4. Simulate every variant, all supported integer speeds240–330, min/max bands,
   all16 adjacent type pairs and representative long generated streams with the
   actual tick/collision functions. Include cap-crossing and varied step sizes.
   Verify a well-timed immediate tap clears a small single cactus at both speed
   endpoints; holding clears large/clusters. The same quick tap/timing should
   fail a suitable large/cluster fixture, demonstrating useful player choice.

If these certificates fail, fix geometry/tuning and obtain peer review of the
amendment before application changes; never weaken collision/tests to pass.

## State, replay and restart contract

Extend explicit immutable simulation state with jump age/released state and a
round/restart counter. Keep initialSeed as the base request seed. A fresh crash
press increments the round, resets distance/time/spawn IDs/obstacles/jump state
and starts one fresh jump. Mix base seed and round with deterministic integer
arithmetic for the round PRNG. Choose the first variant by (base seed + round)
modulo4, guaranteeing adjacent restarts differ visibly rather than merely hoping
two random sequences differ. Further types and gaps use the seeded generator.
Normalize finite/nonfinite/zero seeds as currently; avoid Date.now/Math.random
inside the engine. Same explicit state and actions always replay identically.
Pause/Resume and Hide/Show keep round/seed/obstacles/score; only crash restart
rerolls. Repeat keydown cannot restart or auto-hop.

## Input ownership and accessibility

The controller exposes a fresh press, matching release and a one-shot tap path;
retain or adapt existing names coherently. The pure engine exposes release
without DOM/time effects. Only the first active input source owns a hold; reject
repeated or competing sources, and release only the matching source. A discrete
assistive click is a tap, not a permanently held jump.

- Focused canvas Space keydown starts, keyup releases; consume both to prevent
  scroll only on this game surface. Ignore repeat. Keep interception scoped.
- Jump button supports primary mouse/touch/pen down/up with pointer capture,
  pointercancel and lostpointercapture. Ignore secondary buttons/extra contacts.
  Touch-action suppression is local to Jump only. Pointer completion must not
  also produce a second jump through its compatibility click.
- Focused Jump button Space also supports hold/release with native scroll/click
  duplication prevented. Enter and assistive/native click activation still give
  one useful tap. Keep actual button semantics,44px minimum and visible focus.
- Releasing outside the button via capture, pointercancel, focus leaving the
  game, window blur, hidden document, pause, Hide, crash and disposal all clear
  input ownership and request release. Resume cannot restore a stale hold.
  Pausing keeps y/time/distance fixed; released state may update for safe resume.
- A fresh press while paused never resumes. Reduced motion still requires
  explicit Resume. Returning focus/tab never resumes automatically. Preserve
  current one-RAF/observer/listener ownership and delayed-image eligibility.

Update instructions to explain: “Tap Jump or Space for a short jump; hold for a
higher jump. After a collision, jump to restart.” Preserve loading/unavailable
behavior, live status, distance display, full attribution and pending Hide/Show.
No debug controls, auto-play or new persistent/config UI enters the product.

## Verification and boundaries

Baseline from orchestrator: `pnpm test`157 passed,0 failed,0 skipped before edits.
After activating this new loop, Python workflow regression ran20 tests with2
errors: the historical discovery merge test still compares active loop files
with its completed operational snapshot. Treat this as an explicit workflow
compatibility change, not an application failure or permission to drop tests.
Use existing strict TypeScript Node runner and real owned Chrome fixture; no fake
production identity. Extend `tests/auth/browser.ts` runner flow for actual hold,
release, cancellation and fresh retry on mobile320 and desktop1440; retain its
existing widths/lifecycle cases. Add feature-named screenshots instead of
replacing historical review images. UI QA must inspect both1× and2× crops,
readable varied cacti, no clipping/overflow and touch/control usability.

Run lint/typecheck/build, compiled recipe tests, auth/family/menu/deployment and
Python workflow regressions, plan-sync, staged secret scan, diff check. Production
build precedes compiled-server suites. Private native restricted mp_test config
is available; only owned random migrated test databases/servers/profiles may be
created and cleaned up. Empty paid keys; no real Google/provider traffic needed.

Always preserve strict checks, original asset hashes/notices, request isolation,
search completion/error/navigation cleanup and inaccessible-user guards. Changes
to dependencies, backend/auth/database/hosting or excluded product features need
new scope. Never log/persist game queries, use paid QA or deploy/merge/push under
this intent. Independent design gate precedes code; security/code review precede
human merge. No unresolved owner question blocks this V1.

## Historical workflow regression compatibility

The completed discovery integration verifier deliberately pins its historical
loop byte-for-byte. Preserve that immutable verifier and its original archives.
Only `tests/test_recipe_discovery_main_merge.py` adapts its temporary historical
fixture: before invoking the old verifier, validate every captured loop file in
`org/loop/archive/recipe-discovery-diversity-before-t-rex-challenge/` against the
corresponding immutable `operational-feature/org/loop/` snapshot bytes. Require
the complete expected file set and reject missing, extra or changed files.
Then copy those validated historical loop bytes into the test's temporary active
loop location. The live checkout's new loop is never rewritten. This test proves
the completed integration's preservation; `org_loop.py check` independently
validates the current new workflow.

Add negative tests for a missing archive, missing captured loop file and tampered
captured loop bytes, plus a positive proof that a different current feature loop
does not invalidate preserved history. Keep every existing mutation/import/alias/
prefix rejection. No blanket exception, skipped test, new trusted mutable hash,
change to the historical verifier or historical snapshot rewrite is permitted.
