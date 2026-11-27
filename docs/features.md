# Features and usage

## Recipe notebook

Search for existing web recipes by description. Each search has its own result
grid, filters and sorting; reopen earlier groups without another search request.
History is in page memory and clears on refresh/navigation. Chickpeas/Pasta pills
match returned title words, not verified ingredient lists. “25 min or less” uses
exact reported total times; missing/ambiguous/cook-only times stay under All recipes
and sort after known totals. Open original sources to check ingredients and steps.

Search can return up to 12 unique cards with source link, summary, source-supported
time and optional publisher photo. Missing/failed images show a fallback. Photos
are direct browser-loaded publisher URLs with no-referrer behavior, not archived
copies or server image downloads. Search failure does not remove prior groups.

Every valid pending search opens optional T-Rex Runner. Space on the focused game
or **Jump** clears obstacles; Jump restarts after collision. **Pause / Resume** and
**Hide game** let you stop/hide it. Reduced motion starts paused. Leaving the game,
hiding the tab or window blur pauses; returning never resumes automatically.
Results, including zero results, and errors close the game. Scores are transient;
the game is local and makes no recipe requests. See
[third-party notices](../public/games/t-rex/THIRD-PARTY-NOTICES.txt) and
[provenance](../intent/t-rex-runner/provenance.md).

## Shared family menu

**Add to menu** saves the result's text/source/time/photo URL for the current
family. Repeated normalized source URLs retain the original snapshot. **Added to
menu** disables repeated saves, including recipes already present before search.
Active searches check saved status in authenticated chunks of at most six URLs;
reopening rechecks. A failed status lookup has its own retry, separate from save
retry. There is no cross-device polling: reload to see another device's changes.

Menu entries are paginated in 50-entry pages with Older/Newest navigation. Search
and category filtering operate on the family's stored menu. **Remove from menu**
asks confirmation naming the recipe; Cancel/Escape/backdrop leaves it saved.
Each failed removal retry asks again. Snapshot save/list/remove does not perform
another recipe search or a duplicate server photo fetch.

Saved URL curation provides the separately reviewed path for adding a recipe link.
Pending/failed curation remains distinguishable; only ready eligible recipes enter
plan generation and suggestion flows. Saved recipes have one classification: **Main**,
**Side** or **Veggie** (a vegetarian main can still be Main). Classification edits
affect future selection, not old finalized snapshots. This is not general recipe
editing or a nutritional/dietary guarantee.

## Weekly plans

Generation chooses up to **four Main dishes, two Sides and two Veggies**, distinct
by source and shown separately. A shortage yields an honestly partial plan; it
does not borrow another category to fill a quota. No eligible classified recipes
means no new draft. These are weekly choices, not daily assignments. Scheduled
HTTP generation currently has installation-specific requirements; see
[configuration](configuration.md#optional-scheduler-and-staging-verification).

Family members can approve plans and suggest replacements. Categorized slots accept
only ready eligible replacements of the same category, without duplicating another
planned source; server checks still apply if menu metadata changed after suggestion.
Existing plans and finalized history are preserved, including a labeled group for
legacy unclassified snapshots. Partial plans retain existing approval/finalization
rules. Reads never regenerate or rewrite history.

## Families and invitations

Visit `/family` to see your family, create a recipient-specific Google-email
invitation or revoke a pending invitation. Copy/share the link yourself: it is
shown once, expires after seven days and is not emailed automatically. Revocation
does not remove accepted members or their independent admission grants.

The fragment is removed before navigation and selected through an HttpOnly cookie;
only its SHA256 hash is stored. The recipient must sign in with matching verified
Google email and explicitly **Join family**. A pending invite blocks automatic
family creation; reopen its link to accept. Existing members cannot join a second
family. Eligible new users without invitation context receive a family through a
guarded POST; page loads never create one. Canceling signs out without consuming
the invite; invalid/expired/revoked links do not fall through to provisioning.

Identity is the verified Google subject, not an ephemeral stateless auth ID.
Membership survives logout/restart. Shared reads/effects use server-derived family
ownership and current admission; membership alone does not authorize sign-in.
See [configuration](configuration.md#eligible-accounts-and-sessions).
