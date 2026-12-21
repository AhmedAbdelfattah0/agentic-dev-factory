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

## Keeping a run alive

**Before a wait or yield.** Apply `continuity.md`, "Lead", first. During Stop, `active` means stopping only: verify cessation or report the blocker, never restore ordinary coverage. Compare announced work, pending results and the next authorised action in the record. Dispatch authorised work verified never started, consume forgotten results and recover unjustified idle work now; don't leave them to a timer. Check the actual wait, not a second copy of the work. A submitted call or an announcement isn't a start: verify the authoritative operation ID and exact target and attempt (such as PR and head plus CI run and attempt, or deployment ID, revision and environment) before watching. A missing start or a wrong target is an exception, not a wait: reconcile live effects at the source, correct the authorised action only when safe, and report any unresolved mismatch or uncertain effect with the next safe step. Don't duplicate uncertain work.

**Choose coverage for that operation.** Use a reliable native result, completion event or wait first, from the actual host program and service, not the model name. Record the operation identity and how its result reaches this lead. For a concrete gap only, use a supported, permitted same-session backstop bound to that exact operation, never a recurring run-wide check or separate monitoring session. Follow native permission prompts without asking twice. If the host requires the owner's explicit request, ask once for the needed scope and create nothing until granted. In Night Mode include it only in the opening, if the need is already known; otherwise proceed without it. Do not assume a reminder can reach or interrupt an active turn, or promise context, cost or wake-up behaviour.

**Bound and verify it.** List and reconcile existing run-owned monitors before creating one. Reuse a matching live watcher; keep at most one watcher per operation and no parallel polling loop. Choose an evidence-based cadence and a host-enforced finite bound (a one-shot or enforced expiry); if the host cannot enforce it, use the bounded fallback below. Record and read back the watcher ID, lead, operation identity, expiry and reason. On a lost creation reply, list and reconcile before any retry. Reconcile live state at the last due check before expiry or, if it or an expected notice was missed, at the next authorised control return. Retire coverage only after accounting for the result or recording the live wait and remaining gap; replace coverage only if it is still needed and permitted. Expiry ends the watcher, not the work; never renew automatically or time out a healthy relay.

**Scheduled prompt.** Bind the record path, intended session and lead (or hand-over observer), exact operation ID, target and attempt, and the watcher's identity, last due check and expiry. Instruct it to reread controls and current `State:` and `Lead:` (including hand-over), verify the binding against the current wait, then check only that operation as below. A closed or inactive run or terminal wait never restarts from a callback. Do not use a general run prompt.

**On a result or wake-up.** Check current Stop (including pending or lifting), Pause, lead, authorisation and any Night limit first (`continuity.md`, "Lead"; `night.md`). Notifications and queued reminders are not owner input or Resume; discard any Resume known to have been queued before stop confirmation. Stop wins; follow `continuity.md`, "Stop", start nothing ordinary and do not confirm cessation while it is unverified. On Pause follow the drain only. Ignore stale, expired or mismatched callbacks; only a separate authorised reconciliation may check the current operation. If controls and known state are current and the wake adds nothing, skip the operation query and duplicate update, except for the required live expiry or lost-notice reconciliation. Use a matching terminal result promptly without restarting it or skipping proof, review or delivery gates. Check process, status, output and errors on suspected stall; silence alone is not failure. Retry a provider only for recorded work waiting on it, and return that work when it is available.

**Clean up and disclose.** Cancel run-owned watchers on terminal result, failure or obsolescence, and on normal run completion, Stop, Pause, owner wait or hand-over. Read back removal or host expiry and disclose anything not controlled or verified; at expiry account for the wait as above. On return list what remains, confirm stale watcher cleanup, and reuse only a valid one for the same lead and operation. If the previous host cannot be reached, record that gap. Don't leave an orphan loop.

**Hand-over exit only.** The originating session retires all ordinary watches. While the run is active and controls allow it, that session alone may observe the handed-over Codex process via native completion or the bounded, authorised fallback above. Verify the current hand-over, thread and exact process identity in `<record>.handover/info` and at the host; a PID alone is not proof. On verified exit with unfinished work, report it and the owner's recovery route (`continuity.md`, "Lead"), retire the observer and never take over. If exit cannot be observed reliably, disclose that gap. Return, completion and Stop or Pause retire this observer too.

**Fallback.** If reliable completion and a permitted backstop are unavailable, use responsive, bounded checks of the exact source at useful points, allowing owner input and independent work between waits. Stop checking when further checks are not justified; don't block in an indefinite wait or promise unattended continuation. Record and tell the owner what is covered, what is not, the last confirmed state and the smallest next step if continuation needs a person. CI, a running deploy, another session, an internal resource or provider recovery are active waits, not owner decisions. For a deployment parked for external approval follow `parallel.md`, “Deployment approval”, `SKILL.md`, “Run state line”, and `night.md` in Night Mode, not a watcher. Updates follow `SKILL.md`, "Always", not a reporting timer.

## A frozen lead

A hook or reminder is not a guarantee of reaching a lead stuck inside its own turn. Prefer responsive native background completion to long foreground calls. If the owner interrupts a stuck turn or the lead crashes, follow `continuity.md`, "Resume"; reconcile the record with live state before doing anything again.
