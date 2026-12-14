# Health

- What you announce, start in the same turn.
- Use a finished result as soon as it arrives.
- A quiet or slow operation is not a failed one. Before restarting it, look at the process, output and errors, and never run a second copy of a healthy one.
- When something repeats or stops making progress, find the root cause and change the approach. Keep going while there is a safe route with progress; take an equal alternative if one path is closed.
- A worker or provider that fails: `routing.md`, "Fallback".
- If the fault is in the Factory itself, work around it now and note it in the report for a separate fix. Do not edit the Factory's own files during a project run.

## Keeping a run alive between turns (Claude Code)

The Stop check in this skill runs only in the turn that invoked the skill. It does not run in turns started by a background notification or a later message. So keep exactly one recurring scheduled check (`CronCreate`, every few minutes) for as long as the run is active: create it when you create the session record, restore it on resume, and before ending any turn make sure it still exists. Its prompt, filled in:

> Factory health check, record `<path>`: unless it says `State: active`, do nothing and delete this check. If its `Lead:` line is not this session, or shows a pending take-over, act only as `continuity.md`, "Lead", says. Otherwise, if work is announced but not running, a finished result is unused, or authorised work is idle, do it now. For anything awaited outside this session, look at its actual state now (PR checks, deploy record, lock, the other session's note) and act if it has changed. If something looks stuck, check process state and output first; time or silence alone proves nothing. Never start a second copy of running work. Then end with the state line.

The scheduled check is the lasting wake-up; a background watcher is only a faster notice, so use at most one per thing awaited and do not start your own polling loop beside it. Waiting on CI, a deploy, another session, a lock, or memory is **not** waiting for the owner: the run stays active and the check stays scheduled, also when the host kills a watcher.

Delete it (`CronDelete`) when the run is complete, stopped or waiting for the owner. It fires only while the session is idle, so it does not interrupt work.

## A frozen lead

Nothing detects a lead stuck inside its own turn: the scheduled check fires only when the session is idle. Lower the risk by running anything long in the background, so a turn never waits on it. If the owner interrupts a stuck turn, or the lead crashes, the owner resumes (`continuity.md`, "Resume"); the record and Git make that safe.
