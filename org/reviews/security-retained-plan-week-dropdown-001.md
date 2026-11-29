# Independent security review — retained plan week dropdown

- Reviewer: security-researcher, independent of implementation/design authors
- Date: 2026-11-28
- Reviewed source: `474ed61613e685e537c276eed2afaa115f17aa7f`
- Inputs: accepted feature intent, approved sibling specification/plan and local verification
- Verdict: **Approved for local implementation review; no security findings**
- Authority: security review only; human merge/release gates remain separate

## Threat model and boundary checks

The relevant asset is a family's retained-plan activity. An authenticated caller
could try to enumerate another family's week keys, submit an arbitrary week URL,
or retain access after losing admission. The added data crosses from PostgreSQL
through the existing guarded server read into server-rendered options (and the
existing PlanView client serialization). It contains only week keys, without new
identity, invitation, recipe or secret fields.

`app/plans/page.tsx:11–17` still requires family context and a verified page
session before reading. `lib/plans/store.ts:23–30` validates the query, enters the
existing transaction, calls `requireMember`, then binds the returned server-side
`user.familyId` to the new static query's `$1`. A URL supplies no family owner.
`lib/identity-access.ts:60–66` rechecks current Google/verification membership and
admission. No auth-policy, Proxy matcher, cookie, allowlist or synthetic privilege
was changed. `/plans` retains Proxy's private/no-store response treatment
(`proxy.ts:54,65`).

The new SQL selects only `week_start::text`, uses a bound owner, and does not
concatenate user input (`lib/plans/store.ts:30`). The existing selected-plan query
still binds its validated date and owner at line27. Arbitrary direct URLs cannot
read another family's plan. The list query inherits the existing transaction's
advisory lock and bounded local statement/lock/idle timeouts
(`lib/db/connection.ts:110–118`). Its intentionally complete retained list uses
the existing family/week index; no recipe payload is fetched for the list.

## Rendering, effects and scope

The native form is an explicit GET with fixed `/plans` action; option text/value
are escaped React expressions (`app/plans/page.tsx:33–41`). There is no raw HTML,
new client handler, fetch, network destination or effect. A missing week uses an
empty disabled placeholder, while an empty family disables both controls. These
are UI aids; authorization continues to be enforced server-side on every read.
The separate recent-final history query remains unchanged at store line29.

The diff adds no migration, schema, grant, dependency, config, logging or hosted
operation. The existing database constrains weeks to Sunday dates and unique
family/week pairs (`drizzle/postgresql/0002_weekly_meal_planning.sql:4,11`). No
new trust is placed in client selection, and no production approval is implied.

## Independent verification

Executed against owned local test databases, each exit0, one test passed:

- `node --import tsx --test --test-name-pattern='retained week choices' tests/plans/store.test.ts`
  proves all19 own-family retained dates, foreign-week exclusion, preserved12-link
  history, missing requested plan and empty-family behavior.
- `node --import tsx --test --test-name-pattern='past drafts, removed suggestion recipes' tests/plans/store.test.ts`
  rechecks malformed admission failure, removed invitation-grant denial and
  existing read/action fail-closed behavior without weakening the test.

`git diff --check` and message validation passed. The developer's recorded356
regression tests, seven workflow tests and Chrome320/1440 results were reviewed
as supporting evidence; they were not rerun wholesale during this bounded review.
The staged secret scan accompanies this report commit.
