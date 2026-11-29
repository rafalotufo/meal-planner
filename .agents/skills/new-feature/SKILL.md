---
name: new-feature
description: Implement a feature intent using the AI SDLC org workflow, incremental implementation, and a stack of branches for review.
---

Use AI SDLC org workflow to implement the following intent. When implementing, use the incremental-implementation skill.

For every commit, including each commit during incremental implementation or compilation, create a new branch from the current top of the stack before committing. Put that commit on the new branch, then use that branch as the base for the next branch. Keep one commit per branch so the final stack can be reviewed increment by increment.
