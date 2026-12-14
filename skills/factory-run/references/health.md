# Health

- What you announce, start in the same turn.
- Use a finished result as soon as it arrives.
- A quiet or slow operation is not a failed one. Before restarting it, look at the process, output and errors, and never run a second copy of a healthy one.
- When something repeats or stops making progress, find the root cause and change the approach. Keep going while there is a safe route with progress; take an equal alternative if one path is closed.
- A worker or provider that fails: `routing.md`, "Fallback".
- If the fault is in the Factory itself, work around it now and note it in the report for a separate fix. Do not edit the Factory's own files during a project run.

## Keeping a run alive between turns (Claude Code)

The skill's hooks, the Stop check included, stay active from the turn that invoked the skill through later turns of the same process (later messages, background notifications, after `/compact`), but are gone after a resume until `factory-run` is invoked again, and nothing in a hook wakes an idle session. So keep exactly one recurring scheduled check (`CronCreate`, every few minutes) for as long as the run is active: create it when you create the session record, restore it on resume, and before ending any turn make sure it still exists. Its prompt, filled in:

> Factory health check, record `<path>`: if `<record>.stop` exists, or the record does not say `State: active` with this session as `Lead:`, do nothing on the run and delete this check. If `<record>.handover/` exists, Codex leads: if its `owner` file does not start with this session's id, do nothing on the run and delete this check; otherwise run `<handover.sh path> retake <path> <this session id>` and, unless it prints `retaken`, do nothing on the run and keep this check. After `retaken` you lead again: resume as `continuity.md`, "Resume", says. Otherwise, if work is announced but not running, a finished result is unused, or authorised work is idle, do it now. For anything awaited outside this session, look at its actual state now (PR checks, deploy record, lock, the other session's note) and act if it has changed. If something looks stuck, check process state and output first; time or silence alone proves nothing. Never start a second copy of running work. Then end with the state line.

The scheduled check is the lasting wake-up; a background watcher is only a faster notice, so use at most one per thing awaited and do not start your own polling loop beside it. Waiting on CI, a deploy, another session, a lock, or memory is **not** waiting for the owner: the run stays active and the check stays scheduled, also when the host kills a watcher.

Delete it (`CronDelete`) when the run is complete, stopped or waiting for the owner. Keep it while Codex leads after a hand-over from this session: it is what takes the lead back if Codex's process ends with the run still active (for example on its own provider failure). `retake` needs to see the host's processes; where it cannot, it refuses and the owner returns the lead. If this session itself has died, the owner resumes by hand (OD-40). It fires only while the session is idle, so it does not interrupt work.

## A frozen lead

Nothing detects a lead stuck inside its own turn: the scheduled check fires only when the session is idle. Lower the risk by running anything long in the background, so a turn never waits on it. If the owner interrupts a stuck turn, or the lead crashes, the owner resumes (`continuity.md`, "Resume"); the record and Git make that safe.
