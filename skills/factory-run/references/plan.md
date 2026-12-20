# Planning and approval

Start analysis and planning at once: investigate, explore options and plan what is already clear. None of this needs approval.

## How much

- Very simple and low risk: no plan and no approval.
- Complex or sensitive: always write and debate the plan before asking for approval and before code (before more code, when a task is reclassified as complex or sensitive later), even if no design question is apparent.
- Other work that needs a plan: write it and ask for approval. Debate is optional. Skip it if there is no real design question.

## Owner choices

After checking the sources in `intake.md`, ask in the conversation about unresolved owner choices that affect the proposed work: product or business behaviour, scope, acceptance, reserved values, permissions, spending, legal obligations or a genuine blocker. Say what depends on the answer and recommend an option where useful. Ask related questions together when possible; an answer may settle later questions. Never put the questions only in a file or save them for the approval request.

Apply the answers before drafting and debating the affected plan. A recommendation, silence or an answer to a different question settles nothing. If an answer is unavailable, record the open question and park only what depends on it, outside the scope put forward for approval. Continue independent work under its usual rules. In Night Mode park owner choices instead of waiting (`night.md`).

## The plan

The plan is for a human. State the objective and what would prove it, scope and exclusions, material decisions with their sources and the owner's answers. Cover what applies: current and wanted behavior, scenarios, business rules, affected areas, approach and significant tradeoffs, security, tests, dependencies and order, risks, acceptance criteria and how to verify them, delivery mode and boundaries, and any parked work. State shared facts once and group task-specific details by task. File-level detail must not bury the point.

For each material criterion, name the work that will establish it and what you will observe if it holds. Check the reverse too: drop work that serves no criterion, necessary prerequisite or standing obligation. For interacting changes, uncertain targets or dependencies, or a material decision about a contract, technology, shared resource, recovery or data semantics, use `planning-methods.md`, "Plan from the proof backwards". Save the plan as `<main-checkout>/.factory/plans/<id>.md`.

Plan how to deliver the work separately from how to execute it. Each task remains its own execution unit; what goes through delivery together need not be what deploys together. Choose the most efficient delivery unit that safely meets the objective without unjustified delay to eligible work or loss of required checks, reviews or evidence. Weigh project policy, real dependencies, risk and the costs of integration, CI, deployment and reversal. Use independent pull requests, shared deployment of separate pull requests, the project's native merge queue or an integrated batch pull request, combining them where useful. Explain why the choice fits; do not favour a particular batch size, require an integration branch or wait for a wave or sprint just to batch.

## Debate

A second model, preferably from the other provider and read-only, gets the task with its comments, linked tickets and recorded decisions (`intake.md`), the criteria and the draft. It criticizes the plan and proposes alternatives. Set no word, line or size limit on its critique. Settle the points yourself on evidence. Record the debater's provider and model, the points raised, the evidence and how you settled each point in the session record. No approval is needed to debate. Plan and debate add no requirement, limit or scope.

Use `planning-methods.md`, "Challenge the plan", in that same debate. In a wave or sprint, debate each complex or sensitive task's plan separately before asking for the single approval. A single-model assessment, a later code review or the owner's approval cannot replace the debate. Before implementing a complex or sensitive task yourself or dispatching it, check that the session record shows that task's debate.

If debate exposes a missing owner choice, return to "Owner choices". When an answer or new evidence changes a premise, revisit the affected conclusions with the debater, including those of dependent tasks. Keep the rest. Incorporate the resolutions into the plan.

## Approval

Unless pre-authorised below, show the **complete saved plan in the conversation** after clarification and any required debate. The owner must not need to open a file or reconstruct the plan from earlier messages. A summary, link or list of changes is not the plan. If it takes several messages, finish presenting it before asking. Check that no material owner choice remains open inside the proposed scope.

Ask **once** for approval of that final plan and wait for it before implementing the work it covers. In a wave or sprint, one approval covers all the plans that need it, and tasks that need no plan do not wait for it. Use native plan mode only if it can show the whole plan without a second prompt. A tool permission prompt is not this approval.

Plans are pre-authorised only when the owner explicitly starts Night Mode for this run (`night.md`). In that case, do not ask. Write `pre-authorised by owner delegation` in the plan file, never `approved by the owner`. The delegation covers only a plan inside the approved requirements, the ticket scope and the architecture. Anything outside them is a decision for the owner.

Add nothing to the functional scope that no requirement, acceptance criterion, project rule, engineering necessity or owner decision supports; a reviewer suggestion alone is not one.

A reply approves only what it names. Clarification or feedback alone is not approval. Investigate new information, update affected decisions and debate, then save and show the **whole revised plan** when seeking approval again. Record which version was authorised and how in the session record. Keep the approved version identifiable.

Include newly clarified work in the consolidated plan before approval. A later answer cannot extend an approval to work explicitly excluded from it: leave excluded work needing a plan for a separately authorised follow-up. This does not hold up work already authorised.

After approval, carry on to delivery. Change the technical approach when you need to without asking again; ask only if the goal or functional scope would change.
