# Independent security review — recipe card source links

- Reviewer: security-researcher (independent product_manager agent); date: 2026-11-29
- Reviewed: uncommitted shared card, focused browser fixture, historical preservation verifier and its regressions; approved sibling spec/plan and design amendment.
- Independence: this reviewer wrote the intent only, not the design or implementation.
- Verdict: **Approved. No blocking security findings.** Human merge/release gates remain.

## Trust boundaries and evidence

The changed runtime boundary is browser navigation to an already validated recipe
source. Both native anchors retain the same `recipe.sourceUrl`, `_blank` target
and `noopener noreferrer` protection (`app/recipe-card.tsx:11,28`). Titles and
accessible names use React text/attribute escaping, without HTML injection. Image
loading remains unoptimized with its existing no-referrer policy and error state
(lines14–23); there is no new server fetch, redirect, provider or proxy path.

The image anchor has an explicit recipe-specific new-tab name even without a
photo (line12). The title stays in h4 with a screen-reader new-tab cue (lines27–32).
Its focus outline and the inset image overlay preserve keyboard visibility.
The links close before the independent child controls at line38: no save,
category or removal control is nested in a source anchor. Authentication,
authorization, cookies, database behavior, headers, dependencies and secret
handling are unchanged.

The browser fixture uses the existing owned random restricted database and
temporary loopback production server, then cleans up all owned resources
(`tests/menu/recipe-card-links-browser.ts:13–18,81–84`). `startServer` explicitly
clears real paid keys and scheduler authority; its Google preload rejects
non-loopback external fetches except the exact test Google transport. Browser
search and photos are intercepted fixtures. Link activation is canceled only in
the test DOM, avoiding navigation to fixture source hosts (line46). The inspected
GREEN log reports source attributes/names, missing/failed images, mouse/keyboard
events and independent persisted menu save. This review did not rerun Chrome or
claim live provider quality. The 320-pixel search screenshot visibly shows the
inset image focus, underlined title and separate save control.

## Historical audit preservation

`reconcile.py:315–319` tests every expected captured direct file against one
complete exact location, live or the named archive. The outer `any` selects a
location; its inner `all` requires every file to exist and match bytes there.
It cannot combine partial live/archive matches. Existing immutable-origin,
hash-chain, import, reference and review checks remain intact. The reviewer
independently compared README.md, config.yaml, history.jsonl and state.yaml in
the named archive against the captured origin: all four match exactly.

Added tests cover valid live and archived locations, missing/tampered archive
files and rejection of mixed locations. This reviewer independently ran
`python3 -m unittest discover -s tests -p test_recipe_discovery_main_merge.py`:
exit0, **17 tests in 123.621s, OK**, including the new preservation regressions.
All three positive layouts emitted Preservation PASS. Source review, exact byte
comparisons and completed mutation regressions support the security verdict.

No new external integration, sensitive storage, permission grant, hosted change,
merge or deployment is introduced or approved by this review.
