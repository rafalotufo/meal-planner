# Recipe discovery / current main — local integration plan

- Author: architect; date: 2026-11-28.
- Status: Approved
- Expected-tip amendment independently approved: `1b31b2c`, in `org/reviews/design-recipe-discovery-main-integration-001.md`.
- Independent operational plan review: `org/reviews/design-recipe-discovery-main-integration-001.md` (source `1d1c406`).
- Owner instruction: **“approved. merge to main”**; local integration/merge only.
- Reviewed feature: `55a8f0021d1d04df03c3d4eb470b7111971e9288` (application
  `e8c4a20`, final review `b33b166`,350 checks; predecessor completion/verification).
- Authoritative fixed main: `9d20309812fe732cd11453a20d62e089706774f2`, containing
  ingredient-gate application `1d291d7` and retained-plan-week-dropdown `474ed61`.
- Initially observed main: `0ac01fa0189139b66db67d482b087bc4c9689cb9`; preflight
  found the reviewed dropdown merge before any source merge/archive occurred.
- Common ancestor: `a39fea1711c6aa4ca12e9a2b87bafdee7a76f509`.
- Main worktree: `/Users/rafael/projects/meal-planner`.

## Result and unchanged boundaries

Combine both fixed tips on the feature branch first. Preserve discovery variety,
source verification, selection UI and budgets **and** main's validated ingredient
save gate: SaveRecipeButton disables unavailable ingredients; saveMenuRecipe
rejects missing/invalid ingredient lists. Preserve main's retained-week dropdown
page/store/types behavior and its completed evidence too. No new behavior is designed.
Resolve shared verification tests by retaining both sets of assertions, never
choosing a whole file merely to avoid conflicts. Missing-ingredient fixtures that
intend a successful save must gain valid published ingredient data; separate
negative fixtures must prove the existing disable/reject behavior still holds.
Preserve legacy NULL ingredient reads; the new-save guard does not erase or
rewrite older readable snapshots. Positive new saves use complete fixture
ingredient lines associated with their observed recipe, not a bypass.

No hosted operation, existing-database migration, live paid call, dependency,
configuration change, push, deployment or dev-preview restart. Tests use owned
random databases and temporary isolated servers/Chrome only. Keep all solved
six-turn loops' history intact; operational integration adds no loop turns.

## Files that change

The mechanical merge imports the exact tracked delta of the fixed main tip;
record that path list in the integration manifest rather than recreating it here.
Generate the complete incoming list from common ancestor→9d20309 and separately
record the exact37-path0ac01fa→9d20309 delta in manifest.json. Plan-sync must check
that full incoming list plus this operational manifest, not only feature-owned
paths. Preserve all incoming code/fixtures, ingredient gate and dropdown. Additional
operational reconciliation and necessary compatibility fixes are limited to:

- `intent/recipe-discovery-diversity/main-integration.md`
- `intent/recipe-discovery-diversity/main-integration-verification.md`
- `intent/recipe-discovery-diversity/merge-approval.md`
- `org/merge/recipe-discovery-main-2026-11-28/**`
- `tests/test_recipe_discovery_main_merge.py`
- `org/reviews/recipe-discovery-main-integration-*.png`
- `tests/menu/discovery.test.ts`
- `tests/menu/discovery-http.test.ts`
- `tests/menu/discovery-browser.ts`
- `tests/menu/brave-search-browser.ts`
- `tests/menu/browser.ts`
- `tests/plans/browser.ts`
- `tests/verification/integration.test.ts`
- `gates/ledger.jsonl`
- `org/memory/events.jsonl`
- `org/memory/context.md`
- `org/messages/*.md`
- `org/status.yaml`
- `workflow-graph.yaml`
- Feature-owned canonical artifacts explicitly listed in `reference-remaps.json`.

Mechanical incoming application/test paths from the authoritative main tip
(approved merge content, not new behavior):

- `app/menu/save-recipe-button.tsx`
- `app/plans/page.tsx`
- `lib/menu/store.ts`
- `lib/plans/store.ts`
- `lib/plans/types.ts`
- `tests/auth/chrome.ts`
- `tests/deployment/postgres-packaging.test.ts`
- `tests/menu/brave-search-browser.ts`
- `tests/menu/browser.ts`
- `tests/menu/curation-store.test.ts`
- `tests/menu/http.test.ts`
- `tests/menu/ingredient-backfill.test.ts`
- `tests/menu/isolation.test.ts`
- `tests/menu/store.test.ts`
- `tests/migrations/security.test.ts`
- `tests/plans/browser.ts`
- `tests/plans/curation-browser.ts`
- `tests/plans/curation-integration.test.ts`
- `tests/plans/generate.test.ts`
- `tests/plans/http.test.ts`
- `tests/plans/scheduler.test.ts`
- `tests/plans/store.test.ts`
- `tests/verification/http.test.ts`
- `tests/verification/integration.test.ts`

Only tests/helpers may need compatibility fixes; application behavior is the union
of the reviewed tips. Explain any additional needed path before editing. Never
stage main's .gitignore/.worktreeinclude/allowlist dirt or feature next-env.d.ts.

## Preserve before merge

1. Reconfirm both immutable commits, current main expected tip and clean tracked
   feature changes except its known next-env diff. Compare—not print—private root
   snapshots at `/private/tmp/recipe-discovery-main-preservation`: main staged
   patch, unstaged patch and porcelain status must remain byte-identical. Also
   compare private files.json existence/type/mode/content hashes for .gitignore,
   .worktreeinclude and the allowlist, including ignored replacements behind
   staged deletions. Keep the original metadata.json at its initial0ac source;
   a separate revision record captures9d and the repeated unchanged-state check.
   Do not overwrite original private snapshots. Never print private metadata.
   Feature next-env **file
   bytes** SHA256 must remain
   `0f70629890b72a0a82e91972cc032c04b658b26c265373cb711cf576bfbf8fcc`.
   Never stash/reset/restore/stage/commit unrelated dirt or use checkout -f.
2. Before integration export immutable audit files directly from both fixed Git
   trees under `org/merge/recipe-discovery-main-2026-11-28/{main,feature}/`.
   Export9d as main,55a8f00 as feature and the captured operational feature HEAD.
   Include retained-week intent/reviews/messages/solved history from9d; preserve
   initial0ac ledger evidence too and verify its original210 records are an exact
   byte prefix of9d's original ledger, without rehashing either stream.
   Include original ledgers, all memory events/context, complete org messages,
   status, active loop config/state/history/graph, relevant intent/review/merge
   artifacts and repository guidance. Export every canonical feature-owned file
   that will have references remapped. No private credentials/config snapshots.
   `manifest.json` records fixed source SHAs/common ancestor and each original
   path, side, byte length and SHA256; archive bytes must match `git show` exactly.
   Also capture a third exact **operational feature HEAD** after the independent
   plan review and authorized handoff/approval records are committed, but before
   creating this archive commit. Export its audit/operational artifacts under
   `operational-feature/` and record its SHA/hashes in the manifest. This snapshot
   includes post-55a8f00 plan, owner instruction, review/gate, status and messages;
   55a8f00 remains the owner's original reviewed application/provenance tip.
   Capture once before archive creation to avoid self-recursive snapshots; leave
   every immutable source export unchanged. Retain all older archives unchanged.
   Commit/check archive before `git merge --no-commit <fixed-main>` here.

## Canonical audit reconciliation

Use the established searchable-swap and recipe-url-menu main-integration archives
as format examples, not permission to rewrite history. A small task-owned
`org/merge/recipe-discovery-main-2026-11-28/reconcile.py` may make reconciliation
and read-only validation reproducible. It must use fixed source blobs/manifests,
fail on unexpected input, and never edit another worktree or private snapshots.
Reconcile feature ledger/memory/messages/review queue through the captured
operational HEAD, not merely55a8f00: new operational plan reviews/approvals must
survive. Use both fixed-tip archives as historical evidence and the operational
snapshot for the complete feature import stream. Preserve any authorized records
created after capture separately; never replace a current audit file wholesale
with an older snapshot. Before allocating aliases, inventory/reserve **all current
working-tree and committed message IDs**, including post-capture handoffs, plus
both fixed/operational source inventories; fail rather than overwrite any record.

- Canonical ledger starts with **authoritative9d main's entire exact byte stream**, including all
  original record hashes. Verify both original archived chains separately first.
  Identify shared records by full origin/content, not reused IDs alone. Append
  feature-only historical records with fresh `import-recipe-discovery-*` IDs,
  fresh canonical prev_hash/hash and explicit origin SHA/original ID/hash/archive
  provenance. Preserve original gate/decision/artifact/approver/evidence/time/
  expiry/commit semantic fields; old approvals are historical imports, not new
  owner/merge/release authority. Original chain bytes are never rehashed/replaced.
  `ledger-imports.json` maps originals and canonical imports, including shared
  records; provenance disambiguates original evidence references at its source.
- Canonical memory likewise retains **main's exact byte prefix**. Append only
  feature-only historical events using fresh mem IDs, original actor/kind/text/
  source/time/tags and explicit origin provenance. Record `memory-imports.json`;
  do not rewrite old events or pretend imports are current owner decisions.
- Main canonical messages stay byte-identical. For differing feature name/ID
  collisions allocate unused role-local IDs above all captured/current maxima, archive
  originals first, and record `message-map.json`. Adjust alias IDs/reply links
  consistently. Historical completed imports must not reopen blocking questions;
  preserve original status in provenance when the imported copy is closed.
  Identical common messages stay single canonical files. Remap references only
  in feature-owned live artifacts and alias messages, with explicit before/after
  hashes in `reference-remaps.json`; never rewrite archived snapshots or main
  messages/artifacts. Ledger/memory origin references resolve through provenance
  and these maps rather than altering their preserved original semantic fields.
- Union main and captured operational review queues without losing unique entries. Equal common entries stay
  single; any genuinely different colliding review IDs receive documented feature
  aliases in `review-map.json`, leaving main entries untouched. Current role state
  can describe integration, with original states preserved in both archives.
- Keep completed feature config/state/history active exactly as a solved six-turn
  loop; archive main's solved cycle. Preserve graph feature artifacts and record
  owner merge approval only after the concrete combined candidate is reviewed.
  No org_loop init/advance, new turn, fabricated passing evidence or approval.
  Regenerate only the current memory digest after reconciliation.

## Proof and combined candidate

Write preservation tests in the existing Python workflow test suite. Verify every
archive hash against its fixed tree, both original hash chains independently,
main ledger/memory exact prefixes, post-55 operational review/approval/message
retention, fresh/import uniqueness and original semantic
fields/provenance, canonical chain validity, message/review maps and all listed
feature-owned reference remaps. Assert main messages and old immutable archives
unchanged; mutation checks must catch prefix changes, missing/duplicate imports, lost dropdown audit evidence,
wrong origin/aliases, overwrites of newly reserved operational IDs and dangling
references. Do not merely assert files exist.
Run org message/memory/loop/workflow checks and ledger verification after imports.

Build from a new owner-only isolated copy of the **resolved combined candidate**
using the predecessor verification procedure. Record source manifest/hashes and
match tests to that artifact. Never test an old root .next or regenerate root
next-env. Node24.15.0/pnpm10.33.0, owner-only runtime/test URLs, empty real paid keys
and test-only transport interception remain. Add discovery HTTP/store/browser
regressions proving an available-ingredient result saves, a missing-ingredient
result stays visible but disabled and server rejects its forged save without a
write; retain variety/grouping and old auth/synthetic boundary assertions.

Required checks on that combined copy:

- `pnpm run lint`, `pnpm run typecheck`, `pnpm run build`, `pnpm test`.
- `pnpm run test:menu`, `pnpm run test:family`, `pnpm run test:auth`,
  `pnpm run test:plans`, `pnpm run test:migrations`.
- `node --import tsx --test tests/deployment/*.test.ts`.
- `node --import tsx --test tests/verification/*.test.ts`, including focused
  discovery/ingredient-gate compatibility and synthetic boundaries.
- `node --import tsx tests/menu/discovery-browser.ts` and
  `node --import tsx tests/menu/brave-search-browser.ts`, both320/1440; also run
  `node --import tsx tests/menu/browser.ts` for shared saved-state behavior and
  `node --import tsx tests/plans/browser.ts` for retained-week dropdown320/1440.
  Use new integration-prefixed screenshot paths, preserving historical images. Inspect
  candidate screenshots and preserve existing missing-ingredient screenshots.
- `python3 -m unittest discover -s tests` including new preservation tests.
- `python3 scripts/org_message.py check`, `python3 scripts/org_memory.py check`,
  `python3 scripts/org_loop.py check`, `python3 scripts/workflow_state.py check`;
  full canonical and both original archived ledger-chain verification.
- `git diff --check`, `python3 scripts/scan_secrets.py --staged` and exact private
  dirty-state/hash comparisons. Record counts/exits/cleanup/source SHA honestly.

Independent security and code integration reviewers inspect the combined source,
audit imports/prefix proofs and ingredient-gate/discovery compatibility. Resolve
routine failures within owner scope, rerun affected checks and record the reviewed
combined candidate SHA. Historical350 checks do not substitute for this evidence.

## Expected-tip main update

Root records the owner's actual instruction, original reviewed feature SHA, fixed
main SHA and final reviewed combined candidate in merge-approval.md plus a fresh
owner gate record for local main integration. This is not a release approval.
After all checks/reviews and rechecking main still equals exactly9d20309812fe732cd11453a20d62e089706774f2 and both
worktrees' private dirt hashes match, fast-forward main to the reviewed candidate
with `git -C /Users/rafael/projects/meal-planner merge --ff-only --no-overwrite-ignore <candidate>`.
Do not merge unresolved/diverged source directly into the dirty main worktree.
Recheck main HEAD, exact staged/unstaged/status snapshots and feature next-env diff
and private files.json metadata immediately afterward. The recorded next-env
hash is its file bytes, not a hash of Git patch serialization; preserve its
unstaged patch too. If expected tip or dirty state drifts, stop that update
and reassess; never force refs, discard changes or silently adopt another source.
Record result and preserved state, leave dev preview stopped, and clean only owned
QA processes/profiles/databases. No production or hosted authority follows.


## Expected-tip amendment: retained-week main advance

Integration preflight found main advanced14 commits/37 paths from0ac01fa to9d20309
before any merge/archive. Its application delta is the reviewed retained-week
page/store/types plus plan tests; it does not overlap discovery runtime or the
ingredient gate. Owner's local-main merge instruction remains the authority for
routine latest-main integration. Root and developer independently rechecked all
original staged/unstaged/NUL-status/private-file metadata and feature generated
file state: unchanged. Preserve checkpoint280bbf7 and original observations;9d is
now the archive/prefix/expected-update target. Independent quick peer acknowledgment
precedes developer continuation; no new product gate or org-loop turn is added.
