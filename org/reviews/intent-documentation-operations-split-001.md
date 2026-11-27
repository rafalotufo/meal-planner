# PM review — documentation and private operations separation intent

- Role: product-manager
- Date: 2026-11-27
- Artifact: `intent/documentation-operations-split/intent.md`
- Verdict: Accepted for Design

The owner asks to implement the first stage of the discussed two-repository
workflow. The request addresses a real reader/agent boundary: README setup text
and AGENTS development context currently embed specific Vercel/Neon installation
status, targets and release evidence. Preserving a separate versioned operational
context permits a focused public introduction without losing release safeguards.

Accepted scope is documentation and evidence preservation only. It includes a
local operations repository, concise public entry points, installation runbook
handoff and attributable copies of operational evidence before source removal.
No remote or public visibility changes, hosted actions, credentials copying,
runtime portability implementation or Git history rewrite are authorized.

A complete installation-metadata purge would conflict with the requested bounded
first stage: `scripts/postgres-hosted.ts`, `scripts/verification-access.ts` and
verification tests consume the existing hosted resource manifest; thousands of
historical org/archive snapshots and audit links embed operational context. The
intent therefore requires an explicit retention/defer inventory rather than
silently changing those consumers, deleting audit records or claiming the entire
repository is publication-ready. This limitation must be visible at completion.

The architect must define the exact preserved source/path/hash manifest, retain
supporting non-Markdown evidence and immutable ledger/history bytes, select the
current operations entry points without asserting historical observations are
live checks, and make missing operations context fail closed. The private local
checkout must be clearly distinguished from a private hosted repository.

No blocking product ambiguity remains for Design within those boundaries. Any
need for functional target changes, credential copying, history editing or remote
publication must return to the owner as separate scope. This PM acceptance does
not approve implementation before independent spec/plan review.
