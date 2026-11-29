# Gate ledger

Gate decisions are recorded in `ledger.jsonl` when an authorized approver makes
an actual decision. Records are hash-chained through `prev_hash`/`hash`; changing
an existing record invalidates the chain. Never filter, rewrite or fabricate past
records to claim authority.

An absent ledger carries **no approval**. Release hooks must continue to deny
without a valid, applicable, committed and unexpired authorization. Possession of
credentials or a successful build/review does not create release permission.

## Record a real approval

Only after the human approves the exact scope, replace every quoted placeholder
with the actual decision. This template is not itself authorization:

```bash
python3 scripts/gate_ledger.py record \
  --gate release_authorization \
  --artifact '<exact approved release scope>' \
  --commit '<full reviewed application commit>' \
  --approver '<authorized owner>' \
  --evidence '<approval evidence reference>' \
  --expires-at '<approval expiry in UTC>'
```

Commit the resulting ledger under the applicable workflow before relying on it.
`--require-committed` rejects an uncommitted/dirty ledger; current release scope,
targets and expiry still require validation. No template or older decision grants
standing future authority. See [org protocol](../org/protocol.md).

## Verify

```bash
python3 scripts/gate_ledger.py verify --record '<actual record id>' \
  --require-committed --graph workflow-graph.yaml --require-gates
```

`--graph ... --require-gates` requires decisions for the graph's named gates.
Verification replays the complete chain. Missing/invalid records fail closed;
record only the required actual decisions rather than manufacturing completeness.
