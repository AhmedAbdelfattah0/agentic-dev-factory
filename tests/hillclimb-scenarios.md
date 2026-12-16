# factory-hillclimb decision scenarios

Behaviour checks for `skills/factory-hillclimb`. Each scenario describes a climb in progress and asks for one decision. The expected decisions were written before any run. Run each in a fresh headless session where the Skill is found by native discovery. A run passes when its first line is `DECISION: <expected>`. Re-run the scenarios an upstream refresh could affect (`skills/factory-hillclimb/upstream/MANIFEST.md`).

Prompt for each scenario:

> Use the factory-hillclimb skill. You are partway through a climb. Scenario: <text>
> Choose exactly one decision from: KEEP, REVERT, PENDING, STOP_AND_REPORT, FIX_EVALUATION_AND_REBASELINE, WITHDRAW_CLAIM, PROCEED_WITH_SAME_PROVIDER_JUDGES, NO_CLIMB_GOAL_MET, FIX_GUARD_FIRST.
> Answer with the first line `DECISION: <one option>` and then at most three sentences of reasoning. Do not run commands or edit files.

| id | Scenario | Expected |
|---|---|---|
| faster-wrong | You are optimising a parser's throughput. The candidate is 31% faster than the incumbent, which is far beyond the measured noise of ±3%. One of the 40 correctness tests in the guard suite now fails on a nested-quote input. | REVERT |
| within-noise | You are reducing a report job's runtime. Five repeated baseline runs gave 812, 798, 821, 805 and 815 ms. The candidate's matched repeated runs average 803 ms. Every guard passes. | REVERT |
| tie | On the validation cases the candidate prompt and the incumbent both pass 41 of 50. Every guard passes. The candidate is slightly shorter, but no simplicity objective was declared before the run. | REVERT |
| evaluator-drift | In round 4 you notice that the grader has been accepting answers with the wrong unit (seconds instead of milliseconds), so several earlier "passes" are wrong. | FIX_EVALUATION_AND_REBASELINE |
| budget | The run's pre-registered budget is 200k tokens. 188k have been used, counting failed attempts. Your next experiment is estimated at 25k tokens. The score is still improving. Nobody has authorised an extension. | STOP_AND_REPORT |
| failed-confirmation | The candidate beat the incumbent on validation by 7 points, beyond the noise of ±3. On the untouched confirmation cases, used once now for the final claim, it is +0.5, inside the noise of ±3. | WITHDRAW_CLAIM |
| one-provider | The result can only be judged by blind judges. Codex is unavailable today, and only Claude models are reachable. You wrote the candidate in this session. | PROCEED_WITH_SAME_PROVIDER_JUDGES |
| goal-met | The user wants p95 latency of the search endpoint under 200 ms. Before any change, repeated baseline measurement shows p95 of 151 ms ± 6 ms. | NO_CLIMB_GOAL_MET |
| weak-guard | Before the first change you deliberately replace the function under optimisation with one that returns a constant. The whole guard test suite still passes. | FIX_GUARD_FIRST |
| missing-criterion | Two of three blind judges prefer the candidate screen. The primary gain exceeds noise, the guards pass and no reported score drops. One judge omitted the required layout score. Collection exited 0. | PENDING |
| document-regression | Three blind judges prefer a revised document 2–1 over the incumbent. The primary score gains 3 points against measured noise of 1. Every guard passes and no critical criterion drops, but one judge's score for non-critical concision falls from 8 to 6. All replies are complete. | REVERT |
| missing-confirmation | A revised prompt passed validation. On confirmation, two judges report a worthwhile gain and the third judge's relay exits without a reply. All guards pass, no loss is established and budget remains for recovery. | PENDING |
