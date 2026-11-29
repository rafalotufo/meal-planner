# Independent code review — recipe card source links

- Reviewer: reviewer (independent design_reviewer agent); date: 2026-11-29
- Verdict: **Approved for human merge review. No blocking findings.**
- Reviewed the four source files below against accepted intent, approved spec/plan,
  REVIEW.md and code-review-and-quality skill. No implementation authored by this
  reviewer. Human merge and release authority remain separate.

## Findings and source evidence

Bugs/correctness: `app/recipe-card.tsx:11–24` uses a named native source anchor
around the existing loaded/missing/failed-photo presentation, preserving onError
state and image sizing. Lines27–32 keep h4 semantics with the title source anchor
and new-tab cue. The separate action is removed; line38 renders children outside
both anchors. Browser assertions exercise exact URLs, loaded and both fallback
states, mouse/keyboard activation, focus, independent actual save and saved menu.

Security: both source anchors retain `_blank` with `noopener noreferrer`, titles
remain React-escaped, and no auth, input-validation, provider, storage or server
boundary is changed. No dependency/configuration change is introduced.

Architecture/readability/performance: the shared component supplies all existing
search/discovery/menu callers without new state, abstraction or fetching. Its
small static pseudo-element draws focus above the positioned image without
intercepting clicks. The narrowly amended historical verifier at
`org/merge/recipe-discovery-main-2026-11-28/reconcile.py:315–319` accepts only one
complete byte-identical live or exact archived loop. It cannot mix matching files
across locations. Existing archive/import/reference/review proofs remain intact.

Compliance: final source and the verification-driven workflow amendment match the
approved plan. No test, compiler check, immutable origin, grant or release gate is
weakened. Four historical-loop regression additions cover live success and
archived tamper/missing/mixed rejection; existing positive coverage now proves
the archived layout.

## Verification inspected and independently exercised

Inspected actual `/tmp/recipe-card-links-*.log`: focused browser RED failed
`every recipe title is a source link`, actual0 vs expected3 before app edits;
GREEN Chrome passed. Lint, strict typecheck and production build passed; recipe
suite157 passed and menu suite101 passed, neither skipped tests. Full Python
workflow suite completed **24 tests, OK** in128.949s. No hosted action, live paid
provider quality or actual external publisher popup loading is claimed.

Viewed all five final screenshots: search and saved menu at320/1440, plus title
focus. The image overlay outline is visibly above the loaded photo at both
widths, title outline is visible, placeholders and card actions remain orderly,
and no horizontal overflow is visible. Source inspection confirms the temporary
browser fixture uses empty real paid keys and owns its server/database/profile
cleanup; navigation activation is intercepted within the test only.

Independent mutation experiment loaded a temporary copy of the historical
verifier with `all(...)` changed to `any(...)`, without touching repository source.
Each of archived tamper, missing README and mixed-location negative regressions
failed against that weakened mutant (3/3 killed); the mutation harness passed.
`git diff --check` passed. This demonstrates the new proof cannot quietly degrade
to a partial-file match while keeping those regressions green.

Reviewed source SHA256:

- app/recipe-card.tsx: 78242acd1284a6e247f077f956bfb650d2353fd48daab24dcc7b77d9c69a7d30
- tests/menu/recipe-card-links-browser.ts: 670b0c02e1ead4bd32bf9e5111f97d02a5c06691a8926411fe131115886e3cc7
- org/merge/recipe-discovery-main-2026-11-28/reconcile.py: e55f049ebdef0f8ef0b286f2f9f8aea3ff14c676f6d7ca903002a5a6258f27e2
- tests/test_recipe_discovery_main_merge.py: 00726e3592371a782b3a0d201fe894affb662755e70c2ea76a7d9243bb3636fe

Independent final focused rerun: `python3 -m unittest discover -s tests -p
test_recipe_discovery_main_merge.py` completed exit0, **17 tests, OK** in111.105s
(log `/tmp/recipe-card-links-independent-workflow.log`). Its owned temporary test
directories were cleaned up. No review-owned running process remains.
