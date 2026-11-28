# Existing saved recipe ingredient backfill

Status: implementation/runbook only. No development or hosted database was
migrated or backfilled during this work. All test mutations used owned random
local disposable databases and fixture publisher responses.

## Scope and cutover gates

Obtain separate approval for the exact release SHA, database target and migration
chain, family UUIDs, request budget and each backfill batch before execution on
existing data. Do not assume an existing target has nine migrations: the latest
recorded hosted release has seven identities; later locally merged features add
more. Read the target's actual ledger/catalog and reconcile the complete required
ten-identity chain against the release manifest before proposing migration.
Preserve every existing row, grant, historical migration/hash and ledger entry.

Follow the staging-first release specification and deployment runbook. Validate
the compatible candidate and scoped backfill on isolated staging, obtain owner
scope/gap acceptance, then separately approve Production migration/backfill and
release. Schema change, data reprocessing, deployment and promotion are distinct
authorities. Never deploy an older incompatible runtime as rollback; review a
compatible correction. No automatic startup/migration/confirmation crawl exists.

## Private configuration and dry run

Use Node24 and the exact reviewed source. Set
`INGREDIENTS_OPERATOR_DATABASE_URL` privately in the operator environment. The
CLI never uses `DATABASE_URL` or migration credentials implicitly. Use only the
approved target/role; remote URLs require `sslmode=verify-full`. Do not place the
URL in command arguments, logs, tickets or receipts. The role needs catalog
validation reads and the existing ingredient UPDATE privilege, not new grants.
The real server-only allowlist is loaded from this source; malformed configuration
fails closed. A Google family must have a currently eligible Google member by
allowlist or accepted invitation grant. Synthetic families are excluded.

Dry-run invocation (replace the example UUID only with an approved family):

```sh
node --import tsx scripts/backfill-menu-ingredients.ts --family 00000000-0000-4000-8000-000000000001 --limit 25
```

Dry-run performs bounded read-only candidate enumeration, no publisher fetch or
write. Review `familyId`, `databaseFingerprint`, candidate IDs and `nextAfter`.
The fingerprint hashes normalized host, effective port and database name without
credentials; Neon direct/pooler spelling maps to the same target. Compare it with
the independently reviewed exact target. A fingerprint confirms identity; it
is not authorization to execute.

## Apply and resume

After scoped approval, repeat the dry-run flags with `--apply` and
`--expect-database` set to the reviewed 64-character fingerprint:

```sh
node --import tsx scripts/backfill-menu-ingredients.ts --family 00000000-0000-4000-8000-000000000001 --limit 25 --apply --expect-database REVIEWED_SHA256_FINGERPRINT
```

The placeholder above intentionally fails validation. Batch limit is1..100,
default25. Add `--after APPROVED_LAST_COMPLETED_RECIPE_UUID` to resume ascending
UUID pagination. Each invocation selects only ready saved rows with SQL NULL
ingredients, and skips already enriched recipes. Review each new bounded batch;
there is no implicit all-family/full-database mode or automatic retry.

Only complete bounded source-associated structured ingredient arrays are saved;
published quantities, units, order and reliable yield are preserved. No LLM,
serving scaling or photo request is used. Title, summary, source, category,
overrides, image/time, savedAt, curation tasks and all plan snapshots are preserved.
Admission and row/source/readiness are rechecked before fetch and inside the
common locked write transaction. Concurrent deletion/enrichment/state change
cannot apply stale data. Existing source DNS/TLS/encoding/byte restrictions apply,
serially with a3second source deadline and60second total batch deadline.

## Outcomes, retries and cancellation

JSON receipts expose only UUIDs, fingerprint, counters, bounded outcome enums and
cursor. Keep actual source URLs, emails, HTML, ingredient text and credentials
out of receipts/logs. `available` means committed; `unavailable` means no complete
structured list; `failed` means transport/technical failure; `skipped` means
eligibility or concurrent change. Missing/failed rows remain NULL and retryable.
Run another approved sweep without `--after` to retry remaining NULL rows skipped
by earlier pagination. A later page cursor alone does not retry earlier failures.

SIGINT/SIGTERM abort the batch, stop new dispatch, settle the started fetch and
close the database pool. An aborted batch prints a `stopped:true` receipt with
only its completed outcomes/cursor, then exits nonzero with a generic error.
The shared source lease is held until underlying work settles. Do not claim a
failed/stopped batch completed every candidate. Unexpected errors print no raw
private details. Record actual counts, exit and approved retry decision.

## Plan behavior and verification

New drafts/replacements snapshot saved ingredients. Older drafts fill only
missing/null ingredient lists from ready same-family saved rows during explicit
confirmation; they never fetch at confirmation or change selected recipe metadata,
revision or approvals. A confirmed list is frozen. Existing finalized history is
not rewritten and shows an unavailable notice when original data is absent.
Missing ingredient metadata never blocks confirmation.

Verify approved targets using real member flows: grouped published ingredients,
known yield, unavailable notices, no draft list, stable reload after menu change,
and320/1440 layout. Do not insert persistent synthetic Production data. Existing
history cannot prove that historical ingredients were captured, and a successful
local fixture run is not evidence of hosted backfill or deployment.

Execution receipt: **not performed against existing development/hosted data**.
