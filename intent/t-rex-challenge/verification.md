# T-Rex challenge implementation verification

Implementation in progress, 2026-11-29. No merge/release/hosted action.

## Baseline and red evidence

- Root baseline `pnpm test`:157 passed,0 failed,0 skipped.
- Root baseline workflow Python suite:20 tests,2 errors from the historical
  completed-loop verifier after legitimate new-loop activation.
- Before engine changes `node --import tsx --test tests/recipe-t-rex-runner.test.ts`:
  existing11 passed and new18-second cap assertion failed: observed4644 pixels
  versus required5130. Expanded new tests before engine edits:17 total,6 passed,
  11 failed (new ramp/catalog/release/restart contracts).
- Before temporary historical-loop adapter, focused Python18 tests had3 errors
  (two original positive cases and new later-live-loop positive case). Existing
  and new rejection cases remained present. Archive validation and reconstruction
  are confined to the owned temporary fixture; live loop bytes never rewritten.

## Engine increment

`62fe427` adds engine/catalog and focused evidence. Focused runner/session20
passed,0 failed/skipped. Continuous full-jump clearance uses exported real boxes,
all speed/trigger envelopes; executable schedule covers91 integer speeds ×16
adjacent variant pairs ×4 band endpoints.24 seeded60-second streams pass, and
all210–330 integer gaps compose. Short/held/intermediate arcs, immutable replay,
cap-crossing integrated distance, pause and guaranteed opening rotation pass.

The quick-tap fixture uses20px leading clearance: it clears a small cactus at
both endpoint speeds and fails the wide triple cluster at both. A tap started at
25px is too early at240px/s; this is why the fixture uses useful tap timing rather
than reusing the conservative full-jump schedule. No engine physics or collision
geometry was weakened to satisfy the fixture.

First build caught a test-local inferred mutable obstacle array; explicitly typed
that simulation fixture as RunnerState, preserving readonly checking. Build rerun
required after that correction. Browser input red/green and final results follow.

## Canvas/input red and browser correction

- Before the UI change, large-crop asset regression:3 tests,2 passed,1 failed
  (`undefined !== 332`). The actual Chrome quick-keyboard-release assertion
  observed y9.7008 (old full arc) rather than the required short y40–50.
- The first UI browser run passed the tap/hold/cancellation arcs but found that
  holding game Space, touching Pause, then releasing Space on the newly focused
  native button resumed the run. Waiting explicitly for paused mode reproduced
  the same failure, establishing a real input issue rather than an async read.
  Section-scoped capture now consumes that game-owned stale key release while
  preserving a fresh native Space on Pause and outside-game typing. The exact
  mixed-input test and inherited lifecycle cases subsequently passed.

## Final command evidence

All commands below exited0, without skipped tests or weakened strict checking:

| Command | Actual result |
| --- | --- |
| `pnpm run lint` |0 warnings/errors |
| `pnpm run typecheck` |route types and strict TypeScript pass |
| `pnpm run build` |optimized Next16.4.6 webpack build and runtime metadata pass |
| `pnpm test` |166 passed,0 failed/cancelled/skipped |
| `pnpm run test:auth` |16 passed,0 failed/cancelled/skipped |
| `pnpm run test:family` |35 passed,0 failed/cancelled/skipped |
| `pnpm run test:menu` |101 passed,0 failed/cancelled/skipped |
| `node --import tsx --test tests/deployment/*.test.ts` |44 passed,0 failed/cancelled/skipped |
| `python3 -m unittest discover -s tests` |25 tests,OK |

The compiled server suites ran sequentially after the successful final UI build,
using only random owned migrated test databases, restricted owner/runtime roles
and empty paid keys.362 Node tests and25 Python tests pass in total. The compiled
server command logs are private local files under `/private/tmp/t-rex-challenge-`
(auth/family/menu/deployment), not committed credentials or hosted evidence.

The final plan-sync initially rejected the prose status marker “Approved by…”;
independent reviewer normalized both markers to exact `Approved` in3f114aa and
recorded format-only gate evidence. No design or implementation approval was
invented and no plan requirement was reduced.

## Actual Chrome evidence

Owned headless Google Chrome uses the existing test-process-only Google transport
and real guarded local HTTP/PostgreSQL; recipe responses are browser fixtures.
No live Google login, LLM or Brave call is claimed. The pre-existing fixture
publisher HTTPS image remains an actual image fetch.

All five widths320/390/768/1024/1440 passed the full existing authentication,
search/notebook, loading/error, completion, zero-result, reduced-motion, focus,
Hide/Show, crash/restart, retina, navigation and resource-count checks. No overflow
or unexpected console/network error; exactly10 intentional429 fixture errors.
Expanded320/1440 checks exercised actual canvas/button Space tap/hold, native
Enter, assistive click, mouse/touch tap/hold, captured outside release, pointer
cancellation/lost capture, competing pointer vs keyboard ownership, repeat/extra
contact rejection, held Pause/blur/hidden/Hide cleanup and fresh native Pause
Space. Real canvas crop observation confirms a different opening after restart.

Historical capture paths continue writing only to the owned temporary profile.
Only the two feature-named screenshots are saved in the repo; capture bounds
focus on the game rather than the fixture's intentionally long notebook history.
Mobile screenshot visually inspected: large cactus plus small triple cluster,
clear instructions/buttons/focus, all game content fits and jumps remain unclipped.
Desktop image inspection and exact source revision are recorded below when final
compact capture completes. Owned fixture server/database cleanup runs in finally;
Chrome is terminated, with no general development preview started.

Final compact-capture Chrome rerun also exited0, same five widths and both new
input matrices passed. Owned temporary profile:
`/var/folders/2s/y1fg2ycd7813hsy8rm46wph40000gn/T/meal-planner-auth-chrome-Qbzw1Y`.
Server/database cleanup completed and owned Chrome terminated normally. Both
final artifacts were opened and visually inspected:320×505 mobile and1440×541
 desktop PNGs show a large cactus and three-small-cactus cluster, complete world
frame, sharp original sprites, readable controls/instructions and no clipping.

`check_plan_sync.py` passes after the format-only approval correction; loop and
message checks pass. The memory checker noticed expected staleness after fresh
reviewer messages; orchestrator owns the final digest/verification of current
workflow state. Final independent security/code review is still pending and no
human merge or release approval is implied by these implementation results.

Fixed verified application/test source:
`7a534ea62e6b01e7c2491bd691820c739ed27684` (engine increment62fe427,
historical test adapter68c7056). Final source plan-sync from ba8ddef exits0;
staged secret scan0 findings; diff check clean; working tree clean immediately
after source commit. Later audit-only commits do not imply a new runtime build.
