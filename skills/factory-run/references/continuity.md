# Record, lead, stop, resume

## Session record

Before writing it, keep it out of Git: add the line `.factory/` to the file named by `git rev-parse --git-path info/exclude`, unless it is there already.

Keep one file, `<main-checkout>/.factory/sessions/<id>.md` (`<id>`: date, time and a short task name). It starts with two lines, which `../../scripts/handover.sh` (beside the skills folder of the Factory repository this skill links to) reads (it never edits the record), so put nothing else on them:

```text
Lead: claude <Claude session id>
State: active
```

When the owner rules out Codex, or limits which providers may see the work, add the line `Hand-over: off` as soon as the record exists: and, under it, `Conversation: <Claude session id>` for every Claude session that works on this run (never remove these lines, also when the `Lead:` changes): the hand-over script then sends nothing from those conversations, for this run or any later one. A new conversation is needed to hand over again.

`Lead:` is `claude <session id>` or `codex <thread id, if known>`; `State:` is `active`, `waiting for owner`, `stopped` or `complete`.

Keep `State:` the same as the run state line. Update this working note when a decision, dispatch, result, blocker or external action changes what comes next, and before yielding. Keep it short; point to the detail:

- objective, references, acceptance criteria and which remain open;
- classification, delivery mode, plan file, revision awaiting approval or exact revision authorised and how;
- for each task's planning debate, the debater's provider and model, points raised, evidence and how each point was settled;
- with several tasks, each task's status;
- who did what (`routing.md`, "Record"), workers still running, where their results are and which you have yet to act on;
- base, branch, worktree, commits;
- proof for each criterion, checks and review results, the head and relevant environment they cover, and what remains unproven;
- for each review debate, the trigger, parties, evidence and resolution;
- for each underlying cause, a short id, the findings it covers, which are open, and each round's fix and re-review result;
- for each root cause analysis, the evidence, why each fix failed, the root cause, the materially different approach and how to verify the cause is resolved;
- resources created, used, removed or retained (and why), and external actions (push, pull request, merge, deploy, ticket), distinguishing pending or queued requests from confirmed effects;
- unavailable models or providers and the work waiting on them;
- parked decisions and owner-only requests: the question, the state you checked and the authorised tools you tried first, and the work waiting on it;
- failures met and how they were recovered;
- the next authorised action or what must happen first.

The authorised plan revision governs intent, not how to build it. For simple work needing no plan, use the objective and criteria here. Note material changes of approach and why; never use the note to change what the owner authorised.

## Lead

One session leads a run: the one on the `Lead:` line. Files beside the record (`<record>` without `.md`) override it:

- `<record>.stop` exists: the run is stopped. Do nothing on it, except the bookkeeping that finishes a pause and, when the owner asks to resume, the read-only checks made before `.stop` is removed ("Pause", "Resume").
- `<record>.pause` exists: the owner asked for a pause. Start nothing ordinary; only the lead acts on it, by draining ("Pause").
- `<record>.handover/` exists: `../../scripts/handover.sh` (beside the skills folder of the Factory repository this skill links to) handed the run to the Codex thread named in its `info` file. Any other session does nothing on the run, deletes its scheduled check and reports that Codex leads; the session that handed over keeps its check, only to report a Codex that ends (`health.md`).

Check them, then the `Lead:` line, before acting after any interruption, failure, wake-up or resume. Nothing takes the lead back automatically: only the owner returns it (stop the Codex process, delete `<record>.handover/`, resume). If Codex has ended with the run unfinished, the session that handed over only reports that and these steps; it does not take the lead. Before repeating any work, check for processes Codex started.

## Stop

When the owner says stop, to any session: first create `<record>.stop`, then write `State: stopped`, stop your workers and background jobs, and delete your scheduled check. If `<record>.handover/` exists, also stop the Codex process named in its `info` file and whatever it started (check it is that process first). A stop supersedes a pending pause: once `.stop` exists, delete `<record>.pause` and note in the record that the stop interrupted a pause drain. Keep all work. Do not resume until the owner asks; then delete `<record>.stop`.

## Pause

A pause brings the run to a verified safe point and stops it there with everything needed to resume. An owner stop ("Stop") is immediate and always wins over a pause. The owner asks with `/factory-run pause` (Claude Code), `$factory-run pause` (Codex) or the same words in a plain message; how to reach a busy lead is in your host file.

**The request.** `<record>.pause` (an empty file is enough) is the owner's pending request, not a run state. The lead creates it when it receives the request; any other session asked to pause creates it for the lead and reports "Pause requested". It is the Factory's own mechanism: the owner creates it by hand only as a fallback, when no session can reach the lead. When the lead first sees it, note in the record when and from where it came. It persists through hand-over, compaction, crash recovery, a native session restore, background notifications and the scheduled check, and none of these is a resume: a lead that inherits a pending pause only drains and checkpoints. Only an explicit owner request resumes ("Resume"); `resume` during the drain does not cancel it: report what is holding up the pause.

**Precedence.** While `<record>.pause` exists, nothing ordinary starts: no planning, claim, slot refill, worker replacement, independent task, Night next work, new review, push, merge, deployment or ticket change. Check for `.stop` and `.pause` again before each action with an external or lasting effect. Any inconsistent combination of these files, `State:` and `Lead:` means no ordinary progress: report it.

**Drain by effect, not by the command's name.** Take from `night.md`, "End", only its principle: start nothing new and bring what is in progress to the nearest verified safe point. Do not re-read the tracker, finish a push, release claims or complete the run.

- Not yet dispatched: keep it; do not dispatch it.
- A local edit in progress: reach a recoverable point in the files and keep them as they are; no cosmetic commit, reset or clean.
- A writing worker: the host's native stop message where possible, otherwise the stop and process checks in `health.md`, "Relay runs". Confirm that it and its descendants have stopped, then inspect its whole tree (staged, unstaged, untracked).
- A push or other change already sent: verify its effect at the destination; do not start its next step.
- A queued merge or auto-merge: withdraw it if that is supported, authorised and verified; otherwise follow its automatic effects to a safe point; otherwise name it as what blocks the pause.
- A deployment or migration in a protected phase: only the minimum authorised protection or recovery step, not the next delivery goal.
- Read-only CI may finish outside; read it on resume. CI that merges or deploys is an action with an effect.
- A reviewer or debater: keep a completed result for what it actually reviewed; a partial one is evidence, not approval. On resume, continue with the same reviewer where possible. An interrupted local check is rerun before its gate.
- An active comparison: pausing does not stop exposure; before confirming, follow `experiment-operations.md`, "Protect people first".
- An external effect you cannot account for: reconcile it; never repeat it.

**Resources.** Keep unfinished tasks' claims, shared-use registrations while the resource is still needed, worktrees, branches and pull requests. Release a temporary exclusive reservation this run owns once its protected operation has ended; never release a project safety lock outside its safe boundary. Stop a disposable process only after proving its identity, its ownership, that nobody else uses it and that it holds no unique state. `parallel.md` and `deliver.md`, "Cleanup", apply as written. A pause is neither parking nor a ticket transition (`deliver.md`, "Ticket status").

**Checkpoint.** In the record, under a `Paused` heading (no new file): what "Session record" asks for, plus each task's remaining obligations, external requests pending versus confirmed, each ticket's actual state as read (or `unverified`), the Factory version (source, revision, any known local divergence) and the next step. Keep the `Hand-over: off` and `Conversation:` lines exactly as they are.

**Finish** in this order: save the verified checkpoint, create `<record>.stop`, write `State: stopped`, delete `<record>.pause`, delete the scheduled check. These last steps are allowed after `.stop` exists.

**Tell the owner** the truth, in words; none of these is a `State:` value:

- **Pause requested:** recorded; the lead's acknowledgement not yet observed.
- **Pausing:** the lead has acknowledged and is waiting on a named operation, or cannot yet establish its state; `Factory run: active`.
- **Paused safely:** checkpoint, `.stop` and record agree; `Factory run: stopped`. Say separately whether the installation is ready for a Factory update, and what blocks it.

**Factory update.** A safely paused run is not active; a requested or draining one is. An installation is ready for an update only when no run on it is active or draining and no local process or resource that depends on it could be affected: relay or worker processes, a handed-over Codex process, services or tools started from the installed skills or `~/.factory/vendor`, the hooks of a live session. Name what you could not check, such as runs in other projects. Never update automatically. On resume after an update, the recorded version is evidence, not proof: the run is compatible only if the loaded version can interpret its identity, lead and hand-over controls, stop and pause, owner authorisation and provider limits, work and evidence, external requests, resources and Night Mode. Never infer authority from Git, a pull request or a ticket state; park what cannot be established. A version that predates `.pause` is not supported; `.stop` still protects the run from it.

| | Safe pause | Owner stop | Night expiry | Crash |
|---|---|---|---|---|
| Started by | owner | owner | the delegated time or condition | nobody |
| Work in progress | to the nearest verified safe point | stopped at once ("Stop") | `night.md`, "End" | find what remains and what happened |
| Confirmation | verified stop, or the named blocker | the stop and the effects still open | the Night report | nothing assumed |
| `State:` | `active` while draining, then `stopped` with a checkpoint | `stopped` | `complete` | as last saved |
| Claims | kept | no abandonment inferred | given up | reconciled |
| Continues | on the owner's request | on the owner's request | as a new normal run | existing recovery, which lifts no stop or pause |

## Resume

The owner resumes with the host's own resume where the session has ended, then invokes `factory-run resume` (or `factory-run` again); this reloads the skill and its stop check. Read the record and the files in "Lead". If the owner asked, the session they resumed and re-invoked the skill in writes its own id on the `Lead:` line. A Claude lead restores the scheduled check (`health.md`). A Codex lead has none and follows `host-codex.md`, "Stop check", instead.

A stopped run needs the owner's request to resume, and the request must identify this run. Keep `<record>.stop` while you read the record (its `Paused` checkpoint, if any), the current skill, the lead and `<record>.handover/` (to take the lead back follow only "Lead"; never delete `.handover/` as incidental cleanup) and the live destinations. Reconcile as "Picking up work" says: heads, owner edits, base movement, pull request, CI and comments, ticket state and criteria (changed criteria are not adopted as approved scope without reconciliation), claims, resources, the Night window and the scope of approvals; after a Factory update, also compatibility ("Pause"). If compatibility cannot be established, keep `.stop` and report exactly what is missing. Only then delete `.stop`, write `State: active` and restore the scheduled check. After a stop that interrupted a pause drain, reconcile whatever the drain left mid-way ("Picking up work"). A `<record>.pause` still present is either residue of the finish or of such a stop (delete it) or a request made since (it stands; tell the owner).

A pending approval stays pending: wait on the work it covers, not on unrelated work. Keep approvals already given within their scope. Check Night Mode's stop rule before starting anything; at expiry follow `night.md`, "End". A resume never renews the delegation.

## Picking up work

On resume, after compaction or when handing work to a fresh model or worker, check "Lead" first. Recover the current facts from the record and its references. Reopen sources that changed or are missing from context even if marked as read. Give implementers the relevant decisions, constraints and all applicable criteria, including what must stay true. Identify open work, evidence and the next action. Pass references they can access or the needed content, not the transcript. For an initial reviewer, including a replacement, use the same blind brief from `factory-review`, never the working note or another reviewer's findings.

Before acting, check the actual worktree, head, running jobs and any worker results not yet accounted for. Compare the note with Git, the pull request, CI, tracker and deployment record as applicable (`deliver.md`, "Ticket status"). An unsent request is neither authority nor an action. Check pending requests at their destination; a queued merge is neither a merge nor a reason to request another. On authorised resume, reconcile only this run's recorded leftovers against live state, even if a removal reply was lost. Use `deliver.md`, "Cleanup", to remove only what is still present and safe. Use the results, keep work and proof that still apply, and redo only what changed inputs or conditions affect.
