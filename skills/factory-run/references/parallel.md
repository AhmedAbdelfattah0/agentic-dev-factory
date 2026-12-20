# Waves, sprints and other sessions

## What to take

Read the wave, sprint or backlog from the tracker and take only what remains. Skip what is done, cancelled or already in progress elsewhere (status, assignee, branch, pull request, claim). Say what you took and what you skipped, and why. The set then stays fixed.

## Order

Find the dependencies yourself: tracker links, shared code, data changes. Use results as they arrive and advance each eligible task within scope without waiting for the others (`deliver.md`). Among ready tasks, follow the project's priority. A dependent task starts when what it needs is available. In Manual Merge that may be only an unmerged branch: build on it and say so in the pull request, or park the task if that is not safe.

The owner's concurrency is the cap on **tasks in flight**: a task holds a slot from its claim until it is delivered or parked, including while it is planned, reviewed, fixed or waiting for CI. In Full Ship merging does not deliver: a merged task keeps its slot until its deployment, verification and ticket update are done, also when it shares one deployment with other tasks. A task left open only for evidence the owner or another outside party must give is parked and frees its slot. One exception: a task whose plan is finished and only awaits the consolidated approval keeps its claim but holds no slot, so the remaining plans can be prepared, and once approved it needs a free slot again before work starts; count your open claims, merged tasks still awaiting delivery included, before claiming another. Follow an order the owner or backlog states unless a dependency or a parked task forces otherwise, and then say so. That concurrency is the cap; if the request gives none, ask once, together with the delivery mode, and start one ready task meanwhile. Machine load alone never holds a ready task. Start the next ready task as soon as a slot frees, without waiting for the group or cleanup the next task does not need. When one task fails or is parked, the others continue. In Full Ship, merge through the project's queue, or without one, one at a time, updating the next branch onto the new base.

## One owner per task

This applies to every run, including a single task. Read `notes.md` and the claims again immediately before claiming, before a push and before starting anything heavy (database stacks, full suites, deploys), and keep to what another session has reserved. Name a claim after the ticket or backlog id, the same in every session. Before starting a task, claim it: `mkdir -p <main-checkout>/.factory/claims`, then `mkdir <main-checkout>/.factory/claims/<task-id>` without `-p`, so it fails if taken. Write your session record path inside. Once claimed, follow `deliver.md`, "Ticket status", for the initial ticket update. Never take another session's claim; report one that looks abandoned. Remove your own when you finish or give up the task.

Each task has its own worktree. A subagent that implements is told which task, worktree and files are its own (`execute.md`).

## Other sessions

Append to `<main-checkout>/.factory/notes.md` what others need to know: heavy tests or builds, shared resources in use or about to be removed, merges and conflicts. Read it before any of those. Between Claude sessions also use `SendMessage`. No answer is not a reason to stop: do the work that is safe.

## Shared resources

These rules apply to single-task runs too.

- Before starting a service, look for a compatible one already running (the project's, another session's, or yours) and use and record it. When you start a service another session could use, write in `notes.md` that it is shared, where it is and what must not be done to it; a service recorded as shared is for others to use, whoever started it. Never reset, overwrite or delete data the run did not create; the one exception is the last user's cleanup of a Factory-created resource, below. Share compatible services; isolate only when tasks would disturb each other.
- Label what you create in Docker (`factory.run`, `factory.task`, or a compose project name for the run) and list what you create or use in the session record.
- When the last task in this run that needs a shared resource is done with it, mark it released in your record and in `notes.md`. The last session to release a Factory-created resource checks its live identity, ownership and use before removal: no task in this or another run uses, claims or still lists it as needed, no stopped run needs it, and its contents are clearly disposable (nothing was added from outside Factory runs). Then remove it and verify the effect as in `deliver.md`, "Cleanup". If in doubt, keep it and report why.
