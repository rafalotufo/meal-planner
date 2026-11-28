# Security review — confirmed weekly plan ingredients

- Reviewer: security-researcher (independent of implementation)
- Date: 2026-11-27 (America/Toronto)
- Reviewed source: `9c16d52..27c012d`; application `ba65da4`, strict-test correction `de8b92b`
- Inputs: accepted ingredient intent, approved spec/plan, grant amendment `40db2a7` approved by `315cdcb`, local verification evidence
- Verdict: **Approved for the local implementation scope. No blocking findings.**

## Threat model and assessment

Assets are family recipe/plan integrity, current admission, database permissions,
operator credentials and private provider evidence. Untrusted boundaries are
publisher HTML/JSON-LD, client recipe snapshots, operator flags/connection target
and concurrent admission/menu changes. The assessed threats are source spoofing,
injection/XSS, cross-family writes, stale enrichment, unbounded work, private-error
disclosure and privilege expansion.

1. **Source integrity and bounded content.**
   `lib/recipes/ingredients.ts:6–35` validates exact lines/yield shape, complete
   arrays, Unicode/control policy and canonical 8192-byte limit without truncating
   rejected lists. Search attaches the list from its already-associated Recipe
   node (`lib/recipes/source.ts:133–148`) only after the existing curation title/
   excerpt checks (`lib/recipes/curation.ts:48–51`). URL curation uses its single
   associated node (`lib/menu/recipe-metadata.ts:128–137`). Model output cannot
   supply an independent ingredient source; no additional model/photo fetch is
   introduced. Published ingredient text is the approved user-visible data;
   query, HTML, method and verification-excerpt persistence was not added.

2. **Input, output and existing request authority.**
   `lib/menu/validation.ts:23–42,75–84` validates the additive optional field and
   fails closed on malformed stored data. `lib/menu/body.ts:6–27` retains Origin,
   exact keys, actual 16KiB bytes and total deadline. The picker retains strict
   UTF-8/actual-byte accounting with a finite 1MiB cap
   (`app/plans/swap-recipe-dialog.tsx:17–41`). React renders ingredient text
   directly, never as HTML (`app/plans/plan-controls.tsx:82–94`). No route,
   Proxy, auth-policy or session implementation changed; mandatory existing menu
   identity/Host/security boundaries remain in place.

3. **Family-scoped frozen plan state.**
   `lib/plans/store.ts:37–45` retains current-member, family, revision and synthetic
   effect checks. Finalization only reads ready exact-source rows from the same
   family and changes ingredient fields on validated raw snapshots in the common
   locked transaction (`lib/plans/store.ts:60–76`). It performs no fetch/model
   work, preserves nonnull lists and unrelated legacy JSON, and cannot enrich an
   already-final plan through this action. Snapshot reads do not acquire current
   ingredients for historical truth.

4. **Explicit operator effects and cancellation.**
   `lib/menu/ingredient-backfill.ts:19–39` requires bounded exact flags, target
   fingerprint and a currently eligible real Google family. Dry-run enumerates
   without fetching/writing; apply rechecks admission, source, ready state and
   still-NULL list before fetch and locked ingredient-only write (`:49–78`).
   Queries bind family/entry/source values. The existing verified-TLS database
   validator and all-address DNS/pinned HTTPS/no redirect/proxy/credential source
   transport are reused. Serial source work uses the shared bounded pool and
   awaits an underlying task even if pool waiting aborts (`:61–67`); parent abort
   stops dispatch and preserves only completed cursor/outcomes (`:81–87`). The
   existing deadline-owned DB transactions enforce the batch deadline. The CLI
   uses only the explicit operator URL, rejects target mismatch before opening,
   handles stop signals and emits UUID/count/enum receipts or generic failures
   (`scripts/backfill-menu-ingredients.ts:6–22`). No Google identity is forged;
   runtime routes/startup/scheduler do not import the operator helper.

5. **Migration and least privilege.**
   The new SQL only takes the common lock and adds the nullable bounded JSONB
   column/constraint. Independent comparison with baseline JSON confirms every
   historical migration/profile and required prefix is unchanged. Exactly one
   new required identity is appended. The newest profile grants equal the prior
   map plus only `menu_recipes.ingredient_list: [UPDATE]`. Real restricted-role
   tests prove column UPDATE succeeds while table UPDATE is false and id, family,
   source, savedAt, DDL and TEMP writes remain denied. The earlier missing-grant
   defect was corrected under the independent narrow amendment; no validator,
   historical grant, SQL/journal or authentication relaxation was used.

## Independent verification

- `node --import tsx --test tests/menu/ingredient-backfill.test.ts tests/menu/ingredient-migration.test.ts tests/menu/validation.test.ts tests/menu/body.test.ts`: **30 passed**, zero failed/skipped/cancelled.
- `node --test build/recipe-tests/tests/recipe-ingredients.test.js build/recipe-tests/tests/recipe-source.test.js build/recipe-tests/tests/recipe-curation.test.js`: **17 passed**, zero failed/skipped/cancelled.
- Baseline/current manifest comparison: old migrations, old profiles and required
  prefix unchanged; new grant map exactly prior plus ingredient-column UPDATE.
- `git diff --check`: exit0. Staged report secret scan: zero findings.

Database checks used owned random local fixtures; publisher/CLI failures used
test fixtures. The implementer's full 454 Node/7 Python/3 Chrome evidence was
reviewed, not claimed as independently rerun here. Dependencies/lockfile did not
change; this assessment does not authorize a release or replace release checks.

No existing development/hosted migration, grant, backfill, deployment or data
import was performed. Exact-target migration/backfill and staging-first release
remain separately gated. Structured-only missing ingredient data and immutable
historical finals remain the documented functional limits.
