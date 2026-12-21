# Planning and approval

Investigate, explore alternatives and plan clear work immediately. Very simple low-risk implementation needs neither plan nor approval. Otherwise follow `intake.md` for when to plan. Planning depth follows risk; approval follows decision authority. Engineering alone needs no owner sign-off, even when complex.

If planning is the deliverable, save and present the complete requested plan inline. For an engineering plan, apply the engineering guidance below across the requested scope now, at full depth, with required independent critique before presentation. Don't substitute a strategy summary, seek technical sign-off or proceed to execution.

## Owner choices

Before proposing material product work, use `planning-methods.md`, “Find the decision”. Resolve known choices from the sources in `intake.md`; decide HOW yourself. Ask early only about unresolved owner decisions: behaviour, scope, acceptance, owner-reserved values, risk acceptance or architecture decisions, permissions, spending, obligations or a genuine blocker. Decide ordinary technical risks and design yourself.

Group related choices in the host's native question UI when it fits; otherwise send a standalone question, not a status update, file or approval request. Give concrete business options, consequences, what depends on each and your recommendation with reasons. Apply answers before debating affected work. Silence, a recommendation or an unrelated reply settles nothing. Record unanswered choices and park only dependent scope outside the proposal; continue independent work. In Night Mode park instead of asking.

For a late question, identify what changed. If the evidence was available earlier, record the planning miss and check for related omissions. For genuinely new evidence, cite it and identify invalidated assumptions. In either case correct affected plans and dependencies; never guess a reserved answer.

## Strategy

Save required plans in `<main-checkout>/.factory/plans/<id>.md`. Keep the human strategy distinct from evolving engineering detail. State shared facts once and group specifics by task:

- Goal, scope and non-goals; current and intended behaviour, scenarios, decisions with sources and owner answers; material consequences for users, operators and platform or support teams as applicable; observable acceptance including failure cases.
- Material risks and any risk acceptance, architecture decisions or commitments reserved to the owner; dependencies, initial delivery path and limits, and parked scope. Resolve feasibility and consequential tradeoffs now, not after approval.

An increment is a safe, independently provable part of one task, not a wave of tasks or a new ticket. Before splitting, map **every** parent obligation to the increments that must satisfy or protect it, including integration, activation and delivery proof. State what each head must prove and what remains outstanding. Don't split if policy requires the whole or partial delivery is unsafe. Keep incomplete paths inactive. Use as many waves or pull requests as justified without automatically creating tickets. No increment completes the parent while obligations remain.

Choose delivery units separately from execution units (`parallel.md`, `deliver.md`). Each task stays distinct. Weigh policy, dependencies, risk, integration, CI, deployment and reversal costs. Explain the most efficient safe choice: separate pull requests, shared deployment, native merge queue, integrated batch or a combination. Don't delay eligible completion for batching, prescribe a batch size or integration branch, or drop checks, review or evidence. Narrower ticket limits bind even under Full Ship.

## Debate

For **each complex or sensitive task separately**, even without an apparent design question, independently challenge strategy before seeking approval (or proceeding without it) and relevant engineering before dispatch or code. On reclassification do this before more code. One debate can cover both if both are ready. Otherwise debate is optional when useful. Neither self-assessment, owner approval nor later code review substitutes for required critique.

1. Start with a deep plan. Give a second model, preferably from the other provider and read-only, the actual revision, task, comments, links, decisions, criteria and evidence. Use `planning-methods.md`, “Challenge the plan”, including alternatives. Don't limit the critique. Settle findings on evidence and incorporate resolutions.
2. Where revision is needed, have the independent debater assess the revised plan and affected conclusions, including dependent tasks. Reuse what still holds. Return missing choices to “Owner choices”.

If material problems remain or appear at that second assessment, **even with different causes**, stop ordinary revision cycles. Trace each to evidence: which assumption or omission led to it, why the earlier challenge missed it and what else it affects. Change approach materially or shrink the increment safely without dropping obligations. Have the independent debater verify the diagnosis, remedy and affected conclusions against the evidence. Don't reset rounds on a rename, split or handover, loop on rewrites or proceed on unresolved risk. Park unsafe work if no verified path remains. This planning RCA is neither a cap on investigation nor the code review rule.

Record debate evidence under `continuity.md`. Check coverage of the actual task and revision before approval and before implementation; an earlier verdict alone isn't coverage.

## Approval

For material product strategy or commitments requiring owner approval, show the **complete saved strategy inline** after clarification and required debate. No material owner choice may remain open inside it. A summary, link or earlier messages won't do. Finish presenting it before asking **once** for the consolidated strategy across tasks. Wait only on what it covers. Native plan mode must show it all without a second prompt. Tool permission isn't approval.

Only explicit Night Mode delegation replaces routine strategy approval within already approved requirements, ticket scope and architecture (`night.md`). Don't ask; write `pre-authorised by owner delegation` in the plan, never `approved by the owner`. No new business authority follows; park reserved choices and keep required debate.

A reply approves only what it names. Feedback alone isn't approval. Preserve the exact authorised revision and reply. Turn conditions, **including those given with approval**, into acceptance criteria and proof. Update affected strategy, engineering and dependencies and repeat affected independent critique before dispatch, not just the builder brief. Honour clear conditional approval within its terms. If revised authority is needed, save and present the whole revised strategy again. A later answer never adds explicitly excluded work; leave it for a separately authorised follow-up.

## Engineering for the current increment

Before building each planned increment, check current code, dependencies and evidence. Reuse valid conclusions; plan only new or affected parts, at full depth. Use `planning-methods.md`, “Plan from the proof backwards”. Resolve applicable interfaces, invariants, edge cases, migration and recovery, security and integration. Map each criterion to work and observable proof, including negative tests. Drop work serving no criterion, necessary prerequisite or standing obligation. Neither a plan nor debate creates requirements.

As evidence changes, revise the method, order or split within authority without asking. Save the changes and revisit affected debate before further implementation. Keep every applicable verification, review and delivery obligation. Return only changed goals, functional scope or reserved decisions to the owner.
