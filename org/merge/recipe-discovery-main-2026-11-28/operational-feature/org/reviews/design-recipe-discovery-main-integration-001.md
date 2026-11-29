# Independent operational plan review — discovery/main integration

- Reviewer: reviewer; date:2026-11-28; independent of plan author.
- Reviewed plan source: `1d1c406`.
- Fixed tips: main `0ac01fa`, reviewed feature `55a8f00`; ancestor `a39fea1`.
- Verdict: **Approved for owner-authorized local integration. No blocking findings.**
- This is a plan peer review, not a review of the unbuilt combined candidate or a release approval.

## Application compatibility

Main's `1d291d7` gate is real: SaveRecipeButton validates ingredientList and
disables unavailable new saves; saveMenuRecipe rejects missing/invalid lists.
Its ordinary reads still support historical NULL ingredient snapshots. Discovery
must retain varied source-verified cards and its shared result/save presentation,
with missing-ingredient results visible but disabled. The plan requires actual
positive save, disabled UI, forged-save rejection/no write and legacy-read tests,
not fixture bypasses. Adjusting successful fixtures to carry observed complete
ingredients preserves both reviewed behaviors without widening application scope.

## Audit and local-data preservation

Independently verified both fixed original ledger chains:210main and214feature
records, with204identical prefix records. Their differing continuations cannot
be concatenated as old chains. Keeping main's bytes canonical and importing only
feature-only records with fresh IDs, fresh canonical hashes and original semantic
fields/provenance is sound. Main/feature memory streams similarly diverge after
211common records. Immutable original exports and maps retain both histories.

The third captured operational feature HEAD is necessary: it preserves plan,
owner instruction, peer approval and handoff records added after55a8f00. Reserving
all current/captured message IDs before alias allocation prevents later operational
messages being overwritten. Main messages remain exact; only documented feature
references/aliases change after originals are archived. Review-queue union, exact
solved feature loop retention and no loop reset/advance preserve workflow history.
Post-capture authorized records must also survive; archive creation is not a
license to replace current audit streams with an older snapshot.

Read-only probes confirmed the committed .gitignore/.worktreeinclude/allowlist/
next-env contents agree across the two fixed tips, without printing configuration
contents or private hashes. That supports the proposed dirty-main fast-forward,
but does not replace exact private staged/unstaged/status and ignored-file
existence/type/mode/content checks immediately before/after the actual update.
No stash/reset/restore/private staging or overwrite-ignore shortcut is permitted.

## Proof and practical risks

The highest risks are audit namespace reconciliation and stale build identity,
not the small save-gate application union. Required mutation-backed preservation
tests cover exact prefixes, original chains, semantic import/provenance fields,
missing/duplicate imports, current operational ID reservations and dangling/remapped
references. Those tests must inspect content, not merely archive-file existence.
Private preservation comparisons must remain local and must not expose their
contents/metadata on failure or commit them into the archive.

A fresh isolated combined-source build, all eight Node suites, Python regressions
and discovery/ingredient-gate/generic Menu Chrome runs precede independent final
integration reviews. Neither historical350 checks nor the previous private build
substitutes for combined-source evidence. Main remains fixed at0ac01fa until that
candidate is reviewed; drift or private-state mismatch stops the update. Only
then may the developer perform the expected-tip --ff-only --no-overwrite-ignore
main update under the owner's actual instruction. No hosted, paid-QA, preview,
push, migration or release authority is inferred.

Validation: plan/source review and read-only Git/chain/content-equality probes;
no application test, merge, private-state mutation or new loop turn performed.

## Expected-tip amendment — approved

Independently approve architect `1b31b2c`: authoritative main is now fixed
`9d20309812fe732cd11453a20d62e089706774f2`. Its14commit/37path delta adds the
reviewed retained-week dropdown (`474ed61`), plan tests and completed audits;
no discovery runtime or ingredient-gate file overlaps. The216record main ledger
verifies and retains the exact original210record byte prefix. The amended plan
preserves that behavior/history, lists incoming app/test paths and adds retained-
week320/1440 Chrome coverage before final combined reviews and expected-tip FF.
Independent private comparisons passed for original staged/unstaged/NUL-status
bytes and actual file existence/type/mode/content metadata; no values were printed
or snapshots rewritten. Committed preservation-sensitive paths and feature's
generated file remain unchanged. Capture9d,55a8f00 and the later operational HEAD
after this acknowledgment/handoff. No new owner question, application edit,
archive/merge, org-loop turn or release authority is implied.
