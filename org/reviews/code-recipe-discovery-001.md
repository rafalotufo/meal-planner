# Independent code review — recipe discovery

- Reviewer: reviewer, independent of application/test authors.
- Date: 2026-11-28.
- Candidate: `0aafc26`; app `127f8eb`, tests `e38494b`, verification `33cb35e`.
- Reviewed against base `a39fea1`, accepted intent, approved spec/plan and narrow clarifications.
- Verdict: **Approved; no blocking findings.** Org code review only, not human merge, hosted operation, paid QA or release approval.

## Correctness, architecture and user experience

The actual Menu component renders checkboxes only in explicit selection mode.
Green instructions are followed immediately by count/Cancel/Find, before the
cards (`recipe-discovery.tsx:99–111`, `menu-controls.tsx:133–138`). Ready-only
one-to-six choices, page-local lifetime, pruning notice, disabled empty submission,
change/cancel/back, pending-request cancellation and generation checks implement
the agreed flow. SearchNotebook is reused with optional presentation annotations,
retaining actual filters/sort/membership lookup/RecipeCard/SaveRecipeButton rather
than a parallel grid (`recipe-discovery.tsx:118`, `search-notebook.tsx:136–144`).
Saving passes only Recipe, so rationale/seed attribution does not widen storage.

Planner output supplies a separate bounded branch per seed. Shared curation
accepts association to at least one favourite, validates candidate and seed quotes,
and preserves unrelated tastes (`discovery-planner.ts:28–38`, `curation.ts:65–84`).
Selected URLs are excluded before source acquisition and output; interleaving
uses seed buckets without another call (`parallel-search.ts:20–51,85–96`,
`discovery.ts:17–21`). Discovery failure precedence is separate from historical
ordinary-search rejection handling. Live recall/balanced taste coverage and
enjoyment remain unmeasured, accurately stated in the evidence.

All four feature screenshots at320/1440 were independently viewed: instruction/
action order, wrapping labels, selected outlines and the existing search-style
filters/sort/cards/explanations/save controls are visible without overlap. These
are captured viewport regions; source links and photo-unavailable fallbacks are
retained. The browser fixture is not live recommendation-quality evidence.

## Security, scope and resource boundaries

Server-controlled same-family ready resolution uses validated UUID strings bound
as text[], matching the existing schema; admission and Google-only checks precede
effects (`lib/menu/discovery.ts:12–44`). Exact Menu authority and protected methods
remain canonical, with no Proxy/auth-policy changes. Synthetic denial is covered
separately by the security review `122d586`.

Planner1+curators≤11, one Brave request, shared source/model leases, current safe
transport, total input reservation and deadline/abort checks preserve the reviewed
ceilings. Shared request admission is injected into both runtime entry points;
factory-local defaults preserve tests. Bounded Unicode-safe projections and
response validation avoid unbounded content or saved evidence. No dependency,
lockfile, schema/grant, scheduler or hosting configuration diff exists. The only
compiler-library change is ES2024.String; ES2022 target, strict/noEmitOnError and
every inclusion/exclusion remain intact, accurately matching native Node24.

## Independent verification and mutation

- Compiled contract/planner/pipeline/request-budget command: **18 passed**.
- `node --import tsx --test tests/menu/discovery.test.ts`: **3 passed**, including
  real owned PostgreSQL selection and shared-handler admission. Initial sandbox
  execution hit local-socket EPERM (1pass/2environment failures); scoped escalation
  ran the same command successfully. No result was suppressed or inferred.
- Inverted compiled `excluded.has(hit.url)` in the prefetch guard. The six pipeline
  tests exited1 with **4 expected failures**. Restored byte-for-byte SHA256
  `52dfd03fcbf148775aa5884a09a19368c5041d495a59042dfc2fe3d383df038f`;
  all **6 passed** afterward. No application source edit remained.

These are21 distinct independently passing tests; restored reruns are not added.
Author evidence records477Node,7Python,2Chrome plus lint/types/build; security
independently records32focused tests and another mutation. Those suites were read,
not all rerun here. The optional image-copy wrapper exit1 is distinguished from
the existing browser Node exit0, and no successful wrapper is claimed.

Diff and staged-secret checks pass. No required correction or open blocking
finding remains. Complete the bounded local workflow, then await the human merge
gate; this review grants no push, migration, deployment or release authority.
