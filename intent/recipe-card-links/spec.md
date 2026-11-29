# Recipe card source links — specification

- Author: architect; date: 2026-11-29
- Status: Approved for local implementation
- Independent review: `org/reviews/design-recipe-card-links-001.md`
- Input: accepted sibling intent.md

Replace the shared card image container with a native anchor to recipe.sourceUrl.
Keep its relative positioning, 4:3 ratio, image loading/error state and placeholder.
Give the anchor an explicit recipe-specific accessible name including “opens in a
new tab”, so absent and failed photos do not leave an unnamed link. Use an inset
focus outline so the article overflow clipping cannot hide it.

Keep h4 and place a native source anchor inside it. Retain title typography and
add underline/hover treatment consistent with the existing emerald source action;
include a screen-reader new-tab cue and visible focus. Both anchors retain
`target="_blank" rel="noopener noreferrer"`. Delete the old View recipe anchor.
Do not wrap the article or children; save/category/removal remain independent.
No state, provider, data, auth, dependency or deployment changes.

Verification covers actual shared cards in search and saved menu, image present,
missing and failed, two correct source anchors, title heading semantics, accessible
names, keyboard focus/activation, safe attributes and independent controls.
Inspect real Chrome screenshots at 320 and 1440 pixels with no horizontal overflow.
Use owned temporary fixture servers/databases, empty real paid keys, existing
Google transport fixture and no live provider calls. Human merge/release gates remain.
