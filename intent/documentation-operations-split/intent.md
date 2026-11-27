# Public documentation and private installation operations — intent

- Author: product-manager, from Rafael's request in this chat
- Date: 2026-11-27
- Status: Accepted for Design under the org PM intent gate
- Source request: “work on the following intent, using the ai sdlc org workflow: first reorganize documentation and preserve the private operational evidence;”
- PM review: `org/reviews/intent-documentation-operations-split-001.md`

## Problem and outcome

The application is intended to be reusable by people running their own
installations. Its README and agent instructions currently combine application
setup and constraints with Rafael's Vercel/Neon target identifiers, release
history, installation status and deployment approvals. Maintainer agents still
need those exact operational records and safeguards to prepare future releases.

Separate the reader-facing documentation from the installation's operational
context. Preserve an attributable, versioned local private operations repository
before removing or replacing any installation documentation. This first stage
makes the public documentation understandable and the private handoff usable;
it does not implement provider-independent runtime behavior or certify this
repository as ready for public publication.

## Accepted scope and PM decisions

1. Reorganize the README into an application introduction, concise local quick
   start and links to focused development, configuration and deployment guides.
   General instructions must use placeholders and describe the real Node24,
   PostgreSQL, Google OAuth and recipe-provider requirements. A generic Vercel
   guide may remain public; no specific account, project, database endpoint,
   deployment ID, release approval or changing installation-status narrative
   belongs in the public entry-point guides.
2. Keep public `AGENTS.md` focused on application development conventions and
   security/storage invariants. Provide an explicit maintainer deployment handoff
   that requires agents to read the separately supplied private operations
   repository. Missing operations context must stop installation effects, not
   encourage guessing a target or interpreting an old approval as current.
3. Prepare a separate **local** Git repository at
   `/Users/rafael/projects/meal-planner-operations`, provided that path is absent;
   if it exists, inspect and preserve it rather than overwriting or reinitializing
   it. No GitHub remote creation, visibility change, publication or push is
   authorized. Do not falsely describe a local repository as access-controlled
   by a private GitHub remote. Use restrictive local permissions for its files.
4. Preserve existing operational evidence before any source removal. Design must
   define an explicit source inventory, source application commit and path mapping,
   copied-byte hashes, exclusion policy and verification. Keep historical records
   immutable within the preserved snapshot, with their original relative paths
   so linked evidence can be followed. Include supporting structured evidence and
   attachments needed by the selected records, not Markdown prose alone. Preserve
   the original hash-chained gate ledger and org messages/history rather than
   rewriting their contents to fit the new structure.
5. The operations repository needs a clear `AGENTS.md`, installation overview,
   current staging/Production/migration/recovery entry points and a release-record
   convention linking exact application source and operations revision. Preserve
   existing staging-first validation, target checking, schema/data preservation,
   credential isolation, paid-feature limits, named verification gaps and human
   merge/release/hosted-operation gates. Historical approvals remain evidence of
   completed scope, never standing deployment authority. State conflicting/stale
   observations as historical; do not invent live target checks or repair them by
   unsupported inference.
6. Reconcile public links affected by rewritten entry points or moved current
   runbooks. Do not silently remove the broader workflow audit trail, shared
   feature specifications or embedded archived source trees. Architecture must
   inventory these retained categories and clearly report that historical
   installation references remain in tracked files and Git history. This is a
   bounded first-stage documentation split, not a claim of complete removal of
   installation metadata from the public repository.
7. Preserve `intent/postgresql-persistence/hosted-resources.json` at its current
   path and with unchanged contents in this stage: operator scripts and strict
   verification tests import/read it. Likewise keep runtime code, existing
   `vercel.json`, security boundaries and deployment behavior unchanged. Document
   those installation bindings as portability limitations for later work; do not
   replace real target guards with placeholders or enable alternative targets.
8. Never copy credentials, ignored local state or browser/session handoffs into
   either committed documentation set. Existing `.env.local`, `.data/`, `.vercel/`
   and secret-store contents stay outside this migration. Configuration examples
   must retain placeholders only; use credential names or approved secret-store
   references rather than values. File inventories must not print secret content.

These are bounded interpretations of the owner's prior two-repository discussion
and request for its first stage. They introduce no deployment or publication
authority. If preservation requires changing functional consumers or a broader
privacy/history cleanup, stop that portion and escalate rather than expanding scope.

## Grounding and inventory requirements

- `README.md` has installation-specific Vercel deployment, hosted scheduler and
  Neon configuration sections, as well as old deployment-status text near its top.
- `AGENTS.md` carries completed hosted authorities, installation-specific records
  and future release gates; all safety-relevant meaning must survive the split.
- `intent/vercel-deployment/`, `intent/vercel-candidate-validation/` and
  `intent/staging-first-release/` hold current/historical process material.
- `intent/postgresql-persistence/`, `intent/agent-deployment-verification/`,
  `intent/weekly-plan-scheduler/`, `intent/dependency-aware-migrations/`,
  `intent/saved-recipe-menu/` and `intent/t-rex-refinements/` mix shared design,
  installation release records, authorizations and structured evidence. Classify
  contents individually or preserve complete attributed evidence trees; do not
  assume each folder is exclusively private or generic.
- `org/reviews/`, `org/messages/`, `org/loop/`, `org/memory/`, `org/archive/`,
  `org/archives/`, `org/merge/`, `org/status.yaml`, `gates/ledger.jsonl` and
  `workflow-graph.yaml` contain audit links/history or snapshots. The architect
  must define preservation coverage and intentionally retained references.
- `scripts/postgres-hosted.ts` reads the hosted resource manifest;
  `scripts/verification-access.ts` and `tests/verification/operator-cli.test.ts`
  import it; `tests/verification/server.ts` copies it into its owned test server.
- `lib/plans/scheduler.ts` and `lib/verification/target.ts` contain fixed
  installation origins/project checks. Vercel lifecycle imports also remain in
  runtime code. Documentation changes alone cannot establish broad portability.

## Acceptance criteria

- A new reader can follow public setup/configuration/deployment documentation
  without adopting Rafael's resource identifiers or interpreting installation
  history as setup instructions. Supported behavior and known limitations are
  explicit, with working relative links for the current guides.
- A maintainer agent with both checkouts can identify the application source,
  exact installation instructions, current versus historical evidence and the
  required approval sequence. Without private operations context it fails closed
  before any installation effect. No secret values appear in examples or reports.
- Every removed/replaced installation record has a verified preservation mapping
  into the committed local operations repository. Hash checks and evidence-link
  coverage are recorded; original audit/ledger bytes are preserved.
- A finite inventory states what moved, what was copied for preservation, what
  remains public for functional/audit reasons, and what is deferred. It does not
  claim complete publication sanitization or erasure from Git history.
- Runtime files, functional target manifests, migrations, grants and deployment
  configuration remain unchanged; no hosted access, migration, deployment,
  publication, push, history rewrite or merge occurs under this request.
- Verification covers copied hashes, affected documentation links, tracked-file
  boundaries, placeholder-only examples, zero staged secret findings, relevant
  workflow regression/check commands, and required repository checks with actual
  results. Independent design/plan, security and final reviews clear before the
  human merge gate.

## Out of scope and handoff

Proceed to architect specification and implementation plan, independent peer
review, documentation implementation and verification, security review and final
review under `org/protocol.md`. The orchestrator records each bounded loop turn.

Provider portability code changes, arbitrary hosted-target configuration,
Docker infrastructure, authentication changes, schema/data changes, credential
rotation, external-account creation, GitHub repository creation/publication,
whole-history sanitization and rewriting, merge and release are separate work.
