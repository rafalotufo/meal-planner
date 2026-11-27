# Bounded agent loop

One turn dispatches one role. `next` is deterministic; `advance` is the state
mutator. Defaults are six turns, two consecutive no-progress turns and two review
rounds. The loop never extends its own budget or crosses a human gate.

Select a feature only after creating its intent. Replace the quoted example path
below with that feature's path; its spec and plan are siblings in the same folder.

```bash
python3 scripts/org_loop.py init --work-item 'intent/<feature-slug>/intent.md'
python3 scripts/org_loop.py next --json
python3 scripts/org_loop.py advance --role senior-developer --action implement_and_verify \
  --result progress --artifact '<changed-artifact>' --evidence '<verification-record>'
python3 scripts/org_loop.py check
```

Use the configured role/action returned by `next`; do not invent completed turns
or approvals. `solved` requires passing acceptance commands, independent review
and no blocking security finding. Stop reasons include `solved`, `gate_required`,
`failed`, `stalled` and `exhausted`. State/history refer only to the active work item.

The optional driver runs bounded iterations with your configured agent command:

```bash
python3 scripts/org_loop.py run --agent-cmd '<agent command>' --max-turns 6
```

The supplied cap cannot exceed the configured budget. See the
[feature convention](../../intent/README.md) and [org protocol](../protocol.md).
