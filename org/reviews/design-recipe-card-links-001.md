# Independent design review — recipe card source links

- Reviewer: reviewer (independent design_reviewer agent); date: 2026-11-29
- Reviewed: accepted sibling intent, draft spec/plan and current shared RecipeCard
- Verdict: **Approved for local implementation. No blocking findings.**
- Authority: org peer design/plan gate only; human merge/release gates remain.

## Evidence and findings

Bugs: `app/recipe-card.tsx:11–22` owns the image and failed/missing-photo
placeholder, while line25 owns the heading and lines31–36 own the existing source
anchor. Replacing only that container and wrapping the title preserves the current
fallback state and heading. The named image anchor remains useful without an img.
The proposed inset focus outline addresses article overflow clipping at line10;
real Chrome focus/screenshots must confirm its visibility with the loaded image.

Security: both proposed native anchors preserve the currently validated source URL,
`target="_blank"` and `rel="noopener noreferrer"` (spec15). The change adds no URL
fetching, admission or persistence path. Children stay outside links (spec16),
preventing nested save/category/remove controls and accidental source activation.

Compliance: spec7–25 and plan19–42 directly cover the requested two click targets,
removal of the redundant action, accessible names/new-tab cues, keyboard behavior,
loaded/missing/failed photos and mobile/desktop verification. The plan requires
actual failing browser evidence before app edits, strict lint/typecheck/build,
relevant regressions, cleanup and independent final review. Existing temporary
fixture helpers avoid new dependencies or hosted actions. No scope conflict or
unresolved product decision was found.

Validation: read the listed artifacts, `org/protocol.md`, reviewer role and
`REVIEW.md`; inspected numbered current source and design. No implementation,
application test pass, live browser result, merge or release approval is claimed.

## Approved amendment — historical completed-loop relocation

Independent review of the verification failure approves the narrow plan amendment
before implementation. `reconcile.py:315–317` compares every direct file in its
immutable captured loop only to live `org/loop/`; a new authorized loop therefore
causes the two positive preservation regressions to fail despite preserved bytes.

The approved correction compares the complete captured direct-file set at one of
two exact locations: original live loop or this feature's named preserved archive.
A location qualifies only when every required file exists and matches origin
bytes. Never compose success from partial matches across locations. All archive
integrity, stream/import, message/reference and review checks remain unchanged.

Inspection found four required direct files: README.md, config.yaml, history.jsonl
and state.yaml. Config/history/state currently match the named archive exactly;
README is missing there. Preserve its matching original bytes in the archive too
before claiming complete archival. The extra archived workflow graph does not
replace any expected loop file. Reject missing/tampered archive and mixed layouts;
explicitly verify both legitimate complete live and archived layouts. Retain and
run all existing mutation regressions and the full Python suite.

This fixes a hard-coded historical location assumption without lowering the
preservation bar. No blocking finding remains in the proposed design. Approval
covers only the two named verifier/test files, required historical README copy
and associated plan/evidence update; it grants no merge/release authority.
