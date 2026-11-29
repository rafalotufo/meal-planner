# Recipe card source links

- Author: product-manager; date: 2026-11-29
- Status: Accepted for Design under the org PM intent gate
- Source: Rafael requested removal of the separate “View recipe” link and source links on recipe titles and images instead.
- PM review: `org/reviews/intent-recipe-card-links-001.md`

## Outcome and scope

People can open the original recipe directly from a card's title or image area.
Remove the separate “View recipe” action from the shared `RecipeCard`, covering
search results, discovery results and saved menu cards wherever that component
is used. Preserve the existing source URL and new-tab behavior with
`rel="noopener noreferrer"`.

Both source links must have recipe-specific accessible names, communicate that
they open a new tab, support ordinary keyboard activation and show visible
keyboard focus. The image area remains a named source link when its image is
missing or fails to load. Keep existing image/fallback behavior and independent
save, classification, selection and removal controls.

## Acceptance criteria

- The recipe title and image area each link to that card's original source URL.
- No separate “View recipe” link appears.
- Missing and failed photos still leave an accessible, focusable source link.
- Existing card actions remain separate interactive controls, outside source links.
- Mobile and desktop layout, strict checks, relevant regressions and independent
  review provide actual evidence before human merge review.

No new database behavior, dependency, search/provider behavior, hosted action,
deployment, merge or release is authorized. No product ambiguity blocks design.
