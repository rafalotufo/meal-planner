# T-Rex challenge — implementation plan

- Author: architect; date: 2026-11-29
- Status: Approved by independent org peer review; test-first implementation may proceed.
- Independent review: `org/reviews/design-t-rex-challenge-001.md` (architect source35855f1/1a6a4e4; archive correction010d3d4).
- Input: accepted sibling intent a9ae79a and sibling spec V1.

## Files that change

- `lib/t-rex-runner.ts`
- `lib/t-rex-canvas.ts`
- `app/t-rex-runner.tsx`
- `tests/recipe-t-rex-runner.test.ts`
- `tests/recipe-t-rex-session.test.ts`
- `tests/recipe-t-rex-assets.test.ts`
- `tests/auth/browser.ts`
- `tests/test_recipe_discovery_main_merge.py`
- `README.md`
- `intent/t-rex-challenge/spec.md`
- `intent/t-rex-challenge/plan.md`
- `intent/t-rex-challenge/provenance.md`
- `intent/t-rex-challenge/verification.md`
- `org/reviews/t-rex-challenge-320.png`
- `org/reviews/t-rex-challenge-1440.png`

Orchestrator owns org/graph/ledger/status/memory/messages/review records outside
this implementation manifest. Preserve historical screenshots/predecessor docs;
add feature captures and redirect existing harness historical captures into its
owned temporary profile during this feature's QA, rather than overwrite committed
prior evidence. Amend exact file paths and obtain peer approval before material
departure. No other source/config/dependency/schema files change.

## Ordered thin slices

1. **Red tests first.** Before game edits, fix the narrowly identified historical
   regression fixture compatibility described in sibling spec: root Python
   baseline20 tests/2 errors after new-loop activation because the completed
   discovery verifier pins historical active-loop bytes. Validate the full prior
   archived loop against immutable operational-feature bytes before reconstructing
   only the temporary historical test fixture. Add missing archive/file and
   tampered-byte negative tests plus later-active-loop positive proof. Preserve
   all old mutation tests and historical verifier/evidence unchanged; run Python
   suite to green. This is an explicit workflow compatibility slice, not a test
   suppression.

   **Application red tests.** Add focused failing behavior tests before engine edits:
   cap18s, new type/width geometry, tap/full/intermediate release, guaranteed new
   first variant/replay after crash. Record command/assertions, not just a later
   green result. Preserve every unrelated assertion; update fixed old speed/
   small-only/same-arc expectations only where this accepted intent supersedes
   them. Capture baseline157 passing recipe tests from orchestrator.
2. **Pure engine/catalog.** Add readonly four-type catalog and accurate translated
   cluster/large boxes;330 cap with5 acceleration, width-aware210–260/320–400 gap
   bands, deterministic round seed and first-variant rotation. Add release state
   and80ms minimum/cutoff integration. Preserve immutable state,50ms cap/substeps,
   seed normalization and exact speed-cap distance. Run focused runner/session
   tests and continuous clearance/recovery certificate plus compositional pair
   and seeded-stream simulations. Prove tap clears small and full clears each
   type, pauses freeze and restart rerolls without a hold/repeat exploit.
3. **Canvas and input slice.** Extend existing crop layout with original large
   offsets and render all members from catalog dimensions. Add press/release/tap
   ownership, release on every lifecycle exit, scope key handlers to surface/
   Jump, pointer capture/cancellation and assistive click compatibility. Keep
   one RAF and existing loading/disposal checks. Update instructions and README;
   write sibling provenance amendment from pinned source, preserving image bytes
   and notices. Run asset tests, full compiled recipe suite, lint and typecheck.
4. **Real owned browser and regression evidence.** Extend runnerFlow with keyboard
   quick/held arcs and visible-button mouse/touch quick/held arcs, native Enter/
   assistive click, repeat/airborne/extra-contact rejection, pointercancel/outside
   release, blur/hidden/pause/Hide hold cleanup, crash fresh sequence and same-round
   Resume/Hide continuity. Avoid wall-clock timing assertions vulnerable to CI;
   use existing owned Chrome fixture/event machinery and explicit waits. Keep
   all lifecycle/request/resource-count tests. Mobile320/desktop1440 screenshots
   show visibly varied cacti and controls; inspect images and1×/2× crop bounds.
   Run final commands below and record actual counts, owned cleanup and exact
   source commit in verification.md. Never claim paid-provider results.
5. **Review handoff.** Commit verified implementation with scan0. Security reviewer
   checks scoped input/listener/RAF cleanup, local asset provenance and unchanged
   auth/provider boundaries; independent code reviewer checks actual difficulty,
   clearance certificate, replay and browser evidence against spec. Fix findings
   within remaining bounded loop rather than invent extra turns. Stop at human
   merge; no push/deployment is authorized.

## Commands and proof

- `pnpm run lint`
- `pnpm run typecheck`
- `pnpm run build`
- `pnpm test`
- `pnpm run test:auth`
- `pnpm run test:family`
- `pnpm run test:menu`
- `node --import tsx --test tests/deployment/*.test.ts`
- `node --import tsx tests/auth/browser.ts`
- `python3 -m unittest discover -s tests`
- `python3 scripts/check_plan_sync.py --base ba8ddef50e61fe4f73d18d17873675cef1b6e3f4 --head HEAD --plan intent/t-rex-challenge/plan.md`
- `python3 scripts/org_loop.py check`
- `python3 scripts/org_message.py check`
- `python3 scripts/org_memory.py check`
- `git diff --check`
- `python3 scripts/scan_secrets.py --staged`

Follow repository inactive `.next/dev/types` private-backup recovery if a stopped
fixture's generated types conflict; do not exclude files or suppress TypeScript.
Node24.15/pnpm10.33 dependencies are already reproducibly installed. Scoped
sandbox escalation may be required for local sockets/Chrome/Git. Private test
config was prepared by root from the existing native cluster; no developer or
hosted schema/data action is implied. Do not start a general development preview.

## Risks and mitigation

Tighter gaps magnify physics mistakes: derive spacing from longest airtime and
prove actual collision geometry, then simulate adjacency. Touch compatibility
clicks and keyboard repeats can create duplicate jumps: use explicit source
ownership and a discrete tap fallback, with real browser evidence. Cancellation
can leave stale input: clear on every pause/dispose path and verify resumption.
Large crops have distinct1×/2× offsets: asset bounds/hash tests and visible QA.
Restart variation must be guaranteed: rotate first catalog variant by round,
then seed later variety; no runtime clock/global randomness. Gameplay feel is an
owner judgment even after all mechanical safety checks; report measured behavior
and leave merge to the owner.
