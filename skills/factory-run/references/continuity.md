# Record, lead, stop, resume

## Session record

**Search before reading or updating a fact.** Use native text search for the exact task label at line start through its colon (`^- Task <key>:`). Escape the key in regex searches; use the exact alias for a renamed key. Return only positions, `rev` labels and `replaces` links, not history bodies. A lone initial entry is current; otherwise only the unique unreplaced entry in one intact chain is current, not the last match. Read only that entry and its referenced facts, found by exact anchored labels through the colon (`^- Fact <key> <kind> <name>:`; escape all literal values). Combine known exact lookups when useful. Skip unrelated reads, surrounding context and whole-record scans for a fact; if an earlier read is demonstrably retained, read only changes.

Hold affected actions if entries or pointers are stale, missing, duplicated, forked, broken or incomplete, or the record is legacy. For interrupted or legacy updates, widen only as needed to retired task labels (e.g. `^# Task T-22:`) and fact labels; a fact without its expected status can signal unfinished bookkeeping, not closed work. Reconcile aliases, original sources and any `Paused` checkpoint. Restore the current entry and its open obligations where needed; the record grants no authority.

Before writing it, keep it out of Git: add the line `.factory/` to the file named by `git rev-parse --git-path info/exclude`, unless it is there already.

Keep one file, `<main-checkout>/.factory/sessions/<id>.md` (`<id>`: date, time and a short task name). It starts with two lines, which `../../scripts/handover.sh` (beside the skills folder of the Factory repository this skill links to) reads (it never edits the record), so put nothing else on them:

```text
Lead: claude <Claude session id>
State: active
```

When the owner rules out Codex or limits providers, add `Hand-over: off` as soon as the record exists. For each Claude session bound to that run, append and verify `Conversation: <Claude session id>` if missing when it first acts, including Stop or Pause bookkeeping, not just takeover. Never remove these lines when changing leads. Refusals, ambiguity and report-only requests remain read-only. Do not use a conversation exposed to excluded work for a hand-over-enabled run; use a fresh conversation instead.

`Lead:` is `claude <session id>` or `codex <thread id, if known>`; `State:` is `active`, `waiting for owner`, `stopped` or `complete`.

Require exactly one `Lead:` and one `State:` line anywhere in the record. Missing or duplicate headers block ordinary work and hand-over until reconciled. To update a header invalidate its first byte in place with `#`, then append its replacement (for a pair invalidate both, then append both together). Preserve concurrent appends: never shift bytes, truncate or replace the record. Append each stop note in one write.

Keep `State:` the same as the run state line. Update this working note when a decision, dispatch, result, blocker or external action changes what comes next, and before yielding. Keep it short; point to the detail:

- objective, references, acceptance criteria and which remain open;
- classification, delivery limits, plan file, strategic revision pending or authorised and how, affected criteria, and every owner condition as given or already recorded, with its source or `source missing` (it still binds); keep unattributed notes and your own inferences separate and marked as such;
- per task, strategy or increment and revision debated, independent model and provider, rounds, findings, evidence, resolutions and any planning RCA and independent verification; note which conclusions still apply;
- one current status per exact ticket key or unique stable local name: `rev` gives the new fact's kind and name, then record the stage and all open obligations, blockers, pending effects and parked decisions. Point to details and shared plans, delivery units and decisions instead of copying them;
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

At those points append only material facts, not progress or tool logs. Label each by exact key, kind (decision, criterion, result or update) and unique name within that key and kind, not line number. Keep source, exact revision, relevant environment, and why and what's next when applicable. Without an explicit outcome for this attempt, record `verdict: unknown`: “verified” alone is not “passed”; never carry forward an older verdict. Example: `- Fact X result R2: worker report at abc123 (local) says “verified”; verdict: unknown.` `- Task X: rev result R2 replaces result R1; review; explicit outcome pending.` No separate status ID. Keep the task label and name the predecessor after `replaces` (omit for the initial status). The lead rechecks the current entry, reconciles changes and appends facts and status together in one atomic native append. Preserve concurrent appends; never shift, truncate or replace the record. If the host cannot do this, hold and report. Keep searchable aliases on rename; link splits to carry review rounds and both RCA counts forward.

Keep controls in place. Prefix all task and history lines, including excerpts and continuations; never copy control lines or lead/conversation IDs into them. Keep recovery IDs for workers and reviewers in prefixed entries. `session-log.md`, if present, is a recap, not a second record.

The authorised plan revision governs intent, not how to build it. For simple work needing no plan, use the objective and criteria here. Note material changes of approach and why; never use the note to change what the owner authorised.

## Lead

One session leads a run: the one on the `Lead:` line. Files beside the record (`<record>` without `.md`) override it:

- A pending Stop, `<record>.stop` or `State: stopped` blocks ordinary work and ordinary coverage, but is not proof of cessation. Follow "Stop" for pending or unverified cessation, "Pause" for safe-pause bookkeeping and "Resume" only after confirmation.
- A `<record>.stop.lifting-<session>` blocks work and other resumes. If its session is gone or this is your leftover after restart, merge back under “Resume”, step 3, even if active. Otherwise leave it alone; unknown ownership is not yours.
- `<record>.pause` exists: the owner asked for a pause. Start nothing ordinary; only the lead acts on it, by draining ("Pause").
- `<record>.handover/` exists: `../../scripts/handover.sh` (beside the skills folder of the Factory repository this skill links to) handed the run to the Codex thread named in its `info` file. Other sessions cancel and verify removal of ordinary run watchers, report that Codex leads and do nothing ordinary. Only the originating session may observe that verified Codex process under `health.md`, "Hand-over exit only".

After any interruption, failure, wake-up or resume and immediately before each ordinary action, check the record, all markers, then reread leadership, state and stop notes. Wait for that read-only result before acting. On a pending or changed Stop or inconsistent controls start nothing ordinary. A request not yet recorded is invisible; an intent arriving after clearance may race that action but blocks the next. Never promise atomic cancellation. Nothing takes the lead back automatically: only the owner returns it (verify the named Codex process is no longer running, stopping it if necessary; remove `<record>.handover/`; reopen the originating session and invoke the skill). This lifts no Stop or Pause. If Codex has ended with the run unfinished, the originating session reports that and this route, not a takeover. Before repeating any work, check for processes Codex started.

## Stop

**On receipt in any session**, cease dispatch and initiate stopping all work you control immediately, without waiting for a drain, acknowledgement or Resume. For each new request append `Stop pending: <line>` to the session `.md` before slow calls. Use a unique request ID, time with zone (or `unknown`), source, session and `code=<four random uppercase letters or digits>` not previously used for this run. The code is an optional reference, not authority. Wait for a separate read-only match, then append only `<line>` to `<record>.stop` (create if absent) and close it. Both prefixes belong only in `.md`: a tagged marker is not a raw line and cannot be confirmed. Never replay a known duplicate. Only a later `Stop confirmed: <line>` with the identical payload clears that intent.

**Who controls Stop.** The recorded lead confirms, subject to valid hand-over or owner-authorised return. On Stop the originating session may stop and verify the handed-over Codex process and its children after positively identifying them against `.handover/info` and the host. This neither returns leadership nor removes hand-over evidence. Never infer authority or exit from silence or a missing session ID in `ps`.

Only after verified death of an unreachable ordinary lead (no hand-over), including during merge-back, tell the owner how to designate a replacement: “Tell the chosen session: finish Stop only for run <id>.” Record the explicit designation, require the same cessation proof below and dispatch nothing. This permits only Stop bookkeeping, including recovery of a stranded lift, not ordinary takeover. A separate fresh owner Resume must follow confirmation. Other sessions stop what they control, notify the lead by an authorised route and return “Stop requested”, `Factory run: active`, naming anything they cannot stop and who controls it.

**Verify cessation.** The lead handles pending requests even on recovery. Check host and record for every controller, including one mid-dispatch: require acknowledgement of halted dispatch with outstanding calls accounted for, or verified exit. Recheck late starts. Verify every controlled worker, job and descendant has stopped, including relay and hand-over children. For a handed-over Codex lead verify the exact process as a controller, not by PID alone. Surviving controllers do stop bookkeeping only. Cancel and verify removal of actual run watchers including any hand-over observer (`health.md`). A signal, silence, marker or dead parent is not proof.

Preserve work, claims and the execution state needed to continue, including interruptions to a pause drain. Save the loaded skill folder and revision as in “Checkpoint” even for plain Stop (`unknown` if unverified). Once `.stop` exists remove only a `.pause` proven superseded by the owner's Stop; handle a concurrent request under “Pause while stopped”. Record and report effects beyond control (queued merge, deployment, automatic CI actions) separately. Until controlled cessation and state preservation are verified, name the blocker and controller, report `Factory run: active` even over a stale stopped header, never confirmation or a Resume command.

**Confirm in place.** Save evidence first. In a separate read-only call verify that evidence and each exact raw line in `.stop`. Account for writers: establish the append finished or was interrupted, not that the requesting session exited. A move may split open from write; restore missing lines from recorded intents and verify again. Only then append `Stop confirmed: <verbatim line>` to the `.md` for each request. Separately read back all confirmations and check no intent or lift remains before writing `State: stopped`. Recheck state, notes and marker separately before reporting. On interruption reverify and finish only missing steps; uncertainty stays pending.

**Current stop.** Require verified cessation or safe checkpoint, `State: stopped`, no unresolved request, drain or lift and an exact confirmation for the physical last raw line of `.stop`, never by timestamp or count. A verified older tokenless stop also qualifies when the saved confirmation and evidence establish this marker and no later request, even if the old marker is empty. A marker alone never suffices. On confirmation report the stop, effects and the Resume route with its fresh optional code. Record when confirmation was communicated; detached logs alone do not inform the owner.

## Pause

A pause brings the run to a verified safe point and stops it there with everything needed to resume. An owner stop ("Stop") is immediate and always wins over a pause. The owner asks with `/factory-run pause` (Claude Code), `$factory-run pause` (Codex) or the same words in a plain message; how to reach a busy lead is in your host file.

**Pause while stopped.** A Pause before or during a lift cancels that Resume. Keep `.stop` or merge back first. Even if already stopped, the controller verifies cessation and saved state without waiting for `.pause` to disappear. Record and acknowledge the request as already quiescent, not a new safe checkpoint. Recheck identity and contents; clear only that verified unchanged request and verify removal. Preserve and handle newer requests separately; if uncertain leave the marker and report the blocker. Finish or recheck Stop, start nothing ordinary and require a fresh Resume after confirmation.

**The request.** `<record>.pause` (an empty file is enough) is the owner's pending request, not a run state. The lead creates it when it receives the request; any other session asked to pause creates it for the lead and reports "Pause requested". It is the Factory's own mechanism: the owner creates it by hand only as a fallback, when no session can reach the lead. When the lead first sees it, write in the record at once the time it saw it (absolute, with time zone), where the request came from and when it was made if known (such as the marker's modification time), and any action that started between request and observation; write `unknown` for what you cannot establish, never a guess. In Night Mode, check then whether the stop time or condition has already been reached: if so, drain as below, then apply `night.md`, "End", instead of the pause's finish; the pause starts nothing new. The request persists through hand-over, compaction, crash recovery, native session restore, notifications and watcher callbacks. None is Resume: the lead only drains and checkpoints. Discard Resume during the drain and report what is holding up the pause ("Resume").

**Precedence.** While `<record>.pause` exists, nothing ordinary starts: no planning, claim, slot refill, worker replacement, independent task, Night next work, new review, push, merge, deployment or ticket change. Recheck “Lead” before each drain effect and finish step. On Stop abandon the drain and follow “Stop”; on inconsistent controls report the blocker.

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

**Monitoring during Pause.** Cancel and verify removal of ordinary run watchers and any hand-over exit observer as soon as the pause is observed, without stopping the drain. Use native results or bounded checks for the drain only; account for monitor cleanup before confirming the pause (`health.md`, "Keeping a run alive").

**Finish** after separately reading back the verified checkpoint, watcher retirement and standing `.pause`. Append a fresh pause finish line as in “Stop” to `.stop` (`.pause` guards it instead of an intent). Apply “Confirm in place” using the verified drain and checkpoint. Remove `.pause` after verifying stopped state and add the confirmation time to the timeline. On interruption verify any existing finish line and complete only missing bookkeeping. Recheck “Current stop”; if Stop intervenes never claim safe Pause.

**Tell the owner** the truth, in words; none of these is a `State:` value:

- **Pause requested:** recorded; the lead's acknowledgement not yet observed.
- **Pausing:** the lead has acknowledged and is waiting on a named operation, or cannot yet establish its state; `Factory run: active`.
- **Paused safely:** checkpoint, `.stop` and record agree; `Factory run: stopped`. Include all four lines below. Fill in the fresh code from the confirmed pause finish line. Copy each time from the record's timeline as an absolute time with time zone or `unknown` (the request time is `unknown` unless you know when it was made; never copy the observation time into it; a field never holds a description instead of a time):

  ```text
  Timeline: requested <time|unknown> · observed <time> · last decision <time> · last effect <time> · checkpoint <time> · confirmed <time>
  Between request and observation: <actions with their times | none | unknown>
  Factory update: ready | not ready because <what blocks it, and what you could not check>
  Resume: factory-run resume (optional code: factory-run resume <fresh code>)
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

**A stopped run** requires a fresh explicit owner Resume after verified confirmation: `/factory-run resume` (Claude Code), `$factory-run resume` (Codex) or plain `factory-run resume`, in this or a new conversation. The owner may append the current four-character code but need not. Ask the owner to identify the run if ambiguous; never choose by recency or code. Opening a conversation, bare invocation, “continue”, restore, hand-over, reminder or notification never resumes stopped work. Stop wins even in the same message. Discard requests received while stopping or draining or known to have been queued before confirmation, even with a correct code. Never retain, replay, correct or auto-fill one. Repeating Resume on an active run does nothing.

On a later owner request that is not a valid Resume, including a bare invocation or “continue”, reread controls. Report the verified stop and explicit Resume command (code optional) or the pending blocker without acting. A callback is not an owner request; skip duplicate updates.

On the owner's `resume`, in this order:

1. At receipt reread “Lead” controls and check “Current stop”. On a pending Pause discard Resume; the controller follows “Pause while stopped” if already stopped. Bind the request only to a stop already confirmed to the owner, never a later confirmation. Read the entire marker in place (e.g. `LC_ALL=C awk '{print NR ":" $0 "$"}' < "${record%.md}.stop"` with `record` the session `.md` path; `$` marks each line end). A failed or incomplete read blocks the lift; neither a hash nor the record substitutes. If supplied, the code must be exactly four uppercase letters or digits matching the physical last line of that read. Reject malformed, wrong, reused across distinct requests, stale or unverifiable codes, including any code for a tokenless stop. Never fall back to omission or an earlier line. On refusal leave everything unchanged and report as above.

   **Before every lift**, restore from the record and any `Paused` checkpoint the objective, mode, plan revision, task positions, obligations, limits (including provider limits), approvals, evidence and next authorised action. Compare the saved revision with the loaded skill folder's revision and local changes using both “Checkpoint” commands.

   Reconcile leadership, hand-over and live destinations as “Picking up work” says: heads, owner edits, base movement, pull request, CI and comments, ticket state and criteria (changes are not approved scope), claims, resources, Night window, approvals and any interrupted drain.

   For a legacy record or changed, missing or unknown revision, **tell the owner before moving `.stop`** what differs or is unknown and how the loaded skill can honour this run's identity, controls and authority. Name the saved mode and provider limits, work and supporting evidence, external effects, resources, Night delegation and next authorised action (including any hold). Use the saved values and reconciled facts, not readable headers, a matching path or project HEAD. If restoration, compatibility or reconciliation is uncertain, keep `.stop` and report what is missing.
2. Verify that this session may take the lead; write nothing yet. If `<record>.handover/` names this Codex thread, it already leads: leave `Lead:` as it is (`host-codex.md`). If it names another session, the lead comes back only as "Lead" says; until then keep `.stop` and tell the owner. Never delete `.handover/` as incidental cleanup.
3. Remove `.pause` only if the record and marker prove it is unchanged residue of the confirmed pause or superseded drain. Otherwise discard Resume and follow “Pause while stopped”. Wait for a separate read-only result confirming no intent, pause or lift and an absent unique destination. Move the marker alone with `mv -n <record>.stop <record>.stop.lifting-<your session id>`. Separately verify the move; exit status alone is insufficient. If not established, leave the record alone and report. Compare the entire moved file with step 1. A difference, uncertainty, pending Stop, new `.stop`, `.pause` or competing lift invalidates the request.

   On conflict or abandoned lift, **merge back**: register a fresh pending intent under “Stop”, append all moved lines to `.stop` (create if absent) ending the same append with that fresh line. Separately verify every line before removing only the recovered lift. On uncertainty delete nothing. Follow “Stop”; never retry Resume.

   Otherwise keep the lift while updating `Lead:` (unless step 2 leaves it) and `State: active` together. Overwrite only each header's first byte with `#` in place, then append replacements. Never insert bytes, truncate, rewrite a snapshot or use `sed -i`. Under `Hand-over: off` append `Conversation: <own Claude session id>` if missing, preserving earlier entries. **Wait for a separate read-only result** verifying unique correct headers, required conversation, unchanged lift and no unmatched intent, `.stop`, `.pause` or other lift. On conflict merge back. Only on success remove your lift alone, then verify removal separately.
4. Recheck “Lead”. A new Stop wins; a new `.pause` stands and drains. If ordinary work may continue under "Lead", reconcile and disclose operation coverage as "Picking up work" says. Reconciliation is required, not creation of a watcher.

A pending approval stays pending: wait on the work it covers, not on unrelated work. Keep approvals already given within their scope. Check Night Mode's stop rule before starting anything; at expiry follow `night.md`, "End". A resume never renews the delegation.

## Picking up work

On resume, after compaction or when handing work to a fresh model or worker, check "Lead" first. Reopen sources that changed or are missing from context even if marked as read. Give implementers the relevant decisions, constraints and all applicable criteria, including what must stay true. Identify open work, evidence and the next action. Pass references they can access or the needed content, not the transcript. For an initial reviewer, including a replacement, use the same blind brief from `factory-review`, never the working note or another reviewer's findings.

Recover the current facts from the record and its references. When picking up the run, including after compaction, restore the run-level objective, mode, limits (including provider limits), approvals, delivery state, Night delegation and stop rule, resources and next authorised action, as well as each task's current position and open items. For ordinary lookup of a task or fact, read only the matching entry and the references needed for it.

Start whole-run reconciliation from all current entries and their open items. Account for every key using anchored labels, including retired task and fact labels to find keys with no current entry. Return only labels and positions to find keys, then resolve each exact task label as in "Session record". Reconcile gaps before relying on the current entries. Before acting, check the actual worktree, head, running jobs and any worker results not yet accounted for. Compare the note with Git, the pull request, CI, tracker and deployment record as applicable (`deliver.md`, "Ticket status"). Assess late results against the original brief, plan revision and base, then current inputs and dependent work (`execute.md`), not arrival order. An unsent request is neither authority nor an action. Check pending requests at their destination; a queued merge is neither a merge nor a reason to request another. On authorised resume, reconcile only this run's recorded leftovers against live state, even if a removal reply was lost. Use `deliver.md`, "Cleanup", to remove only what is still present and safe. Use the results, keep work and proof that still apply, and redo only what changed inputs or conditions affect.

On authorised return to active work (resume, recovery, or a lead change including hand-over and return), reconcile live waits and monitors, reuse only verified current coverage and disclose gaps as `health.md`, "Keeping a run alive", says.
