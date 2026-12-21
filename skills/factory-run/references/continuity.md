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
- classification, delivery limits, plan file, strategic revision pending or authorised and how, conditions and affected criteria;
- per task, strategy or increment and revision debated, independent model and provider, rounds, findings, evidence, resolutions and any planning RCA and independent verification; note which conclusions still apply;
- each task's current entry, keyed by its exact ticket key or a unique stable local name: stage, status, every open obligation, blocker, pending effect and parked decision, with pointers to the relevant named facts and any shared plan, delivery unit or decision;
- who did what (`routing.md`, "Record"), workers still running, where their results are and which you have yet to act on;
- base, branch, worktree, commits;
- proof for each criterion, checks and review results, the head and relevant environment they cover, and what remains unproven;
- for each review debate or adjudication, the trigger, parties, evidence and resolution;
- for each underlying cause, a short id, the findings it covers, which are open, and each round's fix and re-review result;
- the delivery unit's review round; for each root cause analysis, same-cause or at the round checkpoint (`factory-review`, "Round checkpoint"), the evidence, why each fix failed or each later finding got through, the root cause, the materially different approach and how to verify the cause is resolved;
- known issues with their follow-up links, and proposed instruction changes from review misses;
- resources created, used, removed or retained (and why), and external actions (push, pull request, merge, deploy, ticket), distinguishing pending or queued requests from confirmed effects;
- unavailable models or providers and the work waiting on them;
- parked decisions and owner-only requests: the question, the state you checked and the authorised tools you tried first, and the work waiting on it;
- failures met and how they were recovered;
- the next authorised action or what must happen first.

The lead updates the current entry in place and appends only material facts at those same update points. One task needs just one status entry and its named facts. Use simple locators such as `- Task ASTF-223:` and `- Fact ASTF-223 decision plan-r2:`: each fact has an exact key, kind (decision, criterion, result or update) and distinct name. Keep its source, exact revision and relevant environment, and the reason and next step when applicable. Correct by appending and repointing, not erasing. Keep old keys as searchable aliases on rename; on split link the lineage so review rounds and both RCA counts carry forward. Point each task to a shared fact rather than copying it. Preserve concurrent appends.

Prefix every task and history line, including continuations and excerpts, so none looks like a control line. Leave the authoritative controls where their own rules put them; never copy them or lead/conversation IDs into task entries or history. Worker and reviewer thread IDs needed for recovery stay in prefixed entries. A separate `session-log.md`, if present, is only a recap; do not write a second record.

The authorised plan revision governs intent, not how to build it. For simple work needing no plan, use the objective and criteria here. Note material changes of approach and why; never use the note to change what the owner authorised.

## Lead

One session leads a run: the one on the `Lead:` line. Files beside the record (`<record>` without `.md`) override it:

- A pending Stop, `<record>.stop` or `State: stopped` blocks ordinary work and ordinary coverage, but is not proof of cessation. Follow "Stop" for pending or unverified cessation, "Pause" for safe-pause bookkeeping and "Resume" only after confirmation.
- A `<record>.stop.lifting-<session>` file also blocks ordinary work and new Resume requests. If that session is gone, append the file's lines to `<record>.stop` (creating it) and verify they are present before deleting the lift. Check "Stop" before reporting or setting the state; otherwise leave the lift to its session.
- `<record>.pause` exists: the owner asked for a pause. Start nothing ordinary; only the lead acts on it, by draining ("Pause").
- `<record>.handover/` exists: `../../scripts/handover.sh` (beside the skills folder of the Factory repository this skill links to) handed the run to the Codex thread named in its `info` file. Other sessions cancel and verify removal of ordinary run watchers, report that Codex leads and do nothing ordinary. Only the originating session may observe that verified Codex process under `health.md`, "Hand-over exit only".

Check the controls, `State:` and `Lead:` before acting after any interruption, failure, wake-up or resume. Nothing takes the lead back automatically: only the owner returns it (verify the named Codex process is no longer running, stopping it if necessary; remove `<record>.handover/`; reopen the originating session and invoke the skill). This lifts no Stop or Pause. If Codex has ended with the run unfinished, the originating session reports that and this route, not a takeover. Before repeating any work, check for processes Codex started.

## Stop

When the owner says stop, to any session: cease dispatch and immediately append the time and source to `<record>.stop` (creating it if needed), before slow cancellation calls, so the hand-over hook sees the marker. Initiate stopping all work you control, including monitors, without waiting for a pause drain, acknowledgements or a Resume. Do not reapply a known duplicate request. The controlling session, including a lead that finds a `.stop` it did not create, verifies cessation of its workers, background jobs and monitors (for a relay, its child too: `health.md`, "Relay runs"). A session that does not control the work signals the lead by an authorised route and reports what it cannot stop and who controls it. If `<record>.handover/` exists, also identify, stop and verify the Codex process and what it started; a hook's signal is not proof. Once `.stop` exists, delete a superseded `<record>.pause` and note the interrupted drain. Keep all work and record effects beyond control, such as a queued merge, a running deploy or CI that merges or deploys. Report pending cessation or any blocker without confirming the run stopped. Write `State: stopped` and confirm only after verifying cessation and preserving state, then give the route in "Resume".

A stop never waits for a resume. If a resume has just moved `.stop` aside ("Resume", step 3), your append creates `.stop` again and that resume sees it.

## Pause

A pause brings the run to a verified safe point and stops it there with everything needed to resume. An owner stop ("Stop") is immediate and always wins over a pause. The owner asks with `/factory-run pause` (Claude Code), `$factory-run pause` (Codex) or the same words in a plain message; how to reach a busy lead is in your host file.

**The request.** `<record>.pause` (an empty file is enough) is the owner's pending request, not a run state. The lead creates it when it receives the request; any other session asked to pause creates it for the lead and reports "Pause requested". It is the Factory's own mechanism: the owner creates it by hand only as a fallback, when no session can reach the lead. When the lead first sees it, write in the record at once the time it saw it (absolute, with time zone), where the request came from and when it was made if known (such as the marker's modification time), and any action that started between request and observation; write `unknown` for what you cannot establish, never a guess. In Night Mode, check then whether the stop time or condition has already been reached: if so, drain as below, then apply `night.md`, "End", instead of the pause's finish; the pause starts nothing new. The request persists through hand-over, compaction, crash recovery, native session restore, notifications and watcher callbacks. None is Resume: the lead only drains and checkpoints. Discard Resume during the drain and report what is holding up the pause ("Resume").

**Precedence.** While `<record>.pause` exists, nothing ordinary starts: no planning, claim, slot refill, worker replacement, independent task, Night next work, new review, push, merge, deployment or ticket change. Check for `.stop` and `.pause` again before each action with an external or lasting effect. Any inconsistent combination of these files, `State:` and `Lead:` means no ordinary progress: report it.

**Drain by effect, not by the command's name.** Take from `night.md`, "End", only its principle: start nothing new and bring what is in progress to the nearest verified safe point. Do not re-read the tracker, finish a push, release claims or complete the run.

- Not yet dispatched: keep it; do not dispatch it.
- A local edit in progress: reach a recoverable point in the files and keep them as they are; no cosmetic commit, reset or clean.
- A writing worker: the host's native stop message where possible, otherwise the stop and process checks in `health.md`, "Relay runs". Confirm that it and its descendants have stopped, then inspect its whole tree (staged, unstaged, untracked).
- A push or other change already sent: verify its effect at the destination; do not start its next step.
- A queued merge or auto-merge: withdraw it if that is supported, authorised and verified; otherwise follow its automatic effects to a safe point; otherwise name it as what blocks the pause.
- A deployment or migration in a protected phase: only the minimum authorised protection or recovery step, not the next delivery goal.
- Read-only CI may finish outside; read it on resume. CI that merges or deploys is an action with an effect.
- A reviewer, debater or local check still running: stop it, or let it reach a verified boundary (its complete result), and account for it before "Paused safely". Name any you leave running: it counts against update readiness, and one whose effects you cannot establish is a blocker. A completed result counts for what it actually reviewed; a partial one is evidence, not approval. On resume, continue with the same reviewer where possible; rerun an interrupted local check before its gate.
- An active comparison: pausing does not stop exposure; before confirming, follow `experiment-operations.md`, "Protect people first".
- An external effect you cannot account for: reconcile it; never repeat it.

**Resources.** Keep unfinished tasks' claims, shared-use registrations while the resource is still needed, worktrees, branches and pull requests. Release a temporary exclusive reservation this run owns once its protected operation has ended; never release a project safety lock outside its safe boundary. Stop a disposable process only after proving its identity, its ownership, that nobody else uses it and that it holds no unique state. `parallel.md` and `deliver.md`, "Cleanup", apply as written. A pause is neither parking nor a ticket transition (`deliver.md`, "Ticket status").

**Checkpoint.** In the record, under a `Paused` heading (no new file): what "Session record" asks for, plus each task's remaining obligations, external requests pending versus confirmed, each ticket's actual state as read (or `unverified`), the timeline (request, observation, last decision, last effect, checkpoint, then confirmation, plus any action started between request and observation, each with its absolute time or `unknown`), the Factory version actually loaded: the folder this skill was loaded from (never assume it is the installed copy) and its revision, found with `git -C <folder> log -1 --format=%H -- .` and `git -C <folder> status --short -- .` for local changes, or `unknown` if that fails, prints nothing, or shows local changes; then the base and each branch head, and the next step. Keep the `Hand-over: off` and `Conversation:` lines exactly as they are.

**Monitoring during Pause.** Cancel and verify removal of ordinary run watchers as soon as the lead observes the pause, without stopping the drain. Use native results or bounded checks for the drain only; account for monitor cleanup before confirming the pause (`health.md`, "Keeping a run alive").

**Finish** in this order: save the verified checkpoint, create `<record>.stop`, write `State: stopped`, delete `<record>.pause`, add the confirmation time to the timeline. These last steps are allowed after `.stop` exists.

**Tell the owner** the truth, in words; none of these is a `State:` value:

- **Pause requested:** recorded; the lead's acknowledgement not yet observed.
- **Pausing:** the lead has acknowledged and is waiting on a named operation, or cannot yet establish its state; `Factory run: active`.
- **Paused safely:** checkpoint, `.stop` and record agree; `Factory run: stopped`. Give the route in "Resume". The message always contains these three lines as written, copying each time from the record's timeline, each value an absolute time with time zone or `unknown` (the request time is `unknown` unless you know when it was made; never copy the observation time into it; a field never holds a description instead of a time):

  ```text
  Timeline: requested <time|unknown> · observed <time> · last decision <time> · last effect <time> · checkpoint <time> · confirmed <time>
  Between request and observation: <actions with their times | none | unknown>
  Factory update: ready | not ready because <what blocks it, and what you could not check>
  ```

**Factory update.** A safely paused run is not active; a requested or draining one is. An installation is ready for an update only when no run on it is active or draining and no local process or resource that depends on it could be affected: relay or worker processes, a handed-over Codex process, services or tools started from the installed skills or `~/.factory/vendor`, the hooks of a live session. Name what you could not check, such as runs in other projects. Never update automatically. On resume after an update, the recorded version is evidence, not proof: the run is compatible only if the loaded version can interpret its identity, lead and hand-over controls, stop and pause, owner authorisation and provider limits, work and evidence, external requests, resources and Night Mode. Never infer authority from Git, a pull request or a ticket state; park what cannot be established. Going back to a version that predates `.pause` is not supported; `.stop` only keeps such a version from acting on the run.

| | Safe pause | Owner stop | Night expiry | Crash |
|---|---|---|---|---|
| Started by | owner | owner | the delegated time or condition | nobody |
| Work in progress | to the nearest verified safe point | cease dispatch and initiate stopping at once ("Stop") | `night.md`, "End" | find what remains and what happened |
| Confirmation | verified stop, or the named blocker | the stop and the effects still open | the Night report | nothing assumed |
| `State:` | `active` while draining, then `stopped` with a checkpoint | `stopped` only after verification | `complete` | as last saved |
| Claims | kept | no abandonment inferred | given up | reconciled |
| Continues | only on the owner's `resume` | only on the owner's `resume` | as a new normal run | existing recovery, which lifts no stop or pause |

## Resume

**An active run** whose host session ended: the owner uses the host's own resume and invokes `factory-run` again, which reloads the skill and its hooks. Apply "Lead" first: a pending or unresolved Stop blocks active recovery. If the owner asked and this session may lead, write its id on `Lead:`. Continue as "Picking up work" says. A pending `.pause` is still only drained ("Pause").

**A run under Stop or Pause** does no ordinary work until confirmed and then explicitly resumed by the owner for this run. Never accept, retain or replay Resume received during stopping or draining, or known to have been queued before confirmation. A bare invocation, “continue”, recovery, hand-over, reminder or notification is not Resume. While cessation or a lift is unresolved, report the blocker without confirming Stop or giving a command. On verified confirmation give the explicit route: `/factory-run resume` (Claude Code), `$factory-run resume` (Codex), or `factory-run resume` in plain words, in the form required by the run's stop controls. If those controls require a fresh token, only the command with the latest confirmed token is valid; never offer a bare alternative. A repeated Resume on an already active run does not dispatch or lift anything again.

On a later owner request bound to the run that is not a valid Resume (including “continue”), recheck the stop controls. If the run is still verified stopped, report that and show the current verified Resume route again; start no ordinary work. Stale callbacks are not owner requests: disclose neither the Resume command nor any token, and skip duplicate updates. If reporting confirmed Stop in response to a notice, say only that the run is stopped and that the owner must resume it.

On the owner's `resume`, in this order:

1. Keep `<record>.stop` and change nothing yet; note its content. Read the record (its `Paused` checkpoint, if any), the skill copy now loaded, the lead and `<record>.handover/`, and the live destinations. Reconcile as "Picking up work" says: heads, owner edits, base movement, pull request, CI and comments, ticket state and criteria (changed criteria are not adopted as approved scope without reconciliation), claims, resources, the Night window and the scope of approvals; after a stop that interrupted a pause drain, whatever the drain left mid-way; the Factory version: find the loaded skill folder's revision the same way as at the checkpoint and compare; if it differs, or either is `unknown`, tell the owner and establish compatibility as "Pause", "Factory update", says before step 2. If any of this cannot be established, keep `.stop` and report exactly what is missing.
2. Take the lead: write this session's id on `Lead:`. If `<record>.handover/` names this Codex thread, it already leads: leave `Lead:` as it is (`host-codex.md`). If it names another session, the lead comes back only as "Lead" says; until then keep `.stop` and tell the owner. Never delete `.handover/` as incidental cleanup.
3. Move `<record>.stop` aside in one step under a name of your own, without replacing anything: `mv -n <record>.stop <record>.stop.lifting-<your session id>`; if `.stop` did not move, end the resume and report. Compare the moved file with what you noted in step 1. If it differs, or a new `<record>.stop` has appeared, a newer stop arrived: append the moved file's lines to `<record>.stop` (creating it), verify them before deleting the moved file, discard the Resume and follow "Stop". Otherwise delete the moved file, then write `State: active` and look once more: on a new Stop, discard the Resume and follow "Stop", not a stopped report. Then deal with a `<record>.pause` still present: residue of the finish or of a stop during the drain (delete it), or a request made since (it stands; tell the owner).
4. If ordinary work may continue under "Lead", reconcile and disclose operation coverage as "Picking up work" says. Reconciliation is required, not creation of a watcher.

A pending approval stays pending: wait on the work it covers, not on unrelated work. Keep approvals already given within their scope. Check Night Mode's stop rule before starting anything; at expiry follow `night.md`, "End". A resume never renews the delegation.

## Picking up work

On resume, after compaction or when handing work to a fresh model or worker, check "Lead" first. For a task fact, use native text search in the known record for the exact current key (or its alias), including its delimiter so `ASTF-22` cannot match `ASTF-223`. Read the current entry, then only the named fact if needed: search for its exact label and read just its lines or bounded heading, not the whole record even to locate it, or all of that task's history. A line number is a locator, not an identity. Read just changes if the earlier read is demonstrably retained. If pointers are stale, missing, duplicated or conflicting, or the record predates them, widen only as needed and reconcile the original sources, including any `Paused` checkpoint; hold an uncertain action. A note confers no authority.

Reopen sources that changed or are missing from context even if marked as read. Give implementers the relevant decisions, constraints and all applicable criteria, including what must stay true. Identify open work, evidence and the next action. Pass references they can access or the needed content, not the transcript. For an initial reviewer, including a replacement, use the same blind brief from `factory-review`, never the working note or another reviewer's findings.

Selective lookup does not replace whole-run reconciliation: start from all current entries and open items. Before acting, check the actual worktree, head, running jobs and any worker results not yet accounted for. Compare the note with Git, the pull request, CI, tracker and deployment record as applicable (`deliver.md`, "Ticket status"). For example, assess a late result against its original brief, plan revision and base, then against current inputs and dependent work (`execute.md`), not arrival order. An unsent request is neither authority nor an action. Check pending requests at their destination; a queued merge is neither a merge nor a reason to request another. On authorised resume, reconcile only this run's recorded leftovers against live state, even if a removal reply was lost. Use `deliver.md`, "Cleanup", to remove only what is still present and safe. Use the results, keep work and proof that still apply, and redo only what changed inputs or conditions affect.

On authorised return to active work (resume, recovery, or a lead change including hand-over and return), reconcile live waits and monitors, reuse only verified current coverage and disclose gaps as `health.md`, "Keeping a run alive", says.
