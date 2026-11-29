# PM intent review — T-Rex challenge

- Reviewer: product-manager
- Date: 2026-11-29
- Artifact: `intent/t-rex-challenge/intent.md`
- Verdict: Accepted for Design
- Source: Rafael's current request and `org/messages/orchestrator-0228.md`

The reported problem is grounded in `lib/t-rex-runner.ts`: speed starts at240,
caps at330 with acceleration2 (45 active seconds), obstacles are fixed17×35
small cacti, spacing is300–420 empty pixels, jump velocity/gravity are fixed,
and collision restart calls `createRunner(state.initialSeed)`. These explain a
predictable short-session game and justify all five requested changes.

Accepted outcome and scope match the owner's approval: faster ramp, varied cacti
and clusters, safe rhythm variation, short/held jumps and varied restarts. The
three-second spawn grace and pending-search lifecycle remain explicit. Flying
obstacles and ducking were identified as later possibilities, so they remain
outside this intent. No product ambiguity needs CEO escalation.

Design must provide constructive jumpability evidence, accessible event handling
and deterministic replay rather than merely tightening constants. Existing
original contract restrictions are superseded only for these five changes.
No finding blocks Design. Independent peer spec/plan approval, security/code
review and human merge/release gates remain required.
