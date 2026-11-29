# Recipe card source links — verification

Date: 2026-11-29. Base c53314c; approved design 15c5ddf and audit amendment b73aa6e.

## Application result

The shared RecipeCard links its image area and heading title to the same original
recipe source, preserves safe new-tab behavior and removes View recipe. Missing
and failed photos keep their named source link. Title link has underlining and
visible keyboard focus; the image focus overlay renders above the positioned
photo. Save/category/remove controls remain outside anchors.

## Actual evidence

- Repro: baseline production build passed, then focused real Chrome test failed
  at title-anchor assertion: actual 0, expected 3. Application code was unchanged.
- Final pnpm run lint: exit 0, no warnings.
- Final pnpm run typecheck: exit 0, generated route types and strict tsc passed.
  A new fixture inference error was corrected with an explicit result type;
  no compiler checks or declarations changed.
- Final pnpm run build: exit 0, reviewed runtime metadata matched and Next16.4.6
  production build completed with all18 static pages.
- pnpm test:157 passed,0 failed/skipped.
- pnpm run test:menu:101 passed,0 failed/skipped.
- node --import tsx tests/menu/recipe-card-links-browser.ts: exit0. Real production
  shared cards cover loaded, absent and failed photos, exact source URLs, both
  anchors’ recipe-specific names/new-tab cues/safe attributes, native mouse and
  keyboard activation, visible focus, independent real save and saved menu links.
  Fixture cancels outgoing recipe navigation; no external publisher visit or
  actual popup loading is claimed. Native anchor target attributes are verified.
- Inspected screenshots under org/reviews/recipe-card-links-*.png: search and menu
  at320/1440, plus title focus. No horizontal overflow. Initial screenshot review
  caught the photo covering the original inset focus outline; pseudo-element
  overlay corrected it and the repeated Chrome run/screenshots visibly confirm.
- Chrome console had only expected404 image-fixture failures; no other errors.
  Owned random local test DB, temporary server and browser profile cleaned up.
  Existing local private cluster credentials were reused without changing roles,
  development data or schema. Test servers force real paid keys empty.

## Workflow verification amendment

Initial full Python suite:20 tests,2 errors. Historical main-integration verifier
required the prior completed loop at active org/loop, conflicting with the new
feature’s archived loop. Independent reviewer approved the exact-location
amendment before code edits. The immutable expected direct-file set now must
match entirely at live org/loop or the single named preserved archive; no mixing
or arbitrary archive search. Exact original README bytes were also preserved.
New workflow tests cover original live success, archived success, missing/tampered
archive and mixed-location rejection. No prior tests or audit proofs removed.

- Expanded focused workflow RED:17 tests,2 expected errors on archived positives
  against the prior verifier. Final full Python GREEN:24 tests in128.949s, OK.
- Independent code reviewer’s temporary mutation replacing whole-location all
  with any was rejected by all3 archive-tamper/missing/mixed negative tests.
- git diff --check and org loop/message/memory checks pass. Plan heading uses the
  checker’s required “Files that change” format; approved scope is unchanged.

Independent security and code review reports live under org/reviews/. This local
change stops before human merge/release. No paid call or hosted action occurred.

Implementation source:9c604a2. Independent security review approved with17 focused
Python tests passing. Independent code review approved, confirmed3/3 killed
mutants and repeated17 focused Python tests successfully. All owned processes
settled. Reviews: org/reviews/security-recipe-card-links-001.md and
org/reviews/code-recipe-card-links-001.md. Six-turn local loop solved; graph
implementation remains in_review at the human code-owner merge gate.
