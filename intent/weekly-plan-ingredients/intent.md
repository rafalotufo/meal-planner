# Confirmed weekly plan ingredients — intent

- Author: product-manager, from Rafael's request in this chat
- Date: 2026-11-27
- Status: Accepted for Design under the org PM intent gate
- Source request: “I want to have an ingredients list one the weekly plan is confirmed. How should we do this? should we save the ingredients list for each recipe on curation, our should we process all recipes in plan?”
- Owner scope answer: “Ingredients grouped by recipe, keeping published quantities (recommended first version)”; supplied through the chat question on 2026-11-27 and recorded in `org/messages/orchestrator-0199.md`.
- Owner additional requirement: “For existing databases, we will need to reprocess saved recipes so we can save the ingredients” (chat, 2026-11-27).
- PM review: `org/reviews/intent-weekly-plan-ingredients-001.md`

## Problem and desired outcome

Families can confirm a weekly selection of recipes, but cannot see the
ingredients required for that confirmed selection inside the plan. They must
open each source separately. A confirmed week should expose a trustworthy
ingredients list tied to the recipes that were confirmed.

## Accepted approach

Capture bounded, source-associated ingredient data during recipe curation and
persist it with a saved recipe. Carry that data into the plan's recipe snapshots
when generating a draft or accepting a replacement. Confirmation exposes a list
built from the confirmed snapshots; it should not refetch every recipe or require
a new model call to succeed. Confirmed historical lists must remain stable even
if a source changes or a saved recipe is edited or removed.

Both current ingestion paths need coverage: Brave search curation already sees
ingredient evidence, while direct URL Menu curation selects source-associated
structured Recipe metadata. Retain original ingredient wording and quantities;
never substitute the curator's short verification excerpt for a complete list.
Ingredients are user-visible recipe content, distinct from private provider
queries/evidence or logs. The design must explicitly reconcile the current
no-evidence-persistence boundary with this narrowly requested recipe data.

For the first version, show a list grouped by recipe, preserving the source's
quantities and units. Include source yield/servings when reliably available and
label quantities as published. Do not infer family portions, scale recipes,
convert units, or add incompatible quantities. This uses the existing curation
work and keeps confirmation fast and independent of source availability.

A combined shopping list is outside V1. No ingredient merging, cross-recipe
totals, scaling or conversion is included. Unknown published yield must remain
unknown rather than being inferred from family size.

## Accepted V1 scope

1. Save validated, bounded ingredient lines from the same associated recipe
   used for curation, using existing safe transport and cancellation limits.
   Missing or malformed lists are explicitly unavailable, never invented.
   Extraction limits must not silently turn truncated data into a complete list.
2. Freeze ingredients with the selected recipe snapshots and show them only for
   a confirmed plan, using the existing family/admission guard. Preserve current
   approval, revision, replacement, finalization and synthetic-identity rules.
3. Show available ingredients and explicitly name recipes whose ingredients are
   unavailable. Missing ingredients do not silently omit a planned recipe or
   block the existing confirmation flow. This compatibility rule is a bounded
   PM scope decision; the owner selected grouped published quantities.
4. Provide an explicit bounded reprocessing/backfill capability for existing
   saved recipes, as requested by the owner. It must support resumption, retry
   and honest per-recipe available/unavailable/failed outcomes using existing
   safe transport limits and current authorization/family boundaries. Preserve
   saved titles, categories (including overrides), source identities and other
   recipe metadata; enrichment targets ingredients and reliable published yield.
   Do not introduce an automatic database-wide crawl during runtime, reads,
   startup, migration or confirmation. Running against a development or hosted
   database requires separately reviewed concrete target/execution scope.
5. Existing saved recipes and old snapshots must stay readable. Historical
   confirmed weeks stay unchanged; no historical ingredient truth is inferred
   from the current source. The architect must define how older drafts obtain
   backfilled ingredients without altering selected recipe identities, revision
   or approvals unexpectedly. Ingredient-only enrichment from stored data during
   explicit finalization is a possible design, but confirmation must perform no
   network effects. No historical finalized-plan backfill is implicitly selected.
6. Keep source links and recipe attribution clear. Verify mobile and desktop UI,
   strict TypeScript validation, family isolation, malformed/oversized input,
   missing metadata, snapshot stability and replacement behavior.

## Acceptance criteria

- Search-result saves and URL-curated saves retain complete available published
  ingredient lines and optional reliable source yield through validated storage.
- Draft generation and accepted replacements preserve their ingredient data;
  confirmed-plan display reads frozen snapshots without source/model calls.
- Confirmed weeks show recipe headings, published ingredient lines, source links,
  optional published yield, and explicit unavailable notices for missing data.
- Later menu changes/deletion and source changes do not alter confirmed lists.
- Explicit existing-menu reprocessing is bounded, resumable and retryable, with
  per-recipe outcomes and preservation of existing recipe/category metadata.
  Repeated runs, failures, source changes, authorization loss and family isolation
  receive meaningful tests; no unattended runtime crawl is introduced.
- Older records remain readable without invented ingredients, historical rewriting
  or confirmation failure. Older draft enrichment has an explicit reviewed
  snapshot/approval policy. Oversized/truncated input is not labeled a complete
  list. Family/admission, revision and synthetic boundaries are preserved.
- Strict TypeScript, relevant regression suites and real mobile/desktop browser
  evidence pass before independent security/code review and human merge gate.

## Current implementation evidence

- `lib/recipes/types.ts:5` defines recipe cards without ingredients or servings.
- `lib/recipes/source.ts:141` reads structured ingredient lines, but line147
  normalizes and truncates them into evidence text. That output cannot be assumed
  to preserve complete line boundaries or the complete published list.
- `lib/recipes/curation.ts:48` verifies a short ingredient excerpt; its returned
  Recipe at line51 discards the observed ingredient content.
- `lib/menu/recipe-metadata.ts:127` selects one associated structured Recipe;
  lines135–136 return card fields without ingredients or yield.
- `lib/menu/store.ts:41` and line138 save/update card metadata only.
- `lib/menu/validation.ts:27` accepts exact card keys, so additive ingredient
  support needs explicit backward-compatible validation rather than a loose
  object pass-through.
- `lib/plans/generate.ts:49` snapshots validated saved recipe cards. Plan
  replacement similarly snapshots a currently eligible saved recipe.
- `lib/plans/store.ts:59` finalizes in an existing guarded transaction without
  source/model effects; preserve that property.

## Boundaries and next stage

The owner resolved list format and PM accepts this intent. Architect
specification/plan and independent peer approval precede implementation under
`org/protocol.md`. Keep all feature artifacts in this folder. Persistence changes
must preserve reviewed migrations, catalog compatibility, grants and old data.
Backfill capability and owned disposable local fixture execution are within
implementation scope. Execution against existing development or hosted data needs
a separate exact target, limits and authorization review;
no development/hosted migration, grant, deployment, push, merge or release is
implied. Human merge/release gates remain intact.

Pantry subtraction, shopping checkboxes, export, aisle grouping, nutrition,
dietary claims, serving controls, unit conversion, automatic ingredient inference,
scheduler changes and unrelated recipe editing are outside this scope.
