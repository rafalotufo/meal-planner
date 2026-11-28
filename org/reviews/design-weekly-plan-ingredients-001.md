# Independent design review — weekly plan ingredients

- Reviewer: reviewer (independent of PM and architect)
- Date: 2026-11-27
- Reviewed source: `d0adba0`
- Artifacts: `intent/weekly-plan-ingredients/spec.md`, sibling `plan.md`, accepted sibling intent with amendment `bd7ba94`
- Verdict: **Approved for local implementation**; no blocking findings
- Gate: org peer spec/plan review only; no merge, existing-database migration/backfill, hosted operation or release approval

## Bugs and contract correctness

The grouped published-quantity outcome matches the owner choice. The design keeps
full structured ingredient arrays separate from clipped model evidence and makes
oversize, malformed or ambiguously associated lists unavailable rather than
silently incomplete (spec lines34–56,82–98; current `lib/recipes/source.ts:132–147`
and `lib/menu/recipe-metadata.ts:127–136`). Both ingestion paths and exact
legacy/additive parsers are included in the manifest.

Snapshot generation/replacement and final-only rendering are explicit. Older
drafts may copy only missing ingredient metadata at guarded explicit finalization,
from at most8 ready same-family source matches; historical finals and existing
nonnull lists remain immutable (spec lines138–164). This fits the existing
member/revision/finalize transaction in `lib/plans/store.ts:35–61` and requires
no network or approval reset.

An independent executable serialization probe used accepted maximum existing
fields:160/600/80 multibyte characters, two2048-byte URLs, and exactly8192 canonical
ingredient JSON bytes. The complete save was14934 bytes, below16384. Existing text
validation excludes six-byte escaped C0 controls; its permitted tab/LF/CR escapes
are2bytes. The required regression must retain worst-case Unicode/escape and
50-entry page coverage (spec lines71–78; plan slices1–2).

## Security and operational safety

The bounded, explicit family-scoped operator backfill is separate from routes,
scheduler, migrations and browser identities. Dry-run performs no fetch/write;
apply binds the target fingerprint, real current Google-family eligibility and
still-missing exact row/source checks before locked ingredient-only writes
(spec lines166–215). Existing strict transport and shared leases, parent abort
settlement, no automatic retries and content-free results remain required.
The design does not grant a synthetic principal new effects.

The tenth native identity appends a nullable bounded column and a PostgreSQL-derived
catalog profile without historical ledger/profile/grant rewrite (spec lines108–136).
Existing table grants cover the added column; current catalog validation remains
exact (`lib/db/validation.ts:52–68`). Local fixtures must prove unchanged restricted
rights and prior data, not infer compatibility from the SQL alone.

## Compliance and handoff

The plan has an explicit file manifest, tests-first slices, all required regression
commands, owned isolated database/browser fixtures and320/1440 screenshot inspection.
Backfill availability is distinguished from actually populating existing databases;
its runbook and target/family execution proposal remain necessary. Source data
persistence is narrowly limited to requested ingredient content, with private
queries/prompts/evidence/logging restrictions preserved (spec lines58–62).

No document edits or extra product requirements were needed. The key implementation
risk to verify is complete-list preservation across every ingestion/storage/snapshot
boundary, including unavailable/legacy paths; the plan already covers it.

Validation: source/doc review and executable serialization probe only; no application
implementation existed, so application tests/browser evidence and mutation testing
are not claimed. `git diff --check` passed; staged secret scan is recorded with this
review commit.
