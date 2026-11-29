# Independent design review — recipe search ingredient gate

- Reviewer: reviewer, independent of PM and architect
- Date: 2026-11-28
- Reviewed source: `f767a11`
- Artifacts: accepted feature intent and sibling `spec.md` / `plan.md`
- Verdict: **Approved for local implementation**; no blocking findings or nits
- Authority: org peer spec/plan gate only; human merge/release remain separate

## Bugs and compatibility

The proposed effect guard belongs at `lib/menu/store.ts:44–52`, where the
snapshot save currently parses before opening its guarded transaction. Requiring
its parsed list before that transaction rejects new and duplicate-source
requests without touching rows (spec lines53–61). The shared parser already
rejects malformed present lists; retaining its absent/null historical contract
avoids breaking row reads and snapshots. The separate URL path calls the private
insert helper directly (`lib/menu/store.ts:75–84`), so this narrow guard leaves
URL curation operational without adding exceptions or persistence changes.

The UI contract gives known saved state priority over unavailable ingredients,
keeps source links/results, and requires both native disabled presentation and a
handler guard (spec lines28–44). This covers checking/error membership states
without inventing another component state. The visible reason and stable
accessible description are explicit, as are 320/1440 Chrome checks and absence
of outbound save requests (spec lines85–94).

## Security and performance

The design reuses complete-list bounds from `lib/recipes/ingredients.ts:10–13`
and the existing sanitized 400 contract. It preserves handler authentication,
family membership rechecks, exact menu routing, parameterized SQL and transaction
boundaries (spec lines63–74). It honestly retains the reviewed browser snapshot
trust boundary rather than claiming source provenance from shape validation
(spec lines18–21). No added network work, model requests, dependencies, schema
changes, hosted operations or background work are required.

## Compliance and implementation readiness

The two application files and affected fixture paths are explicit. Tests-first
store/HTTP coverage includes zero-write rejection, malformed/null/absent lists,
valid null-yield success, duplicate behavior and historical compatibility (plan
lines61–75). Historical ingredient/backfill tests must keep unavailable data
through owned fixture SQL rather than erasing their original meaning. Browser
fixtures and regression suites are named; required build/lint/typecheck,
secret/workflow checks and isolated cleanup are retained (plan lines76–123).

The main implementation risk is preserving the meaning of historical fixtures
while supplying ingredients to newly valid saves. The plan addresses that risk
and does not need a scope amendment. No production implementation exists at
this review; application test or browser success is not claimed. Validation was
source/artifact review and `git diff --check`; staged secret scan accompanies
this review commit.
