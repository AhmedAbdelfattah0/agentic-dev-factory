# Deliver (Manual Merge)

## Pull request

Only after local checks and review are finished on the head you are pushing. Check for an existing branch and pull request first. Push with `git push -u` so the branch tracks its own remote branch, then open the pull request against the base branch using the project's template and conventions, with what changed, how it was verified and what was not.

## CI

Watch the required checks until they finish, in the background. On failure: read the log, fix, verify and review the fix locally, then push. Group related fixes into one push. A failure the change did not cause falls under `factory-review`, "Defects outside the task".

If a required check cannot run or cannot be fixed here, the pull request is **not ready**: keep the worktree and report the blocker. If the project has no CI, say "no CI", not "CI passed".

Never merge, enable auto-merge or deploy.

## Ticket

Set the status the project uses for work awaiting review or merge, and link the pull request. If there is no such status, comment. Never mark it done. Set ready status only once the pull request is actually ready.

## Cleanup

When CI has passed (or the project has none) and every commit is on the remote:

- look at `git status --porcelain --ignored` in this run's worktree first, because `git worktree remove` deletes ignored files. Delete only what this run produced (dependencies, build output, its own config copies). If anything else is there or ownership is unclear, keep the worktree and report it;
- remove this run's worktree with `git worktree remove` (no `--force`);
- delete this run's local branch with `git branch -d`;
- remove temporary files and containers this run created and nobody else uses.

The remote branch and pull request stay. If something refuses or is in doubt, leave it and report it.

## Report

Plain language, only what is true:

- what was done, and classification;
- each requirement and acceptance criterion with its evidence;
- checks, security and review (reviewer, provider, findings and outcomes), including what was not run;
- deviations, fixes, new tickets;
- pull request link and CI result; not merged, not deployed;
- what remains and what was cleaned up or left;
- time, tokens and models, if easy to get.

Keep these states apart: implemented, verified, pull request ready, merged, delivered, incomplete.
