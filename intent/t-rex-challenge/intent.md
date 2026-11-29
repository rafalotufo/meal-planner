# T-Rex challenge — intent

- Author: product-manager; date: 2026-11-29
- Status: Accepted for Design under the org PM intent gate
- Source: Rafael reports the current game is too easy and not fun, then asks to
  implement all five proposed difficulty changes using the AI SDLC org workflow.
- PM review: `org/reviews/intent-t-rex-challenge-001.md`
- Predecessors: `intent/t-rex-runner/` and `intent/t-rex-refinements/`; preserve
  their approved historical artifacts, provenance, licenses and evidence.

## Problem and outcome

The current recipe-search waiting game repeats one small cactus, offers generous
300–420 pixel empty gaps and takes 45 active seconds to reach maximum speed.
Many searches finish before the game develops a challenge. A fixed jump arc and
the same restart seed make the required timing repetitive.

Make short waiting sessions engaging sooner with varied, learnable timing and
meaningful jump control. Difficulty should reward player judgment while every
generated obstacle sequence remains physically clearable. Recipe access remains
independent of participation or success.

## Accepted scope

1. Reach the reviewed maximum speed in 15–20 active seconds, retaining the
   three-second opening period before the first obstacle spawns. Pause freezes
   difficulty progression; restart resets progression.
2. Vary ground obstacles using small and larger cacti and cactus clusters, with
   corresponding accurate collision geometry and recognizable local sprites.
3. Mix tighter safe empty gaps with occasional larger breathing spaces. Account
   for obstacle width, speed, jump airtime and landing/recovery time; never
   generate an unavoidable sequence to create artificial difficulty.
4. Add short and long jumps through press/hold/release for focused keyboard
   play and the visible touch/pointer Jump control. A quick tap must remain a
   useful jump. Keep accessible button activation, reject repeat/double-jump
   exploits and prevent stuck holds after cancellation, pause or focus loss.
5. Restart after a collision with a different obstacle sequence, while keeping
   the pure simulation reproducible from explicit state/seeds for regression
   evidence. Hide/Show and Resume continue the same round rather than rerolling.

## Preserved contracts and boundaries

Keep the responsive full-width 5:1 presentation of the 600×150 logical world,
existing stone/white/emerald controls, visible focus, minimum control targets,
local distance score and complete local attribution. Preserve reduced-motion
opt-in, automatic pause on section focus loss/window blur/hidden document,
explicit Resume, single owned animation loop, delayed-asset cancellation and
request generation ownership. Input interception remains scoped to the game.

Valid pending search opens the game; success including zero results, errors,
abort/navigation and replacement discard it as currently specified. Preserve
pending Hide/Show snapshots and completion/error focus restoration. Game actions
must not delay, duplicate or initiate recipe/provider requests.

This intent supersedes earlier constant/fixed slow-ramp speed, small-single-cactus,
fixed-jump and same-restart-sequence restrictions only where necessary for the
five accepted changes. It does not authorize flying obstacles, ducking, sound,
night mode, new configuration UI, persistent scores, new dependencies, external
assets, backend/database/auth/provider changes or hosted actions.

## Acceptance criteria

- Deterministic tests demonstrate speed reaches its cap within 15–20 active
  seconds, the opening grace period is retained, pause freezes progression and
  restart resets it.
- Generated sequences contain visibly and geometrically distinct cactus sizes
  and clusters, varied tighter gaps and breathing spaces. Tests prove an
  executable safe jump/landing schedule across all supported obstacle variants,
  generated adjacency/gap bounds and speeds, including the maximum speed.
- Short release and sustained hold produce measurably different valid jump
  arcs. Actual keyboard and pointer/touch input exercise both arcs; native
  button keyboard activation remains usable. Repeat, airborne input, pointer
  cancellation and pause/focus transitions cannot double-jump or retain a hold.
- Consecutive crash restarts vary obstacle sequences without clock/global
  randomness in the pure simulation; explicit state replay is deterministic.
  Resume and Hide/Show retain the existing sequence, score and progression.
- Existing search/lifecycle/accessibility/isolation regressions remain valid.
  Real browser QA at mobile and desktop widths verifies readable varied
  obstacles, hold/release controls, pause/restart and no overflow, and labels
  fixture evidence honestly rather than claiming paid-provider validation.
- Strict lint, TypeScript, build, relevant Node regressions, existing Python
  workflow checks, plan-sync and staged secret scan pass with actual outputs.
  Independent design approval precedes implementation; independent security and
  code reviews precede human merge.

## Next stage and authority

Architect specifies the concrete speed/ramp, obstacle catalog and collision
mapping, jump cutoff/hold policy, input event ownership, safe spacing proof,
restart seed progression and exact implementation/verification manifest.
Independent peer review approves sibling spec/plan before code. No additional
owner product question blocks design. The owner authorized implementation of
these five changes; org PM/peer gates apply, with human merge/release gates
unchanged. No push, merge, deployment, hosted migration or paid live QA is
authorized by this intent.
