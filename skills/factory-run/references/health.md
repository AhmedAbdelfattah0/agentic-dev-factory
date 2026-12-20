# Health

- On a wake-up or before yielding, check stop, pause, lead and authorisation first (`continuity.md`). Look for unmet criteria even if all planned steps are ticked off (`execute.md`, "Work from the outcome"). If only external evidence is pending, track the actual wait, not another copy of the work. A native goal notification is not owner input, proof of success or a reason to revive stopped work. Do not create or replace a host goal to keep this run alive.
- What you announce, start in the same turn.
- Use a finished result as soon as it arrives.
- Silence or slow progress alone is never proof of failure. Check the process, output and errors before restarting; don't duplicate healthy work. Distinguish what happened from what caused it: unattempted work, work still running and missing proof are not observed failures. Identify whether the issue is with the target, access, the tool or provider availability, or a binding policy restriction. If the cause is unknown, say so.
- When work repeats or stalls, diagnose the cause and change the approach as the evidence warrants. Keep going while you can make safe progress. If one route closes, take an authorised equivalent when available. Alternative evidence must support the same claim under the same conditions and cannot replace an expressly required action.
- Use `routing.md`, "Fallback", for model or provider availability, not policy. Never retry, reroute or reword to bypass a policy restriction. For relay problems, see "Relay runs" below.
- If the fault is in the Factory itself, work around it now and note it in the report for a separate fix. Do not edit the Factory's own files during a project run.

## Relay runs

Act on evidence, never on elapsed time. A relay gets no `--timeout` and no lane with a timeout, and recovery has no retry count. The evidence:

- the relay process has exited without writing `result.json` (exit 2 is a usage error before the run began);
- `result.json` shows a status other than `completed`, or an empty `finalMessage`;
- an error in its `stderrPath`, also under `completed`, such as a refused subagent spawn;
- after a refused subagent spawn, the process idle and no progress in `events.jsonl`;
- the host's process state: the relay or its child is gone, or was killed by the host (`SIGKILL`).

A relay whose process runs and whose `events.jsonl` keeps moving is healthy, however long it takes: leave it alone.

When the evidence shows a problem, preserve partial work first. Until the lead commits, the worker's uncommitted tree may be the only copy: inspect its status, unstaged and staged diffs, untracked files, `events.jsonl` and `stderr.txt` before any checkout, reset, clean or branch switch (your host file, "Relay guide", lost or partial work).

A relay that is gone, was killed or wrote `aborted` has not proved its worker stopped. Its child can outlive it and keep writing, and an `aborted` result can come before the child's last writes (the Codex relay, for one, runs its child in its own process group, cannot catch `SIGKILL`, and writes `aborted` before it stops the child). So before you resume or re-dispatch:

- check the child and its descendants themselves, not only the relay process;
- leave healthy work alone;
- if a stop is needed, stop the remaining child or its process group, and confirm it is gone;
- inspect the tree again, since files can change after `result.json` was written.

Only then replace the worker. Fix the cause the evidence shows. Resume the same session with a delta brief, using your host file's resume flags, when it holds the context and the premise still stands. Otherwise dispatch again, with the kept tree or `events.jsonl` as the map of what was lost. A process that sits idle after a refused spawn is stopped the same way, relay and remaining child, leaving the tree. An unavailable provider: `routing.md`, "Fallback". Record in the session record what happened, the evidence and what you did.

## Keeping a run alive between turns (Claude Code)

The skill's hooks, the Stop check included, stay active from the turn that invoked the skill through later turns of the same process (later messages, background notifications, after `/compact`), but are gone after a resume until `factory-run` is invoked again, and nothing in a hook wakes an idle session. So keep exactly one recurring scheduled check (`CronCreate`, every few minutes) for as long as the run is active: create it when you create the session record, restore it on resume, and before ending any turn make sure it still exists. Its prompt, filled in:

> Factory health check, record `<path>`: if `<record>.stop` exists, or the record does not say `State: active` with this session as `Lead:`, do nothing on the run and delete this check; under `.stop`, first stop any of this session's workers and background jobs still running (`continuity.md`, "Stop"), then tell the owner the run is stopped and that `factory-run resume` continues it. If `<record>.handover/` exists, Codex leads, a pending pause included: do nothing on the run. While the process named in its `info` file runs, keep this check; once it has ended with the record still active, tell the owner that Codex ended and how to return the lead (`continuity.md`, "Lead"), then delete this check. If `<record>.pause` exists, the owner asked for a pause, and this check is not a resume: start nothing, refill no slot and retry no provider for ordinary work; only bring work in progress to a safe point, then checkpoint and finish the pause (`continuity.md`, "Pause"); once the run is stopped, delete this check. Otherwise, if work is announced but not running, a finished result is unused, or authorised work is idle, do it now. For anything awaited outside this session, look at its actual state now (PR checks, deploy record, lock, the other session's note) and act if it has changed. Retry an unavailable model or provider only if the record shows work waiting on it. When it is back, return that work to it. If something looks stuck, check process state and output first; time or silence alone proves nothing. Never start a second copy of running work. If anything has changed since the last status or a wait continues, briefly tell the owner what is running, what changed and what you are waiting for. Do not stop or delay work for the update. Then end with the state line.

The scheduled check is the lasting wake-up; a background watcher is only a faster notice, so use at most one per thing awaited and do not start your own polling loop beside it. Waiting on CI, a deploy, another session, a lock, or memory is **not** waiting for the owner: the run stays active and the check stays scheduled, also when the host kills a watcher.

Delete it (`CronDelete`) when the run is complete, stopped or waiting for the owner. Keep it while Codex leads after a hand-over from this session, so that a Codex that dies is reported. It fires only while the session is idle, so it does not interrupt work.

## A frozen lead

Nothing detects a lead stuck inside its own turn: the scheduled check fires only when the session is idle. In Claude Code, lower the risk by running anything long in the background, so a turn never waits on it. If the owner interrupts a stuck turn, or the lead crashes, the owner resumes (`continuity.md`, "Resume"); the record and Git make that safe.
