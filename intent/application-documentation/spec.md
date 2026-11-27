# Application-only documentation — specification

- Author: architect
- Date: 2026-11-27
- Status: Approved
- Independent review: sibling `design-review.md`
- Input: sibling `intent.md`

## Public documentation contract

README introduces the app, lists actual requirements and quick start, links focused
application guides and license, and states only factual portability limits.
`AGENTS.md` retains development commands, strict/test-language rules, authentication,
family/menu/search/storage invariants, generated Next.js rules and generic human
merge/release gates. `CLAUDE.md` points to those shared rules. None refers to an
installed environment or release history.

Retain `docs/{development,configuration,features}.md` and
`docs/deployment/{self-hosting,vercel}.md` as generic guides. Remove the maintainer
handoff guide. Replace its links with useful setup/configuration/release guidance
in the retained deployment guides, not an installation-context pointer.
Explain Node/PostgreSQL/auth/provider/secrets/deadline requirements and current
fixed-target feature limitations without naming any installed target. Do not
claim the cleanup changes runtime configurability or certifies every hosting platform.
`.env.example` comments must be generic and its current assignment names/values
must remain unchanged.

Add `docs/architecture.md` as a current application reference covering auth and
admission, family scope, PostgreSQL migration compatibility, search/curation bounds,
menu snapshots, plan composition/suggestions and server-only configuration. Draw
facts from current source/tests rather than stale planning statuses. Preserve
important public storage compatibility and URL/Host/session invariants from old
agent/spec prose. This replaces reliance on historical spec/plan/release documents.

## Historical records removal and retained artifacts

Remove old org record trees in full: `org/archive/`, `org/archives/`, `org/merge/`,
`org/loop/archive/`; remove historical files inside `org/messages/`, `org/reviews/`
and `org/intake/{forms,email,github}/` while retaining only generic README scaffolds
where present. Remove `org/memory/events.jsonl`, old `org/memory/context.md`,
`org/loop/history.jsonl` and old loop state. Replace current workflow status/config/
graph/context with neutral state for this application-documentation task only;
never carry historical assignments, evidence links or target identifiers forward.

Remove the entire historical `gates/ledger.jsonl` file. Do not filter its rows,
recompute hashes or turn old releases into new authority. Retain generic ledger
instructions and hooks; an absent ledger must continue to fail closed until a
future valid approval is recorded. No existing approval is recreated by this work.

Retain generic org machinery: `org/org-chart.yaml`, `org/protocol.md`, `org/roles/*.md`,
`org/intake/{README.md,config.json}`, `org/loop/README.md`, `org/memory/README.md`,
`org/messages/README.md` and `org/reviews/README.md` when present. Generic template
examples may use placeholders, never existing resources or old record IDs.
Retain scripts/hooks/tests/configuration without weakening checks. Neutral new
workflow artifacts are permitted only for the current task and must comply with
this same application-only documentation rule.

Remove all old `intent/` tracked records except this explicit retention list:

- `intent/README.md` — generic feature convention, with examples repaired if needed.
- `intent/t-rex-runner/provenance.md` — source/license mapping; remove stale status or
  personal request wording if present while preserving upstream authors, pins,
  copyright/license text, hashes and actual adaptation facts.
- `intent/postgresql-persistence/hosted-resources.json` — functional JSON imported
  by operator helpers and strict tests; unchanged in this documentation scope.
- `intent/agent-deployment-verification/hosted-browser.ts`
- `intent/agent-deployment-verification/hosted-browser.test.ts`
- `intent/agent-deployment-verification/hosted-browser-keyboard.test.ts`
- `intent/application-documentation/{intent,spec,plan,design-review}.md` and any neutral
  application-only verification record produced for this task.

The three TypeScript files are executable helpers/tests, not operational prose;
keep them and their test coverage unchanged. Other application source, tests,
migration SQL, third-party notices/assets and functional manifests stay unchanged.
Old specifications are not runtime inputs; their useful current contracts belong
in architecture/configuration/agent guidance, not unreviewed historical assertions.

## Link, exposure and verification requirements

Repair incoming references in README, AGENTS, CLAUDE, retained guides, neutral org
README examples and generic graph/config. All retained Markdown links to local
files/heading fragments must resolve. Source-provenance links to retained code,
licenses and upstream sources remain intact. Do not add a stub that says removed
material moved elsewhere, an installation path, a preservation receipt or
an installation-specific audit report.

Check all retained Markdown for actual project/team/deployment/database identifiers,
installed domains, owner-specific filesystem paths, installation handoff
references and historical approval/current-state claims. A generic word such as
Production, Vercel or PostgreSQL is not itself a violation; its use must describe
reusable behavior or guidance. Do not redact runtime constants or functional
manifest values as a shortcut for passing a documentation scan.

Before deleting records, confirm the complete original and latest staged content
has been safely preserved under the owner's prior evidence-preservation direction;
record preservation methodology outside application documentation. This prerequisite
must not result in a public pointer or receipt. Preserve staged `.gitignore`,
`lib/verification/build-manifest.ts` and
`tests/verification/build-manifest-permissions.test.ts` changes; deletion of the old
plan must not lose its staged permissions-amendment evidence.

Run complete retained-document local link/fragment checks, documentation exposure
scan with contextual review, diff/secret checks, workflow regressions, lint,
typecheck and build. Recheck the separately staged permissions regression test.
Compare functional source/configuration against the pre-cleanup state to prove
this cleanup adds no runtime change. New browser/hosted/provider success cannot
be claimed for a documentation-only change. Independent review must clear before
human merge; no deployment or publication follows automatically.
