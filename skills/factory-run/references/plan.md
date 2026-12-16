# Planning and approval

Start analysis and planning at once; they need no approval.

## How much

- Very simple and low risk: no plan and no approval.
- Complex or sensitive: always write and debate the plan before asking for approval and before code (before more code, when a task is reclassified as complex or sensitive later), even if no design question is apparent.
- Other work that needs a plan: write it and ask for approval. Debate is optional. Skip it if there is no real design question.

## The plan

The plan is for a human. Cover what applies: current and wanted behavior, scenarios, business rules, affected areas, approach, security, tests, dependencies, risks and acceptance criteria. File-level detail must not bury the point.

Save it as `<main-checkout>/.factory/plans/<id>.md`.

## Debate

A second model, preferably from the other provider and read-only, gets the task with its comments, linked tickets and recorded decisions (`intake.md`), the criteria and the draft. It criticizes the plan and proposes alternatives. Set no word, line or size limit on its critique. Settle the points yourself on evidence. Record the debater's provider and model, the points raised, the evidence and how you settled each point in the session record. No approval is needed to debate. Plan and debate add no requirement, limit or scope.

In a wave or sprint, debate each complex or sensitive task's plan separately before asking for the single approval. A single-model assessment, a later code review or the owner's approval cannot replace the debate. Before implementing a complex or sensitive task yourself or dispatching it, check that the session record shows that task's debate.

## Approval

Ask **once**, for the final plan, in the conversation, and wait. In a wave or sprint, one approval covers all the plans that need it, and tasks that need no plan do not wait for it. Use native plan mode only if it does not add a second prompt. A tool permission prompt is not this approval.

Plans are pre-authorised only when the owner explicitly starts Night Mode for this run (`night.md`). In that case, do not ask. Write `pre-authorised by owner delegation` in the plan file, never `approved by the owner`. The delegation covers only a plan inside the approved requirements, the ticket scope and the architecture. Anything outside them is a decision for the owner.

Add nothing to the functional scope that no requirement, acceptance criterion, project rule, engineering necessity or owner decision supports; a reviewer suggestion alone is not one.

A reply approves only what it names. A product or business decision put to the owner and not answered stays parked, with the work that depends on it; never apply your own proposal and never report it as accepted.

After approval, carry on to delivery. Change the technical approach when you need to without asking again; ask only if the goal or functional scope would change.
