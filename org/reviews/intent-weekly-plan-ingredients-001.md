# PM review: confirmed weekly plan ingredients

- Reviewer: product-manager
- Date: 2026-11-27
- Artifact: `intent/weekly-plan-ingredients/intent.md`
- Verdict: Awaiting owner scope decision; escalate intent ambiguity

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

The material unresolved product choice is grouped per-recipe ingredients versus
combined shopping totals. Recommend grouped original quantities for V1. A combined
list additionally needs identity matching, compatible-unit arithmetic, serving
policy and honest handling of ambiguous quantities. PM must not fabricate an
owner answer while the orchestrator's chat question is pending.

Candidate compatibility policy is explicit missing-data messaging, no historical
snapshot rewrite and no automatic menu-wide crawl. Preserve confirmation when a
recipe lacks ingredient data. Architect must address bounded recovery for older
saves/drafts and ensure truncated extraction is never labeled complete. These
are recommendations, not accepted implementation requirements yet.

No specification, plan or application change is authorized by this draft. Next:
resolve list format through the orchestrator/CEO, revise and accept the intent,
then follow independent design/plan review and local implementation gates.

Validation: documentation-only intake; `git diff --check` and staged secret scan
recorded by this PM dispatch. No application tests or browser checks claimed.
