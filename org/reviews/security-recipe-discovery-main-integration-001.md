# Independent security review — combined local main integration

- Reviewer: security-researcher; date:2026-11-28 (America/Toronto).
- Source: combined `e964229`, final test/helper source `523113a`; developer's completed evidence `5e42c2e`.
- Verdict: **Approved for independent code review and the separately controlled local-main gate. No blocking security findings.**
- Authority: independent security assessment only. No main ref update, merge approval, push, hosted action, deployment or new org-loop turn.

## Combined source boundaries

The integration's assets are family/session authority, ingredient-save integrity,
source provenance/provider limits and the owner's private working-tree/audit data.
Browser recipe snapshots, source/model responses and historical colliding audit
identifiers cross different trust boundaries and must retain their original limits.

The imported five main application paths (`SaveRecipeButton`, menu store and the
retained-week page/store/types) are byte-identical to fixed `9d20309`. Discovery
provider/selection/guard/SSRF paths are unchanged from reviewed `55a8f00`; they
retain the source/seed quote checks, Google-only discovery, current family and
JWE/token/Host/origin/method checks, twelve-call limit, safe transport and shared
source/model pools. This is the reviewed union, not a new authentication policy.

- `saveMenuRecipe` still rejects missing/null/malformed published ingredient lists
  before a new snapshot insert; its transaction still derives current family from
  `requireMember`. The shared save control parses the list and disables unavailable
  results. Discovery may display a source-evidenced HTML-only recipe without a
  complete structured list, but that does not grant save authority. Valid source
  lists survive the pipeline and save without rationale/group metadata.
- Legacy SQL NULL ingredient snapshots remain readable and usable as enjoyed
  seeds. No legacy row rewrite, invented ingredient backfill or new-save bypass
  was added. Exact snapshot shape and current Google/family/synthetic restrictions
  remain intact; valid synthetic snapshot/plan flows do not gain discovery.
- Retained-week options come from a same-family bound query after current member
  authorization. Explicit week reads remain family-scoped; the dropdown adds no
  new write/provider effect or cross-family selection authority.

## Audit and private-state preservation

Independently ran `reconcile.py verify` against Git origins: all immutable source
blobs, original chains, prior archives, canonical main exact ledger/memory prefixes,
feature imports with original semantic fields/origin hashes, message/review alias
maps, reference remaps and solved feature loop passed. Also independently asserted
the initial0ac ledger's210 records are an exact byte prefix of authoritative9d's
216 records. Imported approvals remain historical provenance, not new local-main
or release authority.

All13 preservation tests passed (75.532s), including actual temporary-copy tamper
probes for ledger/memory prefixes, missing/duplicate imports, wrong origin/aliases,
archive/main-message overwrite, dangling replies, lost reference maps and valid
later append-only records. These test rejection, not mere file existence.

Independently compared main's current staged/unstaged binary patches and NUL
porcelain status byte-for-byte with private snapshots; private-file existence,
file-type bits, mode and content hashes also match. No private values/patches were
printed. Main remained fixed9d; feature next-env.d.ts remained unstaged and exactly
SHA256 `0f70629890b72a0a82e91972cc032c04b658b26c265373cb711cf576bfbf8fcc`.
The first ad-hoc metadata probe used a string type label against baseline numeric
file-type bits; its assertion failed without changing files. The corrected
read-only comparison used actual stat type bits and passed all snapshots/metadata.

## Independent focused checks and artifact identity

Initially matched all9707 marker-tracked source hashes against root and the
owner-only copy `/private/tmp/recipe-discovery-main-integration-build-sm90t8ww`.
Final523113a marker bytes were independently matched against all9707 immutable
Git523 blobs and private-copy files, digest
`3951fea726fed04d7f5244513edb20662ee004bea40ac097a60fbb46baa6a2b5`.
Current root application/test/config inputs remain identical. Root0821db1's
context digest and delivered0225/0226 handoff closures are expected post-capture
audit drift, not a changed tested application; newer review/evidence records are
also authorized audit additions outside the captured build source.
Fresh private BUILD_ID: `smdue5pqAjptXFf8m_OZZ`. Root's old `.next` was not used.

- Private compiled grouping/planner/discovery/ordinary-search tests:39pass.
- Combined discovery store/handler and synthetic integration tests:6pass.
- Correct private-build guarded HTTP test:1pass, including twenty sources/six
  distinct dishes, available source-list save, unavailable-list forged save400
  without a write, and current admission/foreign/Host/origin/method denials.
- Audit preservation/mutation tests:13Python pass; Git-backed verifier also pass.

These are46focused Node and13Python tests independently run, not a claim to have
rerun the developer's complete combined matrix. Test fixtures use owned random
databases/temporary servers and intercepted provider transports with empty real
paid keys. Their cleanup completed. The private build remains available for review;
no user preview process or main working-tree content was changed by this reviewer.

## Final evidence and disposition

Consumed completed `main-integration-verification.md` at5e42c2e and its command
records:497Node tests (157recipe/101menu/35family/16auth/43plans/71migrations/
30verification/44deployment),20Python tests, all four final Chrome commands,
strict types/lint/build, source/preservation/plan checks and zero secret findings.
Seventeen new captures are documented as inspected; this reviewer does not claim
to have rerun the entire matrix or independently inspected every capture.

The final retained-week helper change waits for the same focus/44px/bounds
predicate, retains the original assertion and adds explicit scroll/vertical
visibility for capture. It changes no application/threshold. Its initial failure,
intermediate diagnostic and final523 pass are honestly separated in the evidence.

Owned fixture cleanup completed, but twelve unattributed random test databases
were observed without a pre-run baseline. Leaving them intact preserves scope;
this review does not infer total shared-cluster cleanup or new deletion authority.

No blocking security correction remains. The fixed main gate and discovery
boundaries survive the combined candidate. Root must still perform the separate
fresh expected-tip/private-state checks and owner gate before any main update;
this security verdict neither moves main nor grants release/hosted authority.
