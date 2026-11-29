# PM intent review — recipe card source links

- Reviewer: product-manager; date: 2026-11-29
- Artifact: `intent/recipe-card-links/intent.md`
- Verdict: **Accepted for Design.**

Rafael's request is a narrow change to source navigation on existing recipe
cards. The shared component currently exposes the source only through its
separate “View recipe” action (`app/recipe-card.tsx`). Moving navigation to the
title and image area directly satisfies the request across its existing uses.

Preserving source URLs, new-tab protection, keyboard focus, accessible naming
and the missing/failed photo fallback keeps the existing behavior usable.
Independent card controls remain outside the links. These are implementation
requirements within the requested interaction, with no unresolved product
decision or new feature scope. Spec/plan peer review and human merge/release
gates remain required; this review authorizes no hosted action.
