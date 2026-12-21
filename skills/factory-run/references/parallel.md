# Waves, sprints and other sessions

## What to take

Read the wave, sprint or backlog from the tracker and take only what remains. Skip what is done, cancelled or already in progress elsewhere (status, assignee, branch, pull request, claim). Say what you took and what you skipped, and why. The set then stays fixed.

## Order

Find the dependencies yourself: tracker links, shared code, data changes. Use results as they arrive and advance each eligible task within scope without waiting for the others except as [Delivery units](deliver.md#delivery-units) allows. Among ready tasks, follow the project's priority. A dependent task starts when what it needs is available. In Manual Merge that may be only an unmerged branch: build on it and say so in the pull request, or park the task if that is not safe.

Among current tasks you can finish, favour the one nearest completion. Keep independent workers productive in parallel.

The owner's concurrency is a ceiling on **tasks in flight**, not a target. A task holds a slot from its claim until its work in the chosen mode is finished or the task is parked. Planning, review, fixes and waits for CI or internal resources hold the slot. In Manual Merge, free the slot as soon as the pull request is verified ready and the applicable ticket update is verified. In Full Ship, free it as soon as delivery is verified (merge, any required deployment and every acceptance criterion) and the applicable ticket update is verified. A merge alone does not free a slot, even when tasks share a deployment. Follow `deliver.md`, "Ticket status", for ticket updates and readback. With no ticket, verified readiness or delivery in the chosen mode is enough.

A task left open only for evidence the owner or another outside party must give is parked and frees its slot. A task whose plan is finished and only awaits the consolidated approval keeps its claim but holds no slot, so the remaining plans can be prepared. Once approved, it needs a free slot again before work starts. Check your open claims before claiming another task, counting those that still hold slots, including merged tasks still awaiting delivery.

Follow an order the owner or backlog states unless a dependency or a parked task forces otherwise, and then say so. If the request gives no concurrency cap, ask once, together with the delivery mode, and start one ready task meanwhile. Machine load alone never holds a ready task. Prefer finishing current tasks and clearing internal bottlenecks over opening unrelated backlog. Use spare capacity promptly for ready work that won't delay either. A justified Full Ship wait under [Delivery units](deliver.md#delivery-units) occupies the waiting task's slot and may prevent another start. Never delay claim or slot release once due or leave usable capacity idle for the group or unrelated cleanup; clean up each resource at its last actual use under `deliver.md`, "Cleanup". When one task fails or is parked, the others continue. In Full Ship, merge through the project's queue, or without one, one at a time, updating the next branch onto the new base.

## One owner per task

Even for one task, follow [Other sessions](#other-sessions) and [Shared resources](#shared-resources) as applicable before heavy work, shared use, merges or conflicts.

This applies to every run, including a single task. Read `notes.md` and the claims again immediately before claiming, before a push and before starting anything heavy (database stacks, full suites, deploys), and keep to what another session has reserved. Name a claim after the ticket or backlog id, the same in every session. Before starting a task, claim it: `mkdir -p <main-checkout>/.factory/claims`, then `mkdir <main-checkout>/.factory/claims/<task-id>` without `-p`, so it fails if taken. Write your session record path inside. Once claimed, follow `deliver.md`, "Ticket status", for the initial ticket update. Never take another session's claim; report one that looks abandoned. Remove your own as soon as you finish the task's work in the chosen mode or give up the task. Releasing a task claim does not change ownership or reservations for any resource.

Each task has its own worktree. A subagent that implements is told which task, worktree and files are its own (`execute.md`).

## Other sessions

Append to `<main-checkout>/.factory/notes.md` what others need to know: heavy tests or builds, shared resources in use or about to be removed, merges and conflicts. Read it before any of those. Between Claude sessions also use `SendMessage`. No answer is not a reason to stop: do the work that is safe.

## Shared resources

These rules apply to single-task runs too. Coordinate registration and release of shared use atomically, including the last-user check through removal. Use the project's existing native exclusion where it covers all sessions, or reuse the atomic `mkdir` claim pattern above. Use a common, stable per-resource key that survives instance replacement, distinct from task claims and not counted as a slot. Never displace another session's reservation. Re-read live state and `notes.md` within the reservation; always release your own when the operation ends, even on retention or failure. Never hold it during use or unrelated work. If safety is uncertain, retain the resource, avoid unregistered use, report why and recover safely or continue unrelated work.

- Before starting a service, look for a compatible one already running (the project's, another session's, or yours). Before using a shared resource, verify its live identity and compatibility and register use in the session record and `notes.md` within the reservation. Do not use a stale instance. When you start a service another session could use, record in `notes.md` that it is shared, where it is and what must not be done to it; a service recorded as shared is for others to use, whoever started it. Never reset, overwrite or delete data the run did not create, except for last-user cleanup below. Share compatible services; isolate only when tasks would disturb each other.
- Label what you create in Docker (`factory.run`, `factory.task`, or a compose project name for the run) and list what you create or use in the session record.
- When the last task in this run that needs a shared resource is done with it, mark your use released in the session record and `notes.md` within the reservation. Remove only the verified Factory-created instance, and only if no task in this or another run uses, claims or still lists it as needed, no stopped run needs it, and its contents are clearly disposable (nothing was added from outside Factory runs). Verify removal as in `deliver.md`, "Cleanup", and record the outcome in `notes.md` before releasing the reservation.
