# Maintainer operations and two-repository workflow

The public application repository describes development, configuration and reusable
deployment requirements. A separately supplied local operations Git repository
contains the maintained instructions and recorded targets for the maintainer's
installation. There is no automatic credential synchronization or deployment.

For example, a maintainer can work with sibling checkouts:

```text
projects/
  meal-planner/
  meal-planner-operations/
```

This layout does not automatically load instructions, grant access, establish a
GitHub-private remote or authorize effects. The operator explicitly supplies the
operations checkout and revision to the agent. It must read both roots' `AGENTS.md`
files, the installation map and the relevant maintained runbooks before acting.

## Feature to release

1. Develop/test/review the feature in the application repo using its active
   intent/spec/plan and org workflow. Ordinary local development can proceed
   without private installation context.
2. If configuration/migrations/operations requirements change, update generic
   application docs and prepare the installation-specific operations change.
   No migration or deployment is implied by those edits.
3. Obtain human merge approval; identify the full clean application release SHA.
4. Supply both clean checkouts and pin a pre-release operations revision containing
   the reviewed procedure. Verify exact targets/configuration/catalog under scope;
   never infer a resource from historical prose or use a newer audit HEAD implicitly.
5. Follow private staging instructions, record exact-source/profile evidence and
   actual named gaps, then obtain owner acceptance. Hosted migrations/grants,
   synthetic issuance, paid-provider coverage and configuration need their own scope.
6. Obtain separate current Production authority, build the distinct Production
   candidate, inspect/persist required evidence and manually promote as authorized.
   Preview validation is not Production approval and Preview is not promoted.
7. Append actual release results in a later operations commit: source/revision,
   configuration/profile, target/deployment, approvals, migration state, health,
   observation gaps and compatible recovery. Results cannot attest their own commit
   hash; refer to the pre-release operations revision and record later result commit.

If private context is missing, contradictory or drifted, stop before installation
configuration, hosted access/data issuance, migration/grant, deployment or recovery
effects. Ask the owner to supply/reconcile it; do not guess or fall back to
Production. Old approvals confer no standing authority; expired approvals do not
permit another attempt. Credentials stay in private files/secret storage, never
in either repository or chat. Preserve schema/data and immutable audit history.

## Current separation limits

The first-stage split reorganizes current public entry points and preserves a
complete fixed-source snapshot in the local operations repo. Historical `intent/`,
`org/`, `gates/`, embedded snapshots and Git history remain here unchanged. Functional
resource manifests and fixed-target runtime/operator tooling also remain. They
still contain installation metadata and dated approvals; they are not the active
release entry point and do not make new effects authorized.

See the [inventory and deferred work](../intent/documentation-operations-split/inventory.md)
and [preservation receipt](../intent/documentation-operations-split/preservation-receipt.json).
This is not a publication-sanitization/history-cleanup certification. Runtime
portability is separate; [self-hosting limits](deployment/self-hosting.md#current-portability-limits)
remain explicit. No remote creation, publication, push, merge or release is included.
