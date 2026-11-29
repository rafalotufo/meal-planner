# Recipe discovery variety — correction complete

- Date: 2026-11-28.
- Recorded by: orchestrator after independent reviews.
- Branch: `codex/recipe-discovery`.
- Status: implementation, verification and independent reviews complete;
  human merge approval pending. Corrective org loop solved at turn 6.

## Correction

The previous planner searched an exact quoted dish name, and early publishers of
that dish filled the curator slots. Different URLs counted as different results.
The corrected planner searches two broader directions per favourite. Discovery
observes the bounded candidate pool, groups equivalent prepared dishes using
observed titles/ingredients/methods, and verifies one representative per group.
Ordinary recipe search and the existing menu/search interface are preserved.

The request ceiling remains one Brave call, 24 safe source attempts and 12 model
calls: one planner, one grouping call and up to ten final curators. No padding or
replacement publisher is used when a representative fails verification.

## Evidence and review

- Application source: `e8c4a20`; integration tests/screenshots: `a5ceb44`.
- Actual pre-fix reproduction: `f29cf6a`, four failures through the existing
  provider path, including both reported meal examples and later-candidate loss.
- [Verification](verification.md), recorded in `00525dc`: both duplicate-heavy
  20-page fixtures now yield six distinct meals; 20 equivalent recipes yield one.
  All 350 Node tests, 7 Python tests, Chrome 320/1440, lint, strict typecheck,
  production build and plan sync pass against the corrected isolated artifact.
- [Security review](../../org/reviews/security-recipe-discovery-diversity-001.md),
  `4bb9e96`, approved with 40 focused tests and a detected/restored partition
  validation mutation; audit `a8b1146`.
- [Code review](../../org/reviews/code-recipe-discovery-diversity-001.md),
  `b33b166`, approved candidate `a8b1146` via `peer_review-036`: 40 focused tests,
  four screenshots, and six expected failures after restoring the old candidate
  cap, followed by sixteen passing tests after restoration.

Independent tests overlap the full suites and are not added to the 350 total.
Provider responses were fixtures; live model equivalence judgments and search
recall are not proven. A pool with only one useful dish can return a short list.

The user's pre-existing generated `next-env.d.ts` change was preserved exactly
and remains unstaged. Root `.next` was untouched; verification used a private
source/build copy with corroborated hashes. Owned fixture servers, browser
profiles and test databases were cleaned up. The development preview was not
restarted. No hosted, paid live QA, merge, deployment or release action occurred.

The workflow graph now waits at `code_owner_approve`; application source remains
unchanged after independent review. Merge and release retain separate owner gates.
