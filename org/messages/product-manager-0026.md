---
id: product-manager-0026
from: product-manager
to: orchestrator
kind: decision
subject: Accept recipe search ingredient requirement
artifact: intent/recipe-search-ingredient-gate/intent.md
requires_response: false
in_reply_to: null
status: open
severity: null
blocking: false
created_at: "2026-11-28T18:45:34Z"
---

PM accepts the owner request for design: new search-result snapshot saves require a valid complete existing ingredientList at UI and server boundaries. Keep unavailable results visible with disabled explanation; preserve historical reads/saved status, weekly plans and direct URL curation. Specification and plan need independent approval before implementation. No migration, hosted operation or release authority.
