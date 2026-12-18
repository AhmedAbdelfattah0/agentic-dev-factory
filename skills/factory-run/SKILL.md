---
name: factory-run
description: Run a piece of software work end to end with the Factory - understand it, implement it in its own worktree, check, get an independent review, open a pull request, get CI green, deliver it in the chosen mode and report. Use when the user invokes /factory-run or $factory-run, asks to run a task or ticket with the Factory, or resumes such a run.
argument-hint: "<prompt | ticket | task file> | --night [scope/priorities] [until ...] [Full Ship|Manual Merge]"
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

            Return {"ok": true} when any of these holds:
            - there is no "Factory run:" line, so this is not about an active run;
            - the state is "waiting for owner", "stopped" or "complete";
            - background_tasks or session_crons hold the work the message is waiting for;
            - stop_hook_active is true and the message explains why it cannot go on;
            - you are unsure.

            Return {"ok": false, "reason": "..."} only when the run is active and the message shows one of:
            - work announced as starting or running, with nothing started for it;
            - a finished result that has not been used;
            - authorised work still left to do, with no real obstacle.
            In the reason, name the next action. If it truly cannot be done, the agent
            should say why and set the state to "waiting for owner".
  StopFailure:
    - matcher: "rate_limit|billing_error|server_error|authentication_failed|model_not_found|oauth_org_not_allowed|account_on_hold|cloud_credential_error"
      hooks:
        - type: command
          command: '"$HOME/.claude/skills/factory-run/../../scripts/handover.sh"'
---

# factory-run

Take the request after the skill name to delivery in the chosen mode: a reviewed pull request with green CI that the owner merges, or, in Full Ship, merged, delivered and the ticket closed. Decide the how yourself. Engineering decisions are yours, including the approach, the mechanism and technical values you can justify from the requirements, the code and evidence: make them, and explain the ones that matter in the plan or the report. The owner decides only product or business choices, changes to scope or requirements, permissions, values the requirements or the owner reserve for the owner, and real blockers. Before asking, look for the answer (`references/intake.md`). Do not ask about engineering choices, and do not park a task on one.

The user chose this workflow, so it drives the run even if project notes or memory name another shipping workflow. The project's rules for code, tests, security, CI, Git and delivery still apply in full.

## The run

1. **Understand and classify** complexity and severity before anything else: `references/intake.md`. Start the session record (and keep `.factory/` out of Git) before any change, and keep it current: `references/continuity.md`.
   Before choosing direct work or planning, ask for each objective: **Could evidence of benefit or harm to people change a decision in scope? What would we do without it?** If so, use [product experimentation](references/experimentation.md) without waiting to be asked. Recover prior evidence before choosing a solution. Put the prediction, comparison and limits on action in the direct criteria or the plan before debate. Don't launch during planning or require an experiment for a definite fix.
2. **Plan only if needed** (`references/plan.md`). Resolve owner choices or park dependent work first. Debate where required, then show the complete final plan in the conversation for one approval unless explicitly pre-authorised in Night Mode. Before starting work on a task, planning included, claim it (`references/parallel.md`, "One owner per task"); for several tasks, a wave or a sprint, follow all of that file. Very simple low-risk work goes straight to implementation.
3. **Implement** in a new worktree and branch, then verify with the project's commands: `references/execute.md`.
4. **Review** independently with `factory-review` and fix proven findings. Use `factory-quality` while building.
   In the existing blind brief ask the reviewer to spot missed product decisions and changes that could invalidate impact evidence. Where relevant supply the original criterion, decision question, sanitised sources and accessible method or excerpt, not your verdict. Have them check design, authority and measurement, independently reconstruct the estimate and uncertainty and challenge the basis for action, without writes or exposure. Feed findings back into the work and repeat affected verification and review.
5. **Deliver**: push, pull request, CI, merge and deploy where the mode allows, ticket status, cleanup, report: `references/deliver.md`. No pull request before local checks and review are done.

These are outcomes, not fixed stages. Follow the approved objective, not a checklist of planned actions. At each meaningful result ask what is still unproven and take the next authorised step (`references/execute.md`, "Work from the outcome"). A completed run and an achieved objective are different claims (`references/deliver.md`).

Revisit the product question each cycle, even after a “no”: before delegation, on material results, failures, worker or review returns, and before delivery or claiming impact. Ask workers to flag new trade-offs or threats to measurement. Where relevant pass the decision, authority, cohort, version, evidence, last confirmed effect and remaining work, with an accessible reference or the needed instructions. Reconcile across tasks at integration. When useful, ready and authorised, **run and monitor** the comparison through project tools. For danger, go straight to [intervention](references/experiment-operations.md).

**Night Mode**, only when the owner explicitly asks for it (`--night`): also read `references/night.md`.

Also: `references/continuity.md` (record, stop, resume), `references/health.md` (when something hangs or repeats), `references/routing.md` (which model does what), and your host: `references/host-claude.md` or `references/host-codex.md`.

On hand-over or resume, establish the lead first. For a comparison, [reconcile actual state](references/experiment-operations.md) and current authority before acting. At delivery or stop distinguish the run ending, exposure stopping, outcomes maturing and the goal being met. State the last verified effect and who covers what remains, when and under what authority. Secure protection beyond the session **before** starting lasting risk. Obey a Factory stop immediately; no further experiment work or automatic resume. No mode grants experiment permissions.

## Always

- Never disturb the user's checkout or discard work you did not create.
- Create worktrees with `git worktree add` and work in them by path; never use a tool that moves the session into one (`EnterWorktree`).
- Never claim a check, review or delivery step that did not happen. Report an action as done only after you have seen its effect (the commit, the running process, the changed status); say plainly when it is still in progress or has failed.
- Before repeating a push, pull request, merge, deploy or ticket change, look at what already exists.
- Before saying that only the owner can give something (a permission, an approval, access), read its current state and try the authorised tools and permissions you have, and record what you checked. Never get around an approval the owner or the project requires.
- When only the owner can settle something, record the question, park only the work that depends on it, continue the rest and list it in the report. The run waits for the owner only when nothing else can proceed.
- While a run is active, give a short status when work changes state or a wait continues, without stopping work. Keep updates short and readable, and answer status questions without stopping the work.
- Before ending any turn while the run is active, follow `references/health.md`, "Keeping a run alive".

## Run state line

While a run is open, end every message that ends your turn with exactly one of:

`Factory run: active` · `Factory run: waiting for owner` · `Factory run: stopped` · `Factory run: complete`

"active" includes waiting for your own background work, CI, a deploy, another session or a resource. "waiting for owner" is only for something that only the owner can give. Omit the line in turns unrelated to the run.

## Lead

This Claude session's id is `${CLAUDE_SESSION_ID}` (in Codex this stays unfilled). Only the lead acts on a run: `references/continuity.md`, "Lead".

## This version

Automatic hand-over to Codex is **not** a working guarantee. This skill's `StopFailure` hook (which runs `../../scripts/handover.sh` (beside the skills folder of the Factory repository this skill links to)) stays active, like the skill's other hooks, from the invoking turn through later turns of the same process (later messages, background notifications, after `/compact`; measured headless on 14 Dec 2026, and `StopFailure` itself fired on a later turn with a provider error injected by a local proxy). After a resume the hooks are gone until the skill is invoked again. Interactive sessions and `--bg` runs are untested, and a real quota failure has not been shown. For a background run that needs it, start Claude with the hook in settings: `host-claude.md`, "Background runs". No automatic restart of a crashed interactive lead (resume by hand) and no detection of a lead frozen inside a turn. Codex as lead has delivered one real ticket. If a handed-over Codex ends with the run unfinished, the owner returns the lead by hand (`continuity.md`, "Lead"). The automatic trigger of the hand-over is unproven (the transfer itself was shown once with a simulated trigger). Say so when a request needs one of them.
