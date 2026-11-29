# Recipe search ingredient gate — verification

- Date: 2026-11-28
- Implementation: `1d291d7`
- Scope: local implementation and owned fixture verification only; human merge/release gates remain intact.

## Behavior and compatibility

Search result saves require a validated nonnull complete `ingredientList` at the
snapshot-save store boundary before opening its transaction. Missing or invalid
lists receive the existing sanitized400 response, including duplicate source
attempts. General historical recipe parsing, URL curation, backfill, plan reads
and confirmation retain their existing compatibility rules.

The existing save button derives eligibility with the shared ingredient validator,
disables unavailable unsaved cards, and explains the reason in its associated
live status region. Its handler independently checks eligibility. Known saved
state retains “Added to menu” and View menu even for historical missing lists.
No additional fetch, inference, state, migration or dependency was introduced.

Successful snapshot test fixtures now contain valid lists. Backfill and historical
plan/browser fixtures explicitly clear ingredient data in their owned disposable
databases before exercising their original assertions. Curation's missing-list
fixtures and generic parser compatibility tests remain unchanged.

## Tests-first evidence

Before application edits, focused regression:

`node --import tsx --test --test-name-pattern='new snapshot saves require' tests/menu/store.test.ts`

failed1/1 with `Missing expected rejection`. After a successful baseline build,
the protected HTTP regression:

`node --import tsx --test --test-name-pattern='protected snapshot POST rejects unavailable' tests/menu/http.test.ts`

failed1/1 with actual200 versus expected400. The final menu suite includes both
regressions passing. They assert complete stored rows remain unchanged after
rejected missing/null/empty/malformed/overlong/oversized new and duplicate-source
requests, including timestamps and metadata; valid unknown yield is accepted.
The store test also reads/removes a deliberately historical null-list row.

## Command evidence

All final commands below completed with exit0 unless explicitly described as a
superseded failed attempt:

| Command | Result |
| --- | --- |
| `pnpm run lint` | Pass, zero warnings |
| `pnpm run typecheck` | Pass, strict checking |
| `pnpm run build` | Pass, optimized Next16.4.6 webpack build and runtime migration metadata validation |
| `pnpm test` |123/123 pass |
| `pnpm run test:menu` |95/95 pass |
| `pnpm run test:plans` |42/42 pass |
| `pnpm run test:family` |35/35 pass (orchestrator-run) |
| `pnpm run test:auth` |16/16 pass (orchestrator-run) |
| `pnpm run test:migrations` |71/71 pass (orchestrator-run) |
| `node --import tsx --test tests/deployment/*.test.ts` |44/44 pass (orchestrator-run; isolated excluded-file packaging build, no deployment) |
| `node --import tsx --test tests/verification/*.test.ts` |30/30 pass (orchestrator-run) |
| `python3 -m unittest discover -s tests` |7/7 pass, final run3.898s (orchestrator-run) |
| Focused store/backfill/curation/isolation/generation regression invocation |31/31 pass |

An initial concurrent typecheck/build attempt raced generated `.next/types` files
and typecheck reported missing generated paths. The optimized build succeeded;
a standalone typecheck after it passed. No compiler settings, application tests
or checks were suppressed. Final build/typecheck ran with Node24.15.0 and
pnpm10.33.0 frozen dependencies.

## Real Chrome and visual evidence

Owned headless Chrome profiles, real compiled Next servers and disposable
restricted PostgreSQL databases; only Google/search/photo or deliberate failure
transports are fixtures. Every server forces empty paid provider keys. Browser
assertions exercise real menu storage and request behavior; no hosted operation.

- `node --import tsx tests/menu/browser.ts`: passed. New320/1440 ingredient cases
  cover omitted/null/empty/overlong lists, checking and failed membership lookup,
  disabled explained actions sending zero save POSTs, source links, historical
  saved-state priority, valid unknown-yield save through the real API, retained
  keyboard focus and no horizontal overflow. Existing menu/removal/pagination,
  admission/error/retry/photo/literal-text and notebook freshness cases passed.
- `node --import tsx tests/menu/brave-search-browser.ts`: passed390/1440. Existing
  twelve-card membership chunks, seventh/twelfth saves, lookup retry/out-of-chunk
  response rejection, concurrent save reconciliation, cleanup abort/filter/focus
  checks all passed.
- `node --import tsx tests/menu/curation-browser.ts`: passed. Immediate committed
  link, ready metadata, deduplication, manual retry, unavailable fields,
  interrupted status, confirmed removal, older-page save and bounded read-only
  polling all passed at mobile/desktop widths.

- `node --import tsx tests/plans/browser.ts`: passed320/1440, including grouped
  ingredient display, honest unavailable recipes, draft/final/history stability,
  classification,1/2/6/7 menu sizes, real approve/suggest/accept/reject/confirm,
  searchable picker races, retries and no overflow. Picker geometry stayed
  unchanged (maximum0px delta at320x568).

- `node --import tsx tests/plans/curation-browser.ts`: passed320/390/1440.
  Immediate URL save, pending exclusion from generation/picker, same-entry
  curation, unchanged draft, protected search and actual suggest/accept retained
  the unique plan without overflow/console errors.

The orchestrator inspected all four feature screenshots with the image viewer:
320px explanation wraps legibly within its card; desktop cards/explanations
align; unavailable actions are muted; historical saved results show Added/View
menu; the eligible action is enabled. No clipping or overflow was visible.

- `org/reviews/recipe-search-ingredient-gate-unavailable-320.png`
- `org/reviews/recipe-search-ingredient-gate-unavailable-1440.png`
- `org/reviews/recipe-search-ingredient-gate-eligible-320.png`
- `org/reviews/recipe-search-ingredient-gate-eligible-1440.png`

Existing browser scripts regenerate their historical screenshots; unrelated
tracked generated PNG changes are restored, retaining these four feature images.

## Workflow and audit

The orchestrator independently ran loop/message/memory checks with zero
violations; workflow state was consistent (6 nodes,207 ledger records).
Plan-sync passed against base `a39fea1` and audit head `0dc0c7e`, which includes
implementation `1d291d7` and peer-reviewed manifest formatting normalization.
That normalization changed no implementation scope. Staged secret scan before
the implementation commit reported zero findings; `git diff --check` passed.

Final unique Node regression suite total:456 passing tests across recipe123,
menu95, plans42, family35, auth16, migrations71, deployment44 and verification30.
The earlier focused31-test run repeats a subset and is not added to that total.
Seven Python workflow tests and five Chrome harnesses passed separately.

No development or hosted database data was migrated/backfilled, and no push,
merge, deployment or release was performed. This evidence opens independent
security/code review, not the human merge or release gate.
