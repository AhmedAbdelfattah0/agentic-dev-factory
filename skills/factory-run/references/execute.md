# Implement and verify

## Worktree

The main checkout is the first entry of `git worktree list`. Leave its files, branch and stash alone, even if it is dirty.

Fetch, then create a new worktree and branch from the up-to-date remote base (`origin/<base>`), following the project's naming and location rules. With none, put the worktree beside the main checkout in `<repo>-factory-worktrees/<branch-slug>`. If the branch already exists, find out whose it is before touching it. Bring existing work for the task (see `intake.md`) into the new branch by copying or cherry-picking; leave the original worktree and branch untouched.

The new worktree has no untracked files: install dependencies the project's way, and bring over only the local configuration the checks need. Never commit it.

## Build

Work yourself, or give independent parts to workers (`routing.md`). Each writer owns its files; two writers never share a file at once. A worker gets the goal, criteria, relevant context, project rules, commands and boundaries, and does not push. Read its diff and re-run its checks: its report is not evidence.

Change what the task needs and nothing else. Commit in the project's style.

## Verify

Run the project's own checks, the same ones CI runs where they can run locally. Fix failures at the cause. Tie each result to the commit it ran on; after a change, re-run what it affects. A check that cannot run here is recorded as not run, with the reason.

Stop only the processes you started, and remove only what you created.

Write only inside this run's worktree or a temporary directory you created. Before installing or downloading a tool, make that directory explicit (for example `npm install --prefix <dir>`); a `cd` can fail or not persist. Never install into the home folder or globally. If something outside was changed, say so in the report.

Then commit and run `factory-review`.
