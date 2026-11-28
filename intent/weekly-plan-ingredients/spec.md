# Confirmed weekly plan ingredients — specification V1

- Author: architect
- Date: 2026-11-27
- Status: Approved
- Independent review: `org/reviews/design-weekly-plan-ingredients-001.md` (source `d0adba0`, review `2a44845`)
- Grant amendment review: `org/reviews/design-weekly-plan-ingredients-grants-001.md` (source `40db2a7`, review `315cdcb`)
- Inputs: accepted sibling intent, owner grouped-list choice, owner existing-database reprocessing requirement (PM amendment `bd7ba94`)
- Scope: one ingredients capability across ingestion, saved storage, explicit backfill and confirmed-plan display. Human merge/release gates remain separate.

## Outcome and design decision

Persist source-associated published ingredient lines while curating each recipe.
Snapshot them with selected meals and render them grouped by recipe after explicit
week confirmation. Confirmation performs database work only; it never fetches a
recipe or invokes a model. An explicit operator backfill enriches older saved
recipes before they are needed. Keeping extraction at curation makes repeated
planning independent of source availability and avoids per-week paid processing.

Use the current Node24, Next16.4.6 App Router, TypeScript strict checking, native
bound pg queries and reviewed native migration system. No dependency is added.
Installed Next guides read: `node_modules/next/dist/docs/01-app/01-getting-started/05-server-and-client-components.md`
and `15-route-handlers.md`. Keep existing Server page/Client controls boundaries;
this is static conditional content with no new state, route or auth exception.

## Data contract and complete-list bounds

Add the following browser-safe domain contract (names are deliberate):

```ts
export type IngredientList = { lines: string[]; yield: string | null };
// Additive to Recipe; absent is historical and null means unavailable.
ingredientList?: IngredientList | null;
```

`lib/recipes/ingredients.ts` owns pure extraction/validation and shared bounds.
An available list has exactly `lines` and `yield`, 1..100 nonempty ingredient
lines, each at most500 UTF-16 code units, and at most8192 UTF-8 bytes for the
canonical `JSON.stringify` of the whole list. Yield is null or a nonempty string
of at most160 code units, meaning the source's published yield, not family size.
Text must be well-formed Unicode without forbidden controls (same policy as
saved recipes). Bound checks reject whole lists; do not slice/drop/clip excess
lines and then call the result complete. Do not deduplicate lines: separate
components may intentionally repeat an ingredient. Preserve published quantities,
units, optional/to-taste wording and order. Whitespace/entity/HTML normalization
is permissible; arithmetic, unit conversion and ingredient inference are not.
Use TextEncoder or equivalent browser-safe byte counting in shared validation.

The extractor accepts only a complete structured `recipeIngredient` array of
strings from the single associated Recipe already selected by the ingestion
path. Reject mixed arrays, missing/blank/invalid entries, overlong fields or an
oversize aggregate as unavailable. Sanitize each full string as inert plain text
without truncation or dropping invalid entries. A non-array ingredient string or
HTML-only ingredient section is unavailable in V1: existing search evidence may
still validate that recipe, but cannot establish reliable full line boundaries.
Read `recipeYield` only when it is one reliable bounded source string (a single
string element array may be unwrapped); ambiguous/nonstring yield becomes null
without discarding otherwise valid ingredients. No guessed serving count.

Ingredient text is the narrowly requested, user-visible recipe data. It may be
returned and persisted in the same way as a recipe title/summary. This does not
permit persistence/logging of queries, raw page HTML, model prompts/responses,
method evidence, verification excerpts or credentials. The short ingredient
excerpt remains private verification evidence, never a stored ingredient list.

`parseMenuRecipe` remains exact: only current required keys and independently
optional `category` and `ingredientList` are allowed. Absence remains readable;
explicit null is valid; malformed present objects fail closed. Preserve list data
through `parseSavedMenuEntry` canonical equality checks and all snapshot parsers.
Keep existing old fixture and historical adapter compatibility; no requirement to
change the historical OpenAI adapter to synthesize a list.

Keep menu-save body limit16384 bytes, five-second total deadline and all other
body modes unchanged. Exact-save parsing permits the one additive optional key.
The8192-byte serialized ingredient payload plus existing bounded recipe fields
fits the16384-byte contract; add a worst-case escaped/Unicode save test rather
than relying on character counts. Menu pages can now carry50 bounded lists:
raise only the swap picker's bounded read limit from512KiB to1MiB, retaining
actual-byte accounting, UTF-8 validation, cancellation and12second deadline.
Document/test worst-case page serialization below1MiB; do not remove its bound.

## Ingestion and saved recipe persistence

Brave source extraction retains a separate `ingredientList` value from the same
already-associated, single Recipe node. Existing normalized/truncated `ingredients`
string remains evidence for model input; never derive the full list from it.
`curateRecipe` copies the deterministic list only after current acceptance,
title and excerpt validation succeeds. Do not request additional model output,
change provider budgets or fetch photos/pages again. HTML-only accepted recipes
have unavailable ingredient lists. Collections and conflicting/ambiguous source
Recipe nodes must not provide ingredient data.

Direct URL metadata import extracts from the same uniquely associated Recipe node
used for its title/metadata. Keep current source identity and bounded JSON-LD
traversal rules. Tests cover multiple Recipe nodes, graph/root arrays, nested
objects and unrelated declared identities; never choose a list from another node
just because it contains ingredients. `completeMenuRecipeCuration` writes the list
in its existing generation/lease/admission-checked locked transaction and retains
category override behavior. Missing ingredients do not make an otherwise ready
recipe unready.

Add nullable `menu_recipes.ingredient_list jsonb`, no default other than SQL NULL.
Every saved recipe read and recipe projection used by generation/suggestions/
acceptance selects `ingredient_list AS "ingredientList"`; strict row validation
requires the new database column and validates its value. Snapshot-save insertion
and curation completion persist validated objects as bound JSON. Category updates
and existing removal semantics do not affect ingredients. Existing duplicate
snapshot saves retain existing idempotence and do not become a hidden refresh.

## Migration and runtime compatibility

Append native identity `53171c2f-ee6d-4622-83d8-f0c8165367d7`, file
`drizzle/postgresql/53171c2f-ee6d-4622-83d8-f0c8165367d7.sql`, depending on
`80fd3d65-d202-462b-883d-6adc2eb565be`. Acquire the common advisory lock before
DDL. Add the nullable column and named constraint
`menu_recipe_ingredient_list_valid`: NULL or a JSON object whose text has at
most12288 UTF-8 bytes. Application validation supplies the stricter exact
shape/line/text limits; malformed stored values fail closed on reads. The DB
bound safely contains JSONB formatting overhead for a valid8192-byte payload.
No data backfill runs in SQL, no new function/trigger, no TEMP grant and no old
migration/hash/journal/profile rewrite.

Append descriptor/hash, required identity and one full ten-identity profile to
compatibility.json. Derive the actual profile with exported `catalogSignature`
on an owned disposable PostgreSQL fixture upgraded from the nine-identity
profile; do not guess pg-rendered constraint strings. Copy every prior reviewed
grant unchanged, then add only `"menu_recipes.ingredient_list": ["UPDATE"]` to the
new ten-identity profile. Existing table grants are SELECT/INSERT/DELETE;
UPDATE is column-specific and does not automatically cover the new column.
The existing explicit `applyRuntimeGrants` tool applies this narrow grant; no
GRANT is added to migration SQL and no validator relaxation is needed. Preserve
every historical profile/grant. Verify restricted runtime SELECT/INSERT and the
new ingredient-column UPDATE, while UPDATE(id/family_id/source_url/saved_at),
table-wide UPDATE, DDL and TEMP remain denied. See sibling `grant-amendment.md`
for evidence and independent-review gate before this correction is implemented.
Fresh and upgrade fixtures must pass, repeated migration is idempotent, existing
menu fields/curation state, plans, approvals, suggestions and old ledger entries
remain identical, and old/new runtime compatibility rejects incomplete/ahead
catalogs. Preserve historical upgrade tests by excluding this descendant when
constructing their older manifests.

No development/hosted migration is executed in implementation. A future cutover
needs separately reviewed migration authority and a compatible release; an older
nine-identity runtime is unsafe against the new schema. There is no destructive
rollback, ledger rewrite or schema/data restore implied by this feature.

## Plan snapshots, older drafts and finalization

New draft generation and accepted replacements snapshot saved ingredient data in
the existing meal JSON. Suggestion snapshots also preserve the field; accepting a
suggestion still uses the current eligible same-family saved recipe, with existing
category/race/uniqueness/revision checks.

For older drafts only, explicit `finalize` fills missing/null ingredientList
values from ready saved recipes with exactly matching sourceUrl in the same
family, inside the current locked transaction and after current member/admission,
revision and finalization checks. Use one bounded query for at most8 sources.
Copy only ingredientList; preserve title, sourceUrl, category, image, summary,
time, order and every nonnull existing snapshot list. If no ready matching saved
list exists, retain unavailable. Never replace a selected recipe, require new
approvals or increment revision for this ingredient-only metadata enrichment.
This policy is explicit because prior approvals selected meals, not a serving
calculation or an ingredient edit. Do not mutate a snapshot during GET/HEAD/read.
No network is permitted inside finalization; missing ingredients never block it.
Write enriched `meals` atomically with status/finalizedAt and close pending
suggestions in the same transaction. Any error rolls everything back.

Existing finalized weeks remain unchanged and do not look up current menu data.
They show unavailable notices if their historical snapshots lack ingredients.
Later menu backfill/change/deletion cannot change a confirmed list. Legacy
finalized duplicate-recipe display retains existing unique-recipe behavior.
Verification principals retain existing approve/suggest/read limits: never grant
finalize, curation or backfill authority to synthetic identities.

## Existing-menu operator backfill

Provide a server-only library `lib/menu/ingredient-backfill.ts` plus a thin
`scripts/backfill-menu-ingredients.ts` CLI. It is a deliberate operator action,
never imported by runtime routes, scheduler, startup, migration or session reads.
The CLI uses `INGREDIENTS_OPERATOR_DATABASE_URL` only, validates the standard
connection/TLS rules and opens the catalog-verified database with ownerTooling.
No runtime environment switch or forged Google principal grants operator power.

Require one explicit `--family <uuid>` per invocation; `--limit <1..100>` defaults
to25, optional `--after <uuid>` is an exclusive stable keyset cursor. Default is
read-only dry-run: enumerate missing-list ready saves for that Google family and
report candidate IDs/count, target fingerprint and next cursor, without fetching
or writing. `--apply --expect-database <sha256>` is required to fetch/write;
compute the fingerprint from normalized host, effective port and database name
without credentials (normalize Neon pooler spelling consistently). Reject unknown,
duplicate or malformed flags. Require a non-synthetic family with a currently
eligible Google member under the real server-only allowed-email configuration or
invitation grant; malformed allowlist fails closed. No all-families implicit mode.
Reviewed database-wide work consists of explicitly scoped family invocations.

Process a stable ascending ID page of only ready recipes with SQL NULL list.
Each source fetch uses existing strict pinned-HTTPS transport, no redirect/proxy/
credentials,3second page deadline, byte/encoding/DNS bounds and shared source
lease; process serially under a60second overall abort signal. No model/photo
requests or automatic retry. Reuse the same source-associated structured metadata
extraction used for normal URL curation. Before each fetch recheck family admission
and current row eligibility; after fetch, in a common locked transaction, recheck
admission, id/family/source equality, ready curation state and still-NULL list.
Only write `ingredient_list` when a valid available list exists. Preserve existing
recipe fields, category overrides, savedAt, curation tasks and all plans. Do not
turn a failed extraction into successful completeness or erase an existing list.
A concurrent delete/enrichment/state change yields skipped, not a stale update.

Per-recipe outcomes: available (committed), unavailable (supported attempt had no
complete list), failed (transport/technical), skipped (eligibility/concurrent
change). Do not persist unavailable placeholders that prevent retry. A repeated
run skips already enriched recipes; resetting/omitting `--after` retries remaining
NULL rows, while supplying last completed cursor resumes later rows. Expose an
honest `nextAfter`, attempted count and totals. If aborted, stop dispatch, settle
started work, report only completed cursor and stop; never swallow parent abort.
No indefinite queue, unbounded batch or background task registration.

Output contains only family/recipe UUIDs, bounded enum outcomes, counts, cursor and
safe target fingerprint. Never print URLs, emails, credentials, HTML, ingredients
or raw errors. Generic failure text only. Tests use fixture transport and owned
random databases, not real recipe/provider requests. The backfill runbook records
exact target/families/limits, dry-run review, actual outcomes and retry procedure.
Execution against existing development/hosted data is separately authorized; this
feature builds and locally tests the capability only.

## Confirmed-plan presentation

After confirmation, render a section headed **Ingredients** after the existing
meal groups. Include a short note: published quantities; no serving adjustment.
For every displayed planned recipe in existing snapshot order, show a linked
recipe heading, **Published yield: …** only when known, and an unordered list of
its ingredient lines. When unavailable show **Ingredients unavailable for this
recipe. Open the recipe to check.** with its normal source link. Keep unavailable
recipes visible alongside available ones; no misleading empty complete list.

Render only for `plan.status === 'final'`, including historical confirmed history;
never for a draft/past unconfirmed draft. Use semantic h2/h3 headings, plain escaped
text, `wrap-anywhere`, existing neutral/emerald styling, no new controls/state,
no checkboxes/export/shopping aggregation. Keep category groups, original action
indices, thumbnails and swap dialog behavior unchanged. Confirmation success
refresh exposes the section using the stored final snapshot.

## Verification and boundaries

New strict TS tests cover complete/missing/malformed/oversize structured lists,
Unicode/escaping, safe source association, both ingestion paths, exact legacy
contracts and response bounds. Real PostgreSQL tests cover bound JSON storage,
upgrade preservation, backfill limit/cursor/retry/abort/concurrent changes/current
admission and metadata preservation; plan generation/swap/finalization/read
snapshot invariants including old draft enrichment and old final non-enrichment.
HTTP tests verify guarded save/list/finalize and unchanged synthetic/foreign-family
boundaries. No provider calls occur at finalization or backfill model processing.
Real Chrome320/1440 verifies draft absence, explicit confirmation, grouped published
lines/yield, unavailable historical recipes, hostile-text escaping and no overflow;
inspect screenshots. Run all commands in sibling plan and independent security
and code reviews before reporting complete.

Always preserve strict checks, existing regressions and safe transport. Ask for
exact existing-database migration/backfill execution and human merge/release
scope separately. Never deploy, migrate dev/hosted, change admission, alter
scheduler configuration, combine quantities or fabricate ingredients here.
