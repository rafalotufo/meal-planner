# Recipe discovery variety — corrective specification V1

- Author: architect; date: 2026-11-28
- Status: Approved
- Independent review: `org/reviews/design-recipe-discovery-diversity-001.md` (source `aa80665`).
- Input: PM-accepted sibling intent `f6bb32f`, gate `product_manager_review-009`.
- Inherits predecessor `intent/recipe-discovery/spec.md` except the deltas below.

## Defect and outcome

The planner requests one adjacent dish and quotes that complete phrase. Retrieval
then fills eleven curator slots from early URLs; only URL uniqueness is enforced.
Many publishers of one meal can exhaust those slots before later dishes appear.
Broaden discovery directions and select one observed representative per equivalent
meal before final curation. Preserve separate tastes, source verification and UI.
Semantic equivalence is a bounded model judgment, not a guaranteed objective fact.

## Retrieval delta

Planner remains one tool-free strict Responses call using current model/low
reasoning/store:false, same seed projection and byte/output/deadline guards.
Its exact output becomes `{interests:[{seedId,directions:[string,string]}]}`:
one entry per seed exactly once, two different directions per seed after NFKC,
ASCII-space collapse/trim and lowercase comparison (comparison only; outgoing
terms still obey the original validated bounds).
Each direction is1–3 plain words,≤32 UTF-16 units. Every word must match
`^[\p{L}\p{N}]+(?:['-][\p{L}\p{N}]+)*$` in Unicode mode, separated by ASCII
spaces only: hyphens/apostrophes are internal between letter/number runs, never
leading, trailing, doubled or standalone punctuation. Keep existing OR/AND/NOT
operator rejection and deny URLs/controls. Thus stir-fry and chef's are allowed,
but `chicken -spicy` cannot turn model data into a Brave exclusion operator.
Reject malformed/extra/duplicate/missing IDs or directions; no fallback.
Prompt for two broad flavour/texture/technique/food-family directions supporting
several dishes, rather than two complete named dish titles or seed copies. Do
not force all seeds into one theme. Culinary direction remains an inference.

Compose branches deterministically in seed/direction order as unquoted
`<direction> recipe`, joined with uppercase ` OR `. No whole-phrase quotes.
At six seeds this is≤512 characters,≤59 whitespace words and≤1536 serialized
UTF-8 JSON bytes, including three-byte Unicode; assert actual final bounds and
that existing discoveryQuery leaves every branch intact (560 chars/70 words).
Only application composition supplies operators. One Brave call/20 hits remains.
[Brave's official operator guide](https://api-dashboard.search.brave.com/documentation/resources/search-operators)
distinguishes exact phrase quotes from OR alternatives; operator recall is still
experimental, not a promise of balanced or diverse live retrieval.

## Observe the bounded pool before spending curator slots

Discovery only: keep parsing up to24 distinct eligible original SourceRecipes
instead of stopping at eleven. Stop when pending sources,24 attempts,24 candidates
or existing20s source phase is exhausted. Initial hits≤20; collection expansion
still≤2 bounded collections within24 total attempts. Selected source URLs remain
excluded before fetch and on output. No snippets/collection titles become recipe
evidence. Keep each observed source's full existing validated metadata/evidence
until this request ends, at most24×the existing bounded SourceRecipe shape.
Do not extend20s to guarantee24 candidates; slow sources may yield fewer. Ordinary
search still stops at twelve and never runs the new semantic stage.

## Semantic dish grouping and representative choice

For a nonempty observed pool make exactly one tool-free model call, with no tools,
URLs/endpoints or snippets in its input. Supply indexed candidates in discovery
rank order. A candidate preview contains `index`, its full principal observed
title (`source.titles[0]`), and sampled observed ingredient/method prefixes.
Keep each actual serialized object≤1000 UTF-8 bytes: full title≤160 UTF-16 units,
`ingredients` JSON-string prefix≤192 bytes and `method` JSON-string prefix≤256
bytes, including quotes/escapes; retain longest Unicode-code-point prefixes.
Assert baseline/full preview fits1000; do not truncate identity/title silently.
At most24 objects plus envelope fit24576 input bytes; schema/instructions≤8192.
Samples are explicitly incomplete observations; source records/complete saved
ingredientList stay unchanged for subsequent final curation. Lack of sample facts
never proves dietary restrictions or ingredients absent from the full source.

Prompt: partition candidates by the underlying prepared dish, using observed
identity, principal ingredients, sauce/filling and method together. Ignore
publisher adjectives, wording, aliases and small garnish/seasoning variations;
e.g. Italian sausage/ricotta baked shells vs ricotta-and-sausage stuffed pasta
shells form one group. Substantially different dishes remain distinct despite
shared chicken, curry, pasta or stuffed-vegetable labels. Do not group by protein
or broad category alone. Insufficient evidence for equivalence permits a separate
group rather than inventing a match. This is semantic source comparison, not
other-user endorsement, relevance curation or a recipe-generation step.

Output exactly `{groups:[{indices:[integer,...]},...]}`. Strict schema allows
1–24 nonempty groups and indices0–23; parser additionally requires every actual
input index exactly once, no duplicates, foreign/out-of-range/missing indices,
extra fields, malformed/refusal/incomplete response. Group array ordering is not
authority: server sorts each group by discovery index, chooses its first source,
sorts representatives by original rank, and takes at most10. No model URL, title,
recipe, summary or rationale is accepted from this stage. Never pad a short list
or retry another publisher when a chosen representative's final curation fails.
With an empty observed pool skip grouping and preserve current empty/failure
semantics. Invalid grouping is SEARCH_FAILED; timeout/busy retain their codes.
No bypass to URL-only results when grouping fails.

## Final curation and resource amendment

Run existing discovery source/seed quote curation only for≤10 representatives.
Preserve exact observed candidate title/ingredient/method and seed excerpt checks,
source association, transient rationale, normalized selected-source exclusion and
interleaving by matching seed. Every result still relates to at least one seed;
not all seeds must receive a result. No new result schema or saved Recipe field.
Existing client accepts≤11, so the smaller≤10 server ceiling is compatible.

Redistribute the same12 total model-call slots: **planner1 + grouping1 + final
curators≤10** (each≤1200 output tokens), instead of planner1+curators≤11.
Planner payload≤24576+8192 overhead, grouping≤24576+8192 overhead, ten curators
≤32768+8192 each total worst-case475136≤491520 bytes. Reserve grouping bytes and
its call slot before effect, then include them in aggregate curation accounting.
No failed slot refills, per-seed retrieval, retries or provider fallback.
All stages share existing model12active+24queued and source2active+48queued pools;
leases cover underlying headers/body completion, even if caller aborts waiting.
Grouping's absolute≤8s deadline starts before enqueue and is checked before
transport and after body/validation, bounded by provider/parent deadlines. It uses
trusted Responses endpoint, bounded1MiB reader and parent abort handling like
planner. Malformed or late output cannot start final curation.
One provider55s child remains under request60s. Worst scheduled phase ceilings
8planner+10Brave+20source+8grouping+8parallel-curation=54s; queue/CPU/earlier auth
can reduce usable work, never reset the overall deadline. Parent abort overrides
partial success. Existing honest partial/error precedence remains; no extra photo
pass, persistent grouping, logs of inputs/evidence or background work.

## Proof, boundaries and risks

Developer writes an actual provider-path duplicate-heavy20-hit regression first:
early>11 URLs are aliases of one meal and later sources contain different relevant
dishes. Record the pre-fix duplicate/late-starvation assertion failure before
changing application behavior; update transport contract fixtures with the fix.
Use both owner examples, alias/publisher-title variants and genuinely different
curries. Prove late distinct sources are observed/selected/quoted, duplicate-only
pool returns one, normal search is unchanged, and actual counts/bytes stay bounded.
Boundary tests cover exhaustive index partitions, Unicode/escaping24-row previews,
quote/source/seed preservation, incomplete evidence, failure/no fallback and
abort/queue/body-spanning leases. Real320/1440 Chrome verifies varied result cards
still use shared Menu SearchNotebook/save behavior; inspect actual screenshots.
Fixture model outputs test pipeline enforcement and evidence, not live model
quality. One bounded Brave pool may contain only one useful dish; short results
are honest. Preview sampling/model equivalence can still miss semantic nuances.
No promise of fixed count, guaranteed seed balance or live enjoyment is added.

Inherit current auth/family/admission/JWE/Host/origin/method/synthetic/privacy and
safe transport rules. No UI redesign, schema/dependency/config/Proxy/auth-policy/
vercel change, hosted operation or real paid QA. The stopped development server
stays stopped; only owned temporary fixture servers/databases may run and clean
up. Preserve pre-existing generated next-env.d.ts dirt and historical artifacts.
Independent design approval precedes code; security/code reviews precede human
merge/release. Installed Next guides need rereading only if implementation touches
Next APIs; this delta changes recipe provider internals, not route conventions.


## Independent-review grammar clarification

Removing exact-phrase quotes makes leading minus words operational: Brave's
[official guide](https://api-dashboard.search.brave.com/documentation/resources/search-operators)
defines -term as exclusion. The internal-word punctuation rule above supersedes
the predecessor's looser character grammar. Require explicit rejection tests for
`chicken -spicy`, `-spicy`, standalone/doubled/trailing hyphens or apostrophes,
operators and URL-like output; preserve valid stir-fry, chef's and Unicode words.
This closes a model-supplied-operator gap without changing calls/bytes/deadlines.
