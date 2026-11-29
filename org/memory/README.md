# Org memory

`context.md` is the compact context for the active work item. `events.jsonl`, when
present, is an append-only log of decisions, facts, constraints and questions.
Every new event cites an actual artifact, commit or message; missing history does
not imply an approval. Never fabricate events to make a gate pass.

After recording a real decision, substitute its source path in this example:

```bash
python3 scripts/org_memory.py add --kind decision --actor architect \
  --text '<actual decision>' --source 'intent/<feature-slug>/spec.md'
python3 scripts/org_memory.py digest
python3 scripts/org_memory.py check
```

Keep context under16KB and200 lines. The memory keeper curates notes outside the
machine block; `digest` owns that block. Never store secrets, raw transcripts or
unsupported operational assertions. See [org protocol](../protocol.md).
