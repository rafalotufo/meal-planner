# Security review — recipe search ingredient gate

- Reviewer: security-researcher, independent of implementation
- Date: 2026-11-28 (America/Toronto)
- Reviewed implementation: `1d291d7`; verification evidence: `91a9448`
- Inputs: accepted sibling intent, approved specification and plan, `REVIEW.md`
- Verdict: **Approved for local implementation scope; no findings.** Human merge and release gates remain separate.

## Threat model and security assessment

Assets are family menu integrity, current admission/session authority, and private
provider/configuration data. The untrusted boundary remains the browser-submitted
recipe snapshot. Relevant abuse cases are bypassing the disabled action, omitting
or forging malformed ingredients, using an existing source to bypass validation,
cross-family writes, oversized input, and error/content disclosure.

The snapshot-save gate is enforced by the server, independently of the UI.
`lib/menu/store.ts:44–51` first parses the complete recipe and rejects a missing
or null parsed ingredient list before opening a transaction or looking up a
duplicate. Thus unavailable new and existing sources cannot insert or change
metadata. The parser validates present nonnull lists through the existing exact
shape, text, line/count and 8192-byte bounds
(`lib/menu/validation.ts:24–42`, `lib/recipes/ingredients.ts:6–13`); no permissive
alternate ingredient parser or partial-list fallback was added.

Request authority and family ownership are unchanged. Exact POST dispatch still
uses the current menu authority, family and identity checks, then the bounded
Origin/content-type/exact-key body parser before the save effect
(`lib/menu/http.ts:21–57`, `app/api/menu/route.ts:30–59`,
`lib/menu/body.ts:5–34`). Valid saves still derive the family from current
membership inside their existing transaction and use bound SQL
(`lib/menu/store.ts:39–51`). Rejections retain sanitized client errors and private
security headers. No auth policy, token binding, cookie, Proxy, grant, migration,
dependency, network transport, log or provider-persistence change is present.

The UI derives availability with the shared validator, guards its handler before
constructing a request, and disables unavailable actions while retaining visible
escaped text and a `useId` description association
(`app/menu/save-recipe-button.tsx:10–19,30–39`). Known saved state has priority,
so historical records remain truthful. Generic parsing and direct URL ingestion
remain separate and unchanged (`lib/menu/validation.ts:24–42`,
`lib/menu/store.ts:75–84`). Owned historical/backfill fixture SQL recreates null
ingredients rather than deleting their compatibility assertions.

The accepted snapshot boundary validates structure, not cryptographic source
provenance. This limitation is explicitly retained by the approved specification;
the change adds no remote verification claim or new trust in model output.

## Bugs, compliance and verification

The two application changes match the approved manifest and requested outcome.
New store coverage checks omitted/null/empty/malformed/overlong/overcount/oversize
lists against both new and duplicate sources and compares complete rows after
each rejection (`tests/menu/store.test.ts:13–40`). Protected HTTP coverage checks
sanitized 400 responses, headers and unchanged rows (`tests/menu/http.test.ts:58–79`).
The browser regression also covers checking/failed lookup, zero blocked save
requests, valid null-yield saving and historical saved precedence
(`tests/menu/browser.ts:241–281`).

Independent mutation check: temporarily weakening the new guard to the previous
`if (!recipe)` made the focused new store regression fail with **Missing expected
rejection** (exit1, 0/1 pass). Restoring the exact source made it pass (exit0,
1/1 pass). Both used only the existing owned disposable local database fixture.
The source was restored in `finally`, with identical SHA256
`d35b7e8b472206817ce144e29a43f612fbc712310e0bc8454de9c47ffe7f8a53`;
`git diff -- lib/menu/store.ts` is empty.

The implementation's committed evidence records 456 passing Node tests, seven
Python tests, five real Chrome harnesses, lint/typecheck/build and inspected
320/1440 screenshots. Those broad checks were reviewed, not rerun for this
security pass. `git diff --check` passed. The skill's supplemental external
security-checklist reference was absent at its relative path and no replacement
was found in installed skill roots; the complete inline security controls and
repository review standards above were applied directly.

No blocking or nonblocking findings. No merge, release or hosted operation was
performed or authorized by this review.
