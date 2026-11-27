# Agent messages

Create one Markdown record per actual message, named `<from>-<sequence>.md`.
Keep its evidence with the affected artifact. Replace example paths/IDs with real
current records before invoking these commands:

```bash
python3 scripts/org_message.py send --from senior-developer --to architect \
  --kind question --subject '<question>' --artifact 'intent/<feature-slug>/spec.md' \
  --body-file '<private-temporary-body-file>'
python3 scripts/org_message.py inbox --agent architect
python3 scripts/org_message.py reply --id '<message-id>' \
  --from architect --body-file '<private-temporary-answer-file>'
python3 scripts/org_message.py check
```

An open `requires_response` message blocks the recipient's turn. A blocking
finding has high/critical severity and cannot close without evidence. Record
actual decisions; a message never substitutes for required human merge/release
authority. Do not put credentials or raw sensitive output into message bodies.
See [org protocol](../protocol.md).
