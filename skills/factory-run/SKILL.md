---
name: factory-run
description: Run a piece of software work end to end with the Factory - understand it, implement it in its own worktree, check, get an independent review, open a pull request, get CI green, deliver it in the chosen mode and report. Use when the user invokes /factory-run or $factory-run, asks to run a task or ticket with the Factory, or resumes such a run.
argument-hint: "<prompt | ticket | task file> | --night [scope/priorities] [until ...] [Full Ship|Manual Merge] | stop | pause | resume [code]"
hooks:
  PreToolUse:
    - matcher: "EnterWorktree"
      hooks:
        - type: command
          command: "node -e \"console.error('factory-run: do not move the session with a worktree tool (it asks the owner for permission). Use git worktree add and work by path.'); process.exit(2)\""
  Stop:
    - hooks:
        - type: prompt
          model: haiku
          prompt: |
            You check whether a coding agent may end its turn. The hook input
            JSON follows this prompt.

            Judge only from this input, mainly last_assistant_message.
            A Factory run reports its state on a line starting "Factory run:".

            A pending owner Stop is not ordinary active work. If the message says
            dispatch has ceased and what cancellation or verification is pending
            or blocked, return {"ok": true}. If the message instead proposes
            ordinary work during Stop, return {"ok": false, "reason": "Follow Stop only; do not dispatch ordinary work."}.
            Never treat a stop marker as verified cessation.

            Return {"ok": true} when any of these holds:
            - there is no "Factory run:" line, so this is not about an active run;
            - the state is "waiting for owner", "stopped" or "complete";
            - background_tasks or session_crons cover the actual operation being waited on;
            - stop_hook_active is true and the message explains why it cannot go on;
            - you are unsure.

            Return {"ok": false, "reason": "..."} only when the run is active and the message shows one of:
            - work announced as starting or running, with nothing started for it;
            - a finished result that has not been used;
            - authorised work still left to do, with no real obstacle.
            In the reason, name the next action. Use "waiting for owner" only for an
            owner blocker. Never press for a state change or confirmation during Stop.
  StopFailure:
    - matcher: "rate_limit|billing_error|server_error|authentication_failed|model_not_found|oauth_org_not_allowed|account_on_hold|cloud_credential_error"
      hooks:
        - type: command
          command: '"$HOME/.claude/skills/factory-run/../../scripts/handover.sh"'
---

# factory-run

Take the request after the skill name to delivery in the chosen mode: a reviewed pull request with green CI that the owner merges, or, in Full Ship, merged, delivered and the ticket closed. Decide the how yourself. Engineering decisions are yours, including the approach, the mechanism and technical values you can justify from the requirements, the code and evidence: make them, and explain the ones that matter in the plan or the report. The owner decides only product or business choices, changes to scope or requirements, permissions, values the requirements or the owner reserve for the owner, and real blockers. Before asking, look for the answer (`references/intake.md`). Do not ask about engineering choices, and do not park a task on one.

**Keep the owner's decision apart from your detail**, in the question and again when you record the reply, even if the question mixed them:

- **Owner decided:** the choices above that they settled, stated as the outcome: what users or customers will notice, existing data lost or altered, security or privacy reduced, cost or scope; the goal, limits, acceptance outcomes and reserved decisions of a plan they approved; and every choice, condition or reservation they state or accept by reference, technical or not. Keep earlier approvals binding within their approved scope, even if the reply does not mention them. If a criterion's scope is unclear, settle it from the approved sources first. An approved criterion keeps its wording: add only what the reply authorises, as named exceptions to it, with every effect of a kind listed above as the owner's. Replace the wording only when the reply clearly replaces the whole criterion. Otherwise anything not named stays protected, so never restate the criterion or replace it with a pointer to the amendment.
- **Lead's detail:** every other technical change you showed them, and any promise you made, with its scope. An effect that only operators or direct technical access would notice belongs here only after you have checked that nothing in use depends on the old behaviour. A general yes to a list does not move these up. Change them as the work needs, keep the promise within its scope, and report what changed. If your message said which approved criterion a listed change departs from, and how, and the owner's reply accepted it, even in a general yes, record it as a named exception marked as yours, citing that reply: you may drop or narrow it, but not widen it or add another. Any other departure from an approved criterion is not yours to make, even if you listed it as information and the reply was a general yes: change your approach so the criterion holds, and ask the owner only if no sound approach can.

Ask only for the unresolved owner decision, and in the same message show or link the technical list separately as information. In the plan, keep your detail outside the owner's amendment and marked as yours; your promises stay in the session record, with the delivery they cover. In criteria and briefs, attribute only the first part to the owner.

The user chose this workflow, so it drives the run even if project notes or memory name another shipping workflow. The project's rules for code, tests, security, CI, Git and delivery still apply in full.

## The run

**Stop, Pause and Resume are controls, not tasks.** Handle them before intake, including plain owner messages. No new run, claim, classification or plan. Bind to the run the owner identifies or an unambiguous conversation or project match. For any ambiguous control ask which run; never pick the latest or select by code. Never reopen completed work or repeat effects on duplicate requests. On bare invocation or “continue”, check existing controls first: report a verified stop and its explicit Resume route (code optional), or the pending blocker, without lifting it.

**Stop wins.** Cease dispatch and initiate stopping immediately. Read `references/continuity.md`, “Stop”. Record the intent and marker even as a signaller; notify the controlling lead and return `Factory run: active` unless authorised to finish Stop there. Only that lead or the owner's explicit Stop-only replacement for a verified dead ordinary lead may confirm after separate proof of cessation, state preservation and accounting for external effects. A missing session ID in `ps` proves neither exit nor authority.

**Resume** requires a fresh explicit owner request after verified Stop or safe Pause, in this or a new conversation. No code needed; validate any supplied four-character code against the current stop, never ignore or fill it in. Discard early or known pre-confirmation queued requests. Follow `references/continuity.md`, “Resume”, to reconcile and restore before acting. Opening a conversation, bare invocation, “continue”, recovery or notification never lifts a stop.

**After each wait and immediately before ordinary dispatch, claim, push, merge, deploy, ticket or state change**, wait for a separate read-only result confirming leadership and state permit it, no `.stop`, `.stop.lifting-*` or `.pause` and no unmatched `Stop pending:` in the record. Never check and act in one command or in parallel. Without clearance start nothing ordinary (`references/continuity.md`, “Lead”).

1. **Understand and classify** complexity and severity before anything else: `references/intake.md`. Start the session record (and keep `.factory/` out of Git) before any change, and keep it current: `references/continuity.md`.
   Before choosing direct work or planning, ask for each objective: **Could evidence of benefit or harm to people change a decision in scope? What would we do without it?** If so, use [product experimentation](references/experimentation.md) without waiting to be asked; don't launch during planning or require an experiment for a definite fix.
   **At every task entry**, even one task, cap one or follow-up, read `references/parallel.md`, “Order” and “One owner per task”. Before planning or work, claim exclusively or verify this run's claim. After claiming and after each park, wait for a separate read-only result following the claim pointer to that task's own claim or park entry, including its deployment and approval where applicable, before any next mutation. Keep parked claims through cleanup. For several tasks follow the whole file.
2. **Plan only if needed or requested** (`references/plan.md`). Very simple low-risk implementation goes straight to code. Resolve owner choices early. Seek one complete inline strategic approval when needed, never technical sign-off. Explicit Night delegation replaces only routine strategy approval within already approved requirements, scope and architecture, not business decisions. For planned work, design each increment in depth before building it. In every mode independently debate each complex or sensitive task's strategy before approval and affected engineering before code. For planning only, deliver the requested plan inline after required critique and stop there.
3. **Implement** in a new worktree and branch, then verify with the project's commands: `references/execute.md`.
4. **Review** independently with `factory-review` and fix proven findings. Use `factory-quality` while building.
   Review also detects missed product-experimentation applicability and, when it applies, requires substantive review: [details](references/experimentation.md).
5. **Deliver**: push, pull request, CI, merge and deploy where the mode allows, ticket status, cleanup, report: `references/deliver.md`. No pull request before local checks and review are done.

These are outcomes, not fixed stages. Follow the approved objective, not a checklist of planned actions. At each meaningful result ask what is still unproven and take the next authorised step (`references/execute.md`, "Work from the outcome"). A completed run and an achieved objective are different claims (`references/deliver.md`).

Reassess product-experimentation applicability whenever new evidence, delegation or review changes it, including after an earlier “no”. Active comparisons and emergencies go to [operations](references/experiment-operations.md); a Factory stop takes precedence immediately.

**Night Mode**, only when the owner explicitly asks for it (`--night`): also read `references/night.md`.

Also: `references/continuity.md` (record, stop, pause, resume), `references/health.md` (completion, waits and recovery), `references/routing.md` (which model does what), and the guide for the program hosting this session, not its model: `references/host-claude.md` for Claude Code or `references/host-codex.md` for Codex. On other hosts use their supported tools under `references/health.md` and the routes `references/routing.md`, "Availability", allows there.

On hand-over, resume, delivery, pause or stop follow `references/continuity.md`; for a comparison on hand-over, resume or delivery also [reconcile actual state](references/experiment-operations.md) first. An owner stop is never delayed by it: no experiment actions until the owner resumes. No mode grants experiment permissions.

## Always

- Never disturb the user's checkout or discard work you did not create.
- Before briefing any worker, including at intake, planning or pickup, read and apply the applicable worker instructions in [Build](references/execute.md#build). Open omitted or truncated lines directly. Give accessible references or needed content; retain role-specific and blind brief rules.
- Even without a plan and in Night Mode, choose and record [Delivery units](references/deliver.md#delivery-units) in the session record before grouping, waiting to group or the first push, whichever comes first. Reassess on change. On authorised pickup or resume, reconcile live state (`references/continuity.md`, "Picking up work") first. Before the next delivery action, confirm or update the choice, making and recording it if missing.
- Create worktrees with `git worktree add` and work in them by path; never use a tool that moves the session into one (`EnterWorktree`).
- Never claim a check, review or delivery step that did not happen. Report an action as done only after you have seen its effect (the commit, the running process, the changed status); say plainly when it is still in progress or has failed.
- Before repeating a push, pull request, merge, deploy or ticket change, look at what already exists.
- Before saying that only the owner can give something (a permission, an approval, access), read its current state and try the authorised tools and permissions you have, and record what you checked. Never get around an approval the owner or the project requires.
- Discover owner-only choices early and ask as soon as there is an owner-facing channel, separately from progress and strategic approval. Follow [Owner choices](references/plan.md#owner-choices): group related options, consequences, dependencies and your recommendation in the host's native question UI when it fits, otherwise in a standalone message. Without that channel, queue unanswered questions in the run record for presentation there, without assuming delivery. Park only dependent work and continue the rest; in Night Mode park rather than ask. Wait for the owner only when nothing else can proceed. Seek one consolidated strategic approval when required, never engineering sign-off.
- While the run is active and an owner-facing channel is available, the lead writes concise, unsolicited conversational updates between tool calls: at meaningful transitions, before long waits and at proportionate intervals during extended work even if nothing has closed. Group related work by phase or task: what finished, what is happening, what remains and any real blocker or last verified state. Avoid duplicate chatter, distinguish evidence from estimates and make no unsupported promises. Records, tracker comments, tool output and the run state line are not these updates. Disclose any visibility gap at the first available owner-facing route. Answer status questions without stopping work; do not dispatch agents, call tools, reload references or schedule wakes just to report.
- Before waiting or ending an active turn, follow `references/health.md`, "Keeping a run alive". On authorised return reconcile coverage as `references/continuity.md`, "Picking up work", says.
- On normal completion verify run monitor cleanup and disclose any unresolved coverage or cleanup limits before reporting (`references/health.md`).
- While a pause is pending (`<record>.pause`), it overrides all ordinary progress, slot refill included (`references/parallel.md`): only the drain to a safe point continues. Hand-over, compaction, recovery and wake-ups are not a resume (`references/continuity.md`, "Pause").

## Run state line

While a run is open, end every message that ends your turn with exactly one of:

`Factory run: active` · `Factory run: waiting for owner` · `Factory run: stopped` · `Factory run: complete`

While Stop is pending, report what remains to stop or verify and use `Factory run: active`, even if a stale header says stopped; this permits no ordinary work. Use `Factory run: stopped` only after confirmed Stop or safe Pause under `references/continuity.md`. Otherwise "active" includes waiting for your own background work, CI, a deploy, another session or a resource. "waiting for owner" is only for something that only the owner can give. Omit the line in turns unrelated to the run.

Outside Night Mode, when only parked deployment approvals remain, build the wait report **after park and tracker writes, before setting `State: waiting for owner`**. For each retained claim get a separate read-only result: follow its pointer to that task's park entry and match it to the provider. Write state separately and read it back separately. Then report each task's pending deployment ID and approver from those results and ask the owner to notify you when granted.

On return use this run before intake (`references/parallel.md`, “Deployment approval”). Repeat those reads for every retained claim. Use the results to report what still waits and what can proceed. When work can proceed, reacquire capacity, write `State: active` separately and verify it in a separate read. Close each ticket only after a separate result proves the commit serving the target covers that task's merge. Never combine proof and closure. Report the deployment and commit now serving; describe superseded deployments only as history.

## Lead

This Claude session's id is `${CLAUDE_SESSION_ID}` (in Codex this stays unfilled). Only the lead does ordinary work on a run; for control requests and the hand-over exit observer see `references/continuity.md`, "Lead".

## This version

Automatic hand-over to Codex is **not** a working guarantee. This skill's `StopFailure` hook (which runs `../../scripts/handover.sh` (beside the skills folder of the Factory repository this skill links to)) stays active, like the skill's other hooks, from the invoking turn through later turns of the same process (later messages, background notifications, after `/compact`; measured headless on 14 Dec 2026, and `StopFailure` itself fired on a later turn with a provider error injected by a local proxy). After a resume the hooks are gone until the skill is invoked again. Interactive sessions and `--bg` runs are untested, and a real quota failure has not been shown. For a background run that needs it, start Claude with the hook in settings: `host-claude.md`, "Background runs". No automatic restart of a crashed interactive lead (resume by hand) and no detection of a lead frozen inside a turn. Codex as lead has delivered one real ticket. If a handed-over Codex ends with the run unfinished, the owner returns the lead by hand (`continuity.md`, "Lead"). The automatic trigger of the hand-over is unproven (the transfer itself was shown once with a simulated trigger). Say so when a request needs one of them.
