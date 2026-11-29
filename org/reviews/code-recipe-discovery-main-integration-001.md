# Independent discovery/main integration review

Status: Approved.
Reviewer: reviewer (no application or integration implementation authorship).
Source: `523113a05cc568304b7d3e36e5c6c5f725b83fd5` (runtime/build `059003d`, compatibility `e964229`).
Plan: approved `intent/recipe-discovery-diversity/main-integration.md`, including revised-main amendment `1b31b2c` / peer038.

## Scope and findings

Bugs, security and compliance passes: no actionable findings. The exact reviewed union and preservation implementation satisfy the operational plan.

- Independently compared all 22 `application-union.json` entries against their Git source and current bytes: 17 discovery paths match fixed feature 55a8f00; five ingredient-gate/dropdown paths match fixed main 9d20309. No additional runtime union changes. `app/menu/save-recipe-button.tsx:16,34–39` disables and explains unavailable ingredient saves; `lib/menu/store.ts:46` rejects them server-side. Legacy reads remain supported.
- `tests/menu/discovery-http.test.ts:61–85` checks six distinct observed meals from 20 pages, both seeds, first representative, five complete lists plus one unavailable list, unchanged effect counts on denied requests, forged-save400/no-write and successful complete save. Fixture changes supply whole dish-specific ingredient lists; they do not bypass the store gate.
- `reconcile.py:120–134,138–170,268–317` verifies exact Git-backed archive inventories, original chains, older archives, canonical main byte prefixes, complete origin mappings, unique canonical IDs, deterministic message/reference/review aliases and the solved feature loop. Main0ac ledger is an exact byte prefix of revised-main9d. No ledger/memory events changed between captured operational 8cee and archive 6f803a3. This is an already-consumed one-shot apply; subsequent reviews append, and reapply fails closed.
- Reviewed semantic import fields/time/source preservation, original chains versus fresh imported chain links, role-local alias allocation above reserved/current IDs, exact main canonical messages, feature-only remaps and queue union. Main approvals retain their original meaning; imported feature approvals retain explicit original provenance.

## Independent evidence

- Git-backed `python3 org/merge/recipe-discovery-main-2026-11-28/reconcile.py verify`: PASS.
- `python3 -m unittest discover -s tests -p test_recipe_discovery_main_merge.py`: 13/13 PASS, 87.904s. Tests cover prefix tamper, missing/duplicate import, origin, aliases, immutable archives/main messages, dangling reply, review mapping, missing remap and legitimate later append.
- Independent in-memory mutation removed canonical-prefix validation. The memory-prefix-tamper regression failed one expected assertion; the unchanged original verifier passed the restored probe. Root production/test files were never mutated.
- `PATH=/Users/rafael/.nvm/versions/node/v24.15.0/bin:$PATH MENU_TEST_BUILD_DIRECTORY=/private/tmp/recipe-discovery-main-integration-build-sm90t8ww node --import tsx --test tests/menu/discovery.test.ts`: 4/4 PASS, 1.897s. Initial sandboxed attempt hit loopback EPERM (1pass/3connection failures); the approved local-network rerun produced the reported pass.
- Compared private original main staged/unstaged binary patches, NUL status, and actual private file existence/type/mode/content: PASS; feature next-env unchanged. No private contents/hashes emitted or committed.
- Visually inspected all six new integration discovery PNGs at320/1440 plus Brave320: instructions/count/Find placement, shared varied result cards, transient reasons and missing-ingredient disabled explanation fit the viewport.

- Independently compared all 9707 private marker hashes to both exact523113a Git blobs and private copy in one batch: PASS. Final helper 7e2730d adds a bounded wait for the same focus/44px/layout assertion; 523113a scrolls the capture into view and strengthens the wait with vertical bounds. Original assertion and runtime are unchanged.

Consumed committed author evidence `5e42c2e83cc6f4ec315bee7a6ce23ce1d3886095` and its exact command manifest. Combined checks: 497 Node (157 recipe / 101 menu / 35 family / 16 auth / 43 plans / 71 migration / 30 verification / 44 deployment), 20 Python, lint/typecheck/build and four Chrome flows. Retained-week Chrome initially caught a transient post-navigation predicate and an offscreen desktop capture; the final test-only waits/capture correction passed with strict TypeScript. The verification artifact explicitly records those initial failures and corrected passes. Also visually inspected final populated retained-week 320/1440 captures: focused control is fully visible.

Consumed independent security approval `a7f87db` (46 focused Node + 13 preservation Python checks), consistent with these findings.

The 12 unattributed shared-cluster test databases have no pre-run ownership baseline; preserving them is appropriate and total shared-cluster cleanup is not claimed. The consumed one-shot reconciliation and captured tips limit this approval: new drift requires a new preservation check.

Verdict: approve source 523113a for the already owner-authorized local integration, subject to the orchestrator performing the expected-tip main update and preservation checks. This is peer approval, not a new human merge/release approval. No loop reset/advance, main update, push, deployment or hosted operation was performed by this reviewer. Fixture grouping proves bounded wiring and source association; it does not measure live taste quality.
