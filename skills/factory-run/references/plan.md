# Planning and approval

Start analysis and planning at once; they need no approval.

## How much

- Very simple and low risk: no plan and no approval.
- Needs a plan, with no real design question: write it and ask for approval. No debate.
- Complex or sensitive: write it and debate it first.

## The plan

The plan is for a human. Cover what applies: current and wanted behavior, scenarios, business rules, affected areas, approach, security, tests, dependencies, risks and acceptance criteria. File-level detail must not bury the point.

Save it as `<main-checkout>/.factory/plans/<id>.md`.

## Debate

A second model, preferably from the other provider and read-only, gets the task with its comments, linked tickets and recorded decisions (`intake.md`), the criteria and the draft. It criticizes the plan and proposes alternatives. Settle the points yourself on evidence. No approval is needed to debate. Plan and debate add no requirement, limit or scope.

## Approval

Ask **once**, for the final plan, in the conversation, and wait. In a wave or sprint, one approval covers all the plans that need it, and tasks that need no plan do not wait for it. Use native plan mode only if it does not add a second prompt. A tool permission prompt is not this approval.

If the owner explicitly delegated plan approval for this run (Night Mode, or their own words for this run; never carried over from earlier work), do not ask: write `pre-authorised by owner delegation` in the plan file, never `approved by the owner`. The delegation covers only a plan inside the approved requirements, the ticket scope and the architecture. Anything outside them is a decision for the owner.

Add nothing to the functional scope that no requirement, acceptance criterion, project rule, engineering necessity or owner decision supports; a reviewer suggestion alone is not one.

A reply approves only what it names. A product or business decision put to the owner and not answered stays parked, with the work that depends on it; never apply your own proposal and never report it as accepted.

After approval, carry on to delivery. Change the technical approach when you need to without asking again; ask only if the goal or functional scope would change.
