# Application-only documentation — intent

- Author: architect, capturing the owner's revised scope for PM review
- Date: 2026-11-27
- Status: Accepted for Design under the org PM intent gate
- PM review: sibling `design-review.md`

## Problem and outcome

The repository contains historical release records, environment-specific
instructions and embedded source/evidence archives. These distract from the application and imply that
its documentation depends on a particular installed environment.

Keep this repository focused on application behavior, development, architecture,
configuration and generic deployment guidance. Remove environment-specific
operational documentation and installation handoffs from every tracked
documentation surface, including agent instructions and
workflow artifacts. This supersedes earlier limits that retained those records
in the application tree.

## Scope

- Rewrite current README/agent/guides so they describe the application and reusable
  deployment requirements only. Remove installation handoffs and historical
  release/source/target/approval narratives.
- Remove historical org records, embedded archives, installation evidence and old
  feature planning/release records; retain neutral workflow machinery/templates.
- Preserve useful application contracts in current generic architecture guidance
  and retain source/license provenance. Repair all links in retained Markdown.
- Keep functional target manifests and runtime/security behavior unchanged. Do not
  claim arbitrary-host support for features that still have fixed target guards.
- Preserve the already staged local-config ignore and generated-policy permission
  changes, including their regression test. This cleanup must not overwrite them.

## Acceptance

Every retained Markdown document is about the application, reusable development
workflow or generic deployment. No installed project/domain/database/deployment
identifier, historical release approval, installation handoff or
preservation receipt remains in tracked documentation. Required code imports and
license/source provenance remain valid. All retained local Markdown links resolve.
Runtime/package/migration/deployment configuration is unchanged except the
separately staged permissions fix. Strict checks and applicable regressions pass;
independent review precedes the human merge gate.

## Boundaries

No Git history rewriting, publication, remote creation/push, hosted access,
configuration, migration, grants, data import/deletion or deployment. Historical
commits are not altered by cleaning the current tree. Any runtime portability
change or relocation of functional configuration requires separate scope.
