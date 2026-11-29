---
artifact: t-rex-challenge-implementation
reviewed_at: 2026-11-29
reviewer: security-researcher
verdict: approved
round: 1
---

# T-Rex challenge independent security assessment

Reviewed fixed application/test source
`7a534ea62e6b01e7c2491bd691820c739ed27684` against baseline
`ba8ddef50e61fe4f73d18d17873675cef1b6e3f4`, accepted intent, approved sibling
spec/plan, provenance amendment and implementation verification. Later audit-only
changes do not substitute for the fixed runtime source.

## Findings

No required security findings or blocking concerns in this change. This is a
local browser-game adjustment; it adds no identity, server request, persistence,
external integration, dependency or hosted permission boundary. Human merge and
release gates remain separate.

## Threat model and inspected controls

- **Input tampering and stale ownership:** keyboard and pointer events may arrive
  repeatedly, compete, be cancelled or end after focus changes. The controller
  rejects a new press while disposed, unavailable, ineligible, already owned or
  repeated (`lib/t-rex-canvas.ts:86`); a nonmatching source cannot release the
  current owner (`:95`). Native/assistive activation produces a discrete tap.
  React input handling is scoped to the game, accepts only a primary left
  pointer, and releases on pointer-up/cancel/lost capture
  (`app/t-rex-runner.tsx:79`). The section consumes a stale game-owned Space
  release after focus moves to Pause/Hide, while fresh native control Space
  retains its behavior (`:45`). Outside-game typing receives no global keyboard
  interception. None of these client events grants server authority.
- **Unwanted motion and resource exhaustion:** pause, blur, hidden-document,
  reduced-motion activation, crash and disposal release ownership; eligibility
  is rechecked before animation and Resume (`lib/t-rex-canvas.ts:69`). Dispose
  stops the single frame, disconnects the observer, removes all owned global
  listeners and detaches image callbacks (`:129`). Delta/substep bounds and
  minimum gaps keep simulation work bounded; the fixed four-entry catalog and
  at most three sprite members add no unbounded input-driven loop.
- **Disclosure, injection and external content:** the modified component uses
  ordinary escaped React text and fixed local asset paths. It introduces no raw
  HTML, eval, query/secret logging, storage, dynamic remote URL or credential
  handling. Image source selection remains one of two same-origin pinned files
  (`lib/t-rex-canvas.ts:126`); license and source notices remain intact. Scores,
  seeds and round state remain transient browser state.
- **Server and supply-chain boundaries:** an explicit unchanged-diff check covers
  API routes, session/auth policy, recipe providers, database/migrations, Proxy,
  deployment configuration, package manifest/lockfile and original asset/license
  bytes. No production, migration, paid-provider or release action is part of this
  assessment. A fresh dependency advisory audit is a release concern; this
  feature changes no dependencies and does not authorize a release.
- **Workflow preservation:** the historical-loop compatibility adapter lives only
  in the Python test fixture. It checks the exact archived file set and original
  bytes, rejects symlink/missing/extra/tampered entries, and restores active
  fixture bytes in `finally`; it changes neither the historical verifier nor
  application/runtime logic (`tests/test_recipe_discovery_main_merge.py:32`).

## Independent evidence

- `node --import tsx --test tests/recipe-t-rex-runner.test.ts tests/recipe-t-rex-session.test.ts tests/recipe-t-rex-assets.test.ts`:
  **26 passed, 0 failed/cancelled/skipped**. This includes immutable state,
  release/pause, reproducible retries, geometry/clearance, generated streams,
  request ownership and pinned asset/license hash checks.
- In an owned private temporary copy, inverted the newly added
  `jumpAgeMs >= MIN_JUMP_HOLD_MS` release condition. The runner suite failed:
  **19 tests, 17 passed, 2 failed**, specifically distinct tap/hold arcs and useful
  short jumps. A separate repeated-input-guard mutation failed 10 of 19 runner
  tests. Both copies were removed by their temporary-directory owners; shared
  application source was never mutated.
- `python3 scripts/scan_secrets.py --base ba8ddef --head 7a534ea`:
  **0 findings**, exit 0.
- `git diff --exit-code ba8ddef 7a534ea -- package.json pnpm-lock.yaml public/games/t-rex third_party/t-rex app/api lib/auth-policy.ts lib/session.ts lib/recipes lib/db drizzle proxy.ts vercel.json`:
  **empty diff**, exit 0.
- Read the added real-Chrome matrix and the final developer evidence: actual
  canvas/button Space, mouse/touch tap/hold, pointer cancellation/capture,
  competing sources, stale-Space Pause regression, blur/hidden/Hide cleanup and
  resource counts at mobile/desktop widths. The full **362 Node / 25 Python**,
  lint/typecheck/build and five-width browser results are developer-run evidence
  in sibling `verification.md`; this assessment independently reran the 26
  focused tests above and does not claim another full-browser run.

The security-and-hardening and code-review skill instructions were applied. Their
optional external `../../references/security-checklist.md` file is absent from
the installed skill tree; the embedded threat-model/control checklists supplied
the relevant review coverage. No new authentication, privacy, external-service
or dependency question requires owner escalation.
