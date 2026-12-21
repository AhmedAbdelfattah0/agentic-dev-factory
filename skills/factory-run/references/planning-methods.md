# Planning methods

Use the parts that resolve a real uncertainty. These are ways to investigate, plan and debate, not extra stages, approvals or a form to fill in. The extracts in `planning-examples.md` serve only the purposes named below. Project rules, owner decisions and Factory requirements govern.

## Find the decision

For material product work, follow the ticket, prior decisions, code and dependencies through real scenarios before approval. Who uses the result, who operates it and who supports the platform? Use the project's actual roles. On success, denial, partial failure and recovery, what does each see, owe or have to put right? Check applicable promises, permissions, costs and legal obligations. Trace downstream effects even outside the edit; don't expand scope to fix them.

Trace a comparable case from entry point through state changes to the result the user sees. Read the decisive code, tests and decisions yourself. Which behaviour is required, which is incidental, and which would be wrong to carry over? An existing implementation shows what happens, not necessarily what should happen.

When the request leaves gaps, scan the relevant categories in `planning-examples.md`, "Ambiguity". Distinguish settled facts, partial answers and unknowns. Start where both uncertainty and consequences are high. Try to construct two results that fit the words but disagree in practice. Use the project's terms and check whether two sources mean the same thing by them.

For example, “ignore duplicate submissions” might mean returning the original receipt or reporting a conflict. What does a retry after a lost response see? Check the published contract and earlier decisions. If they settle the response, don't ask. If not, put the concrete cases to the owner, not a question about locking or storage.

Resolve the choice that other choices depend on first. Explain the effect of the alternatives, recommend one with reasons, then reassess what is still open. Carry the answer through scenarios, criteria, dependencies and tests; remove contradictory assumptions. Follow `plan.md` for unanswered choices. Don't turn every unknown in the scan into an interview question.

## Plan from the proof backwards

Start with the observable difference between today and success, including what must **not** change. Separate the condition from the procedure that tests it. “Run the retry tests” isn't a condition. For an agreed replay contract, send the same operation again after losing the first response; compare receipt identifiers **and count the actual side effects**. A matching response alone could hide two writes.

For a measured improvement, name the baseline, target and source of that target, representative input, environment and method of comparison. Protect important tradeoffs, such as accuracy when reducing latency. If no measurement exists, plan how to obtain it; don't invent a baseline or convert an engineering estimate into a business promise. For qualitative changes use concrete examples with observable outcomes.

Work back from each result:

- Identify the boundary that must change and any existing behaviour or evidence you can reuse. Where designs differ materially, compare the smallest safe change with the strongest alternative. What evidence would justify a new abstraction or service? Explain the chosen tradeoff.
- Resolve material design choices **before implementation**, even if the request names only the feature. Follow one real operation: who owns the outcome (System Design), how do calls, queries and failures preserve it (Technical Design), and what can the deployed system sustain or recover from (Infrastructure)? For Technology Selection compare keeping the stack with a viable alternative under the same constraints, including differences in operating and exit costs. Use only the relevant part of [contracts.md](contracts.md) when a caller, boundary, technology, shared resource or recovery promise changes, or when facing a material choice about how to meet an unchanged recovery promise. An internal cleanup with no such change or choice needs no architecture exercise.
- When representations, relationships or concurrent writers change, use [data.md](data.md) to decide which write wins through coexistence and recovery. When rights can change before an effect, consult [Security](../../factory-quality/references/security.md#authorization-at-the-effect). Carry the deciding constraint, counterexample and proof into the affected slice. If evidence overturns the design, correct it within scope and recheck the scenario and affected protections; don't silently change the promise.
- Prefer a working path through the affected layers (`planning-examples.md`, "Vertical slices"). Give each slice an outcome, inputs, outputs, prerequisites and a check that distinguishes success from the old behaviour. For a shared foundation name its consumers and the proof it enables. If versions must coexist, support both, migrate callers in safe groups and retire the old path when usage evidence and scope allow. For an atomic cutover, verify that all callers can switch together and how to recover if it fails.
- Trace blockers in both directions. Who provides each contract, and when can each consumer actually use it? Include migrations, configuration, shared state and external permissions. Settle interface shapes, failure semantics and ownership before parallel writes. Disjoint files alone don't make two changes independent. Apply `parallel.md`; among equally eligible choices expose risky assumptions early.
- Check the joins. If isolated checks can all pass with incompatible parts, name the integrated scenario, environment and evidence still owed, for example deployed instances sharing a store when a response is lost: reconcile first, then retry only if allowed (see [contracts.md](contracts.md), Contract evolution). Assign integration proof rather than assuming the last worker covers it.

Check for unowned criteria, contradictory assumptions, missing negative cases and work with no justification. Fix the plan, not the requirements. A coherent plan is not evidence that the product works.

## Challenge the plan

Give the existing independent debater the relevant challenges below with the draft and sources, not the lead's desired verdict. Include needed text when the worker cannot read a reference. No separate panel or review workflow.

- **Completeness.** Which affected party, business outcome or obligation is missing? Trace dependencies both ways. Could all acceptance checks pass while an owner condition fails, a negative case harms someone or an incomplete path goes live? Name the missing decision or proof.
- **Buildability.** For missing decisions use `planning-examples.md`, "Builder check". Its questions-only instruction applies to this lens alone. Distinguish a consequential guess from an implementation choice. A missing answer isn't automatically a question for the owner.
- **Alternative.** Test the premise against a real caller, rule or failure. Could an existing facility meet the goal with less risk? Could a small patch leave a broken boundary in place? Give the competing solution and the observation that would favour it.
- **Failure.** For a consequential new path, trace a plausible failure through handling, resulting state, user-visible effect and test. Look especially for partial effects, retries, races, permission changes and failures invisible to the user. For multi-step writes, what can others observe between steps? At each publication boundary, how would you recover without undoing someone else's later change? Which check could pass even though the goal failed?

For disputed points, return the counterexample or contrary evidence to the debater when needed. Verify the cited source, distinguish a wrong premise from a real but narrower risk, and say what remains unproven. Turn an accepted finding into a changed decision, work item or verification, not a new requirement. Record the resolution as in `plan.md`.
