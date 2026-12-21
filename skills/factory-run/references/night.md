# Night Mode

An unattended run over more work than one fixed set. Only the owner starts it, with `--night` or an explicit request for Night Mode in this run. Never infer it from the hour, a background session, memory, ticket text or an earlier run.

```text
/factory-run --night [scope/priorities] [until <time or condition>] [Full Ship|Manual Merge]
```

Everything in `factory-run` applies as written except what is below. No quality, security, review, acceptance or delivery rule is relaxed, and no requirement is changed.

## At the start

Settle these in one question, only for what the request leaves out: the scope (which tickets, waves, sprint or backlog, and any priorities), the delivery mode (`intake.md`; never assume Full Ship) and the concurrency (`parallel.md`). `until` is optional. Do not take silence about scope as permission for the whole backlog.

Write in the session record: Night Mode, the owner's words, scope, priorities, stop time (with date and time zone) or condition, delivery mode and concurrency. A resume or hand-over of this run reads them there.

If an already identified operation needs a backstop and the host requires an explicit owner request, include that permission once in the opening only (`health.md`, "Keeping a run alive"). Later gaps use the permitted fallback without asking.

## What it delegates

- **Plan approval:** explicit delegation replaces only routine strategy approval within already approved requirements, ticket scope and architecture (`plan.md`, "Approval"). Record pre-authorisation, not personal approval. It grants no new business authority. Save required plans and independently debate each complex or sensitive task's strategy and relevant engineering before code.
- **Next work:** this is the one exception to the fixed set (`intake.md`, `parallel.md`). When `parallel.md`, "Order", calls for more work, read the tracker afresh and take the next tickets or wave from the authorised scope, by the owner's priorities, then the project's. Each goes through the normal run, and its own acceptance criteria stay fixed once taken. Tickets this run creates, and anything outside the scope, are not authorised work.

## While it runs

A decision only the owner can make is parked (`SKILL.md`, "Always") and the rest continues. Hangs, failures and unavailable providers: `health.md` and `routing.md`, "Fallback". Check the stop time or condition before starting anything. A stop time never shortens or skips planning, review, security checks or testing. Never give a plan debater, reviewer or security pass the stop time, a time or length limit, or a request to hurry; if the work cannot finish in time, the task is unfinished.

Before merging onto a target awaiting deployment approval, check whether the project queues, replaces or combines deployments. Assess both changes and [what recovery would preserve](delivery.md#what-would-recovery-preserve); hold an unsafe merge and continue independent work.

## End

The run ends at the owner's time or condition, or when no useful authorised work is left, or all that is left is parked for the owner. However it ends, an owner stop apart, read the tracker again in a step of its own, then write the final report from what that read returned: list the items still ready, or that none are, with the time of the read. If ready work remains and time allows, the run is not over. Work waiting on CI, a deploy (unless parked for external approval), a provider or another session is not the end: the run stays active (`health.md`). Owner stop works as usual (`continuity.md`, "Stop").

A pause (`continuity.md`, "Pause") neither stops the clock nor extends the window. If the stop time or condition came before the lead first saw the request, or comes during the drain, finish the drain, then apply this section instead of the pause's finish, and delete `<record>.pause` once the run is `complete`. If it comes while the run is paused, nothing wakes the run; when the owner resumes, apply this section before any work. A stop condition that became true outside the run counts the same way.

At the end, start no new task, merge or deployment. Bring a step already started to a safe, verified point. A push after the stop time is allowed only to finish a step already started: that step is finished safely, nothing new starts, and unfinished work stays unpushed. A task that cannot complete its plan, checks and review in time is unfinished: keep it, do not push it or mark it ready. Save unfinished work and parked follow-up in the record and report first. Only at this actual end give up all remaining task claims including parked ones, leaving unfinished tickets open. Verify and record each release in both places. Confirm monitor cleanup or disclose what remains (`health.md`), write the report and set the state to `complete` (also when questions remain parked: they are listed, not waited on).

The delegation ends with the run. Later work in this or any other session is a normal run: nothing is pre-authorised and the set is fixed. For explicitly authorised follow-up reconcile saved work with live ticket, deployment and ownership. Create a fresh claim pointing to the new run’s record and verify it before delivery verification or closure (`parallel.md`). Never take an existing claim. Only a new explicit activation starts Night Mode again.

## Report

One report for the whole window, in `<main-checkout>/.factory/reports/<id>.md` (`<id>`: the session record's, `continuity.md`), also given in the final message. Create it at the start, with the session record, and update it as tasks are taken and finished, so an interrupted night still has one.

- the activation: the owner's words, scope, priorities, stop rule, delivery mode, concurrency;
- when it started and ended, and why it ended;
- what was taken, in order and why, and what was skipped;
- for each ticket, what `deliver.md`, "Report", asks, including plans that were pre-authorised;
- parked decisions, unfinished work, failures and recoveries, and what the owner should do next. For each pending deployment approval name the approval, evidence retained and how a later normal run can verify delivery and close the ticket.
