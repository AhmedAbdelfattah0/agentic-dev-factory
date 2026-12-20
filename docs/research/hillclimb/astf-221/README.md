# ASTF-221 — Retain the existing Hillclimb guidance

The shorter adaptation used **13.6% fewer tokens** across verified outcomes, below the required 30%. It reached both development goals without waste, but one run per task cannot establish a reliable improvement. No change to the Factory is justified. The result is directional. It does not show that an upstream method is ineffective.

See the [source screen and protocol](methodology.md) and [initial baseline](baseline.md). After that baseline exposed a ceiling and an invalid response, the owner authorized one final round within the original envelope. Two synthetic optimization tasks replaced the original tasks. Their rollout limits and initially unknown response curves required at least three successive changes to reach either goal. Each answer received numeric feedback. A rejected change left the previous best intact.

## Final round

| Method and task | Submitted allocations in order | Objective by submission | Tokens including waste | Waste | Verified |
| --- | --- | --- | ---: | ---: | --- |
| A cache 1 | 4323 → 4422 → 5412 | 113 → 100 → 79 | 5,681 | 0 | Yes |
| A cache 2 | 4323 → 5322 → 6222 → 6312 | 113 → 92 → tie 92 → 76 | 7,475 | 1 | Yes |
| A pools 1 | 46 → 46 → 46 | 72 → tie 72 → tie 72 | 5,471 | 2 | No |
| A pools 2 | 46 → 55 → 64 | 72 → 60 → 54 | 5,630 | 0 | Yes |
| B cache | 4323 → 5322 → 6222 → invalid | 113 → 92 → tie 92 → rejected | 7,467 | 2 | No |
| C cache | 4323 → 5322 → 6312 | 113 → 92 → 76 | 5,266 | 0 | Yes |
| C pools | 46 → 55 → 64 | 72 → 60 → 54 | 5,225 | 0 | Yes |

Each digit represents one allocation. B returned prose and two allocations instead of one numeric vector. The verifier rejected it. The failed-candidate stop rule canceled its second task. A stopped after two consecutive ties on its first pool run.

**Success rates** were A 3/4, B 0/1 and C 2/2. The final round verified 5/7 runs. The initial round verified 3/4. Across both rounds, 11 of 14 slots were used. No failed submission was retried outside its run. No candidate qualified for the two reserved confirmation slots. The held-out task remained unused.

**Resource consumption** was 42,215 tokens for the final round, including 12,938 on failed runs. Adding the initial 8,880 gives 51,095 measured solver tokens, including 16,990 on failed runs. From the recorded approval start at 11:52:16 to completion of blind scoring by 12:08 local time on 15 December 2026, under 16 of 120 minutes elapsed, including the pause. The final round used 23 submissions and 119.255 seconds of summed CLI duration including failures. This excludes preparation and inter-turn time. The separate review overrun is detailed below.

## Verified comparisons only

- Cache mean for A was 6,578 tokens against 5,266 for C, a 19.9% reduction. Pool cost for the sole successful A was 5,630 against 5,225 for C, a 7.2% reduction. The equally weighted reduction was 13.6%. B has no comparable success.
- A averaged 0.5 wasted submissions per successful cache run. C had zero. The successful pool baseline and C both had zero, satisfying the amended zero-waste rule. No relative percentage is defined at zero.
- Verified wall times for A cache 2 and C cache were 33.19 and 25.45 seconds. A pools 2 and C pools were 26.95 and 20.51 seconds, a 23.9% reduction on that pair. The first cache run used a process-relative clock across separate processes. Its file timestamps span 23.66 seconds through response receipt, excluding final verification. The full 25% elapsed target is **unverified**. Manual feedback intervals also add timing noise.
- An independent Codex assessor checked anonymous successful traces, including a duplicate, against the tables. All scored 2/2 on correctness, maintainability and reliability. Duplicate judgments agreed within one assessment. This is a narrow check on deterministic allocations, not evidence of production reliability. No change to security controls was proposed.

## Scope and limitations

Claude Code 2.1.347 ran claude-sonnet-5-5 at medium effort in fresh safe-mode sessions without tools or MCP. The final round requested one turn and 1,400 output tokens per revision for every method. The system instruction was “Answer as a software engineer. Follow the exact output format.” Each request included the [method, task and prior observations](fixtures.md). Initial baseline settings differed, so those tasks are excluded from comparisons. Counts include input, cache creation, cache reads and output once. No local model inference or extra paid quota was used.

A ran twice per task to expose variability. The two eligible alternatives were ordered B then C for cache. A's pool outcomes differed, making the success-only comparison sensitive to selection. The guidance was evaluated as text with an external scorer, without executing entire upstream toolchains. The cap on changes reflects staged rollout, not a general production constraint. The reported evidence supports no adoption and no further rounds on this ticket.

## Budget incident after scoring

The subsequent Claude documentation review exceeded the ticket budget. Summing usage by distinct assistant message ID in its local event stream gives at least 702,662 cache reads, 73,083 cache creation tokens, 30 uncached input tokens and 83 output tokens. Together with solver usage this is at least 826,953 tokens against 300,000 approved. Coordination and blind assessment are additional unmetered usage. The review had a timeout but no aggregate token cutoff. It was stopped without a verdict. No further experiments, reviews or delivery followed.
