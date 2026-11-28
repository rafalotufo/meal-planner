# PM review: confirmed weekly plan ingredients

- Reviewer: product-manager
- Date: 2026-11-27
- Artifact: `intent/weekly-plan-ingredients/intent.md`
- Verdict: Accepted for Design after owner scope answer

The outcome is useful and aligned with weekly planning. Recommend capturing
source ingredients during curation, persisting them with saved recipes, and
building the confirmed view from immutable selected-recipe snapshots. Fetching
all recipes at confirmation would add source availability, latency and failure
to a currently local transactional action (`lib/plans/store.ts:59–61`).

Both ingestion paths currently discard ingredients: Brave's source extractor
retains only bounded normalized evidence (`lib/recipes/source.ts:141–147`) and
its curator returns card metadata (`lib/recipes/curation.ts:51`); direct URL
curation selects an associated Recipe but returns no ingredient/yield fields
(`lib/menu/recipe-metadata.ts:127–136`). Recipe type, exact validation and SQL
storage all need reviewed design changes. The existing evidence excerpt is not
an adequate ingredient list.

The owner answered the scope question on 2026-11-27: “Ingredients grouped by
recipe, keeping published quantities (recommended first version)”. The source is
the chat answer, also recorded in `org/messages/orchestrator-0199.md`. The earlier
PM escalation is resolved by that explicit answer. Accept grouped ingredient
lines with original quantities/units and reliable published yield when available;
no totals, merging, conversions, portion assumptions or scaling in V1.

Accepted compatibility policy is explicit missing-data messaging, no historical
snapshot rewrite and no automatic menu-wide crawl. Preserve confirmation when a
recipe lacks ingredient data. Architect must address bounded recovery for older
saves/drafts and ensure truncated extraction is never labeled complete. Unknown
yield stays unknown. Confirmation uses saved snapshots without network effects.

Next: architect specification and plan, independent peer approval, implementation
and local verification, then independent security/code reviews. No code before
design/plan approval. Hosted operations and human merge/release remain gated.

Validation: documentation-only intake; `git diff --check` and staged secret scan
recorded by this PM dispatch. No application tests or browser checks claimed.
