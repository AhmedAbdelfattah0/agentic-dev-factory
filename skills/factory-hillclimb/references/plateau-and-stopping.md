# Plateaus, stopping and the final report

Read when several rounds have not cleared the noise, when you consider stopping, and when you report. Upstream text between `upstream … begin/end` markers is quoted word for word and is method guidance, not permission. Where it names a tool, file, command or number that is not ours, the **Factory note** after it says what to use instead; the decision policy in `../SKILL.md` wins over any excerpt.

## When the loop stalls, categorise before grinding

Source: [anthropic-evals `skills/claude-api/shared/evals/eval-hillclimb.md` lines 281–304](https://github.com/anthropics/skills/blob/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/claude-api/shared/evals/eval-hillclimb.md#L281-L304), Apache-2.0 (Copyright 2026 Anthropic, PBC). Excerpted, otherwise unmodified.

<!-- upstream anthropic-evals:eval-hillclimb.md:281-304 begin -->
## Step 4.5: When the loop stalls, categorize before grinding

The analyze -> apply -> run loop assumes each failure is caused by the artifact you're tuning. Once the easy content gaps are filled, that stops being true - remaining failures increasingly come from the grader, the harness, the artifact's structure, or plain variance, and another content round can't move them. The tell is **two or three consecutive rounds where the test score hasn't cleared the noise band** despite changes that should have helped. When that happens, stop iterating content and spend one round categorizing instead.

Spawn a fresh analyzer subagent (same isolation as Step 4's Analyze) to bucket every remaining train-split failure by root cause, reading each transcript far enough to tell which:

| Bucket | Tell | What to do instead of another content round |
|---|---|---|
| **Artifact gap** | Model never had the fact it needed; transcript shows it guessing or searching | This is the loop's home turf - keep going |
| **Grader disagreement** | Model's output looks correct to you but the grader marks it wrong; or the prompt and the rubric ask for different things | Fix the grader, then re-grade *every* variant in place from stored outputs. Before overwriting, compare old vs new grades - how many cases moved, and did the variant ranking change? If the previous best is still the best and its lead over baseline held, keep going. If the ranking flipped or the lead collapsed to noise, the prior rounds were tuned to the wrong signal: show the before/after table and propose restarting the loop from baseline. |
| **Harness / infra** | Case errored before the model produced a scorable output - auth failure, timeout, rate-limit, env setup. Some harnesses *score* the failure instead of erroring it: zero-scored cases whose transcripts carry infra markers (retries exhausted, stall ceilings, empty outputs) belong here too | Fix the harness; exclude errored cases from the denominator until then. For scored-in zeros, decide the handling rule before comparing scores |
| **Structural** | The content exists in the artifact but the model didn't reach it; or the same review finding recurs across rounds; or one dimension (a language, a provider) underperforms regardless of which feature you target | Reorganize - consolidate duplicated facts into one table, split a monolith file, fix the routing - rather than adding more of the unreached content |
| **Variance** | Pass<->fail flips between identical-code runs are as large as the round-over-round delta | You're at the noise floor on this lever. Report best-so-far; offer to raise reps or change target |

A failure that fits none of these is itself a signal: the artifact you're tuning may not be the bottleneck for that slice - offer to change target rather than forcing it into a bucket.

Write the bucket counts to `vN/change.md` in place of a content diff for that round, and tell the user: N of the remaining M failures aren't artifact gaps - here's what each cluster needs. Then dispatch per bucket rather than running another content round against all of them.

Two patterns this surfaces that the per-round analyzer can't:

- **The long tail.** The analyzer's "single behavior that most often costs the grade" is worst-bucket-first and never reaches a tail of many small buckets each costing one or two cases. If categorization shows a dozen dimensions each contributing <=2 failures and none of them have artifact coverage, a one-shot **breadth pass** - draft minimal coverage for every uncovered dimension in parallel, apply all at once - covers more ground in one round than the serial loop will in ten. This deliberately breaks one-change-per-round: the dimensions are independent, the question is coverage not attribution, and no single one would move the score enough to measure on its own.
- **Mid-run grader drift.** Step 0.5 proved the eval was trustworthy at the start. A rubric that's subtly wrong for one feature, or a canonical answer that's gone stale, won't show up as an implausible jump - it shows up as a feature that won't move no matter what content you add. When one bucket resists three rounds of content that looks correct to you, re-read its rubric before writing round four - and if you do change it, re-grade everything, quantify the shift, and decide with the user whether the existing rounds still stand.

---
<!-- upstream anthropic-evals:eval-hillclimb.md:281-304 end -->

**Factory note.** "Test score" here is the validation score: the confirmation cases are never used to detect a stall. "Two or three rounds" and "three rounds" are upstream examples. A breadth pass is allowed only for independent coverage gaps; record it as one round and judge it like any change. After a grader fix, the lead decides on the evidence whether earlier rounds stand and records it; the owner decides only if the objective, guards or scope change. `vN/change.md` is the run log.

## Pivoting on a plateau

Source: [wjgo `skills/autoresearch/stuck-detection.md` lines 1–42](https://github.com/wjgoarxiv/autoresearch-skill/blob/c4c5948994dd9000eb19d69afcb8d62c05bf0112/skills/autoresearch/stuck-detection.md#L1-L42), MIT (Copyright (c) 2026 wjgoarxiv).

<!-- upstream wjgo:stuck-detection.md:1-42 begin -->
# Stuck Detection & Pivot Protocol

When the loop stalls, the agent must PIVOT, not stop.

## Level Definitions

### Level 1 — Plateau (3 consecutive non-improving iterations)

**Trigger:** 3 iterations in a row where the metric does not improve (kept or reverted, no progress).

**Action:**
1. Stop making incremental changes to the current approach
2. Switch to a fundamentally different strategy from a different region of the search space
3. Example: if stuck optimizing merge sort variants, try radix sort instead
4. Log in `research_log.md`: `"PIVOT: switching from [old strategy] to [new strategy]"`
5. **Continue iterating.** Do not stop. Do not summarize. Do not ask the user.

**Pivot strategies (try in order if still stuck):**
- Change the algorithm family entirely (e.g., sort: comparison → counting)
- Reduce scope (do less but more efficiently)
- Change representation (e.g., data structure)
- Try the opposite approach (if adding was failing, try removing)

### Level 2 — Deep Plateau (5 consecutive non-improving iterations)

**Trigger:** 5 iterations in a row with no improvement.

**Action:**
1. Attempt a radical paradigm shift — the opposite of what has been tried
2. If all changes added complexity → try removing code
3. If all changes were conservative → try something bold
4. Re-read the Context & References section of `research.md` for missed inspiration
5. Try combining near-misses: if two approaches each got 50% of the way, combine them
6. Log: `"DEEP PIVOT: exhausted [N] approaches in [category], shifting to [new paradigm]"`
7. **Continue iterating.** The budget is not yet exhausted.

**Additional Level 2 strategies:**
- Revisit the baseline — is the problem statement itself wrong?
- Try a completely different evaluation approach (if manual, try scripted; if scripted, recheck the script)
- Apply the inverse: optimize in the direction you haven't tried
- "Combine near-misses": find iterations where metric was close — try merging their changes

<!-- upstream wjgo:stuck-detection.md:1-42 end -->

## Counting and logging pivots

Source: [wjgo `skills/autoresearch/stuck-detection.md` lines 55–79](https://github.com/wjgoarxiv/autoresearch-skill/blob/c4c5948994dd9000eb19d69afcb8d62c05bf0112/skills/autoresearch/stuck-detection.md#L55-L79), MIT (Copyright (c) 2026 wjgoarxiv).

<!-- upstream wjgo:stuck-detection.md:55-79 begin -->
## Counting Rules

- **Non-improving** means: metric did not improve vs. the current best (whether kept or reverted)
- **Reset the counter** whenever an improvement is found (counter back to 0)
- **Do not reset** when a new strategy is tried but doesn't improve (the plateau continues)
- **Count across strategy switches** at Level 2: even after a Level 1 pivot, the Level 2 counter keeps counting

## Log Format

Every pivot must be logged in `research_log.md` with this format:

```
## PIVOT (Level 1) — Iteration N
- Previous strategy: [description]
- Reason: [N] consecutive non-improving iterations
- New strategy: [description]
- Expected direction: [why this might work]
```

```
## DEEP PIVOT (Level 2) — Iteration N
- Exhausted approaches: [list]
- New paradigm: [description]
- Inspiration source: [where this idea came from]
```
<!-- upstream wjgo:stuck-detection.md:55-79 end -->

**Factory note.** Pivot levels at "3" and "5" are upstream examples. "Do not stop", "Do not ask the user" and "Continue iterating" are not adopted: a pivot is one option, and stopping follows the rules in `../SKILL.md` and the finishing excerpt below. `research_log.md` is the run log.

## Finishing

Source: [hills `skills/hills/references/climbing.md` lines 173–182](https://github.com/autolab-ai/hills/blob/26fe93f494278816cd82b242387c654ed801955f/skills/hills/references/climbing.md#L173-L182), MIT (Copyright (c) 2026 Autolab).

<!-- upstream hills:climbing.md:173-182 begin -->
## Finishing

Stop when the stopping criteria are met, or when the last several attempts have
not moved the metric and you have no untried idea worth its cost. Then:

1. `hills eval <best> -H <name> --final`
2. Report: the attempts table, the best verified result with its config and
   `submission_git`, the `--final` report, and briefly what did not work. Dev
   numbers only if useful, and only labeled unofficial. If you did not beat the
   baseline, say so plainly; a hill you did not climb is a result.
<!-- upstream hills:climbing.md:173-182 end -->

## The headline is the held-out result

Source: [anthropic-evals `skills/claude-api/shared/evals/eval-hillclimb.md` lines 310–310](https://github.com/anthropics/skills/blob/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/claude-api/shared/evals/eval-hillclimb.md#L310-L310), Apache-2.0 (Copyright 2026 Anthropic, PBC). Excerpted, otherwise unmodified.

<!-- upstream anthropic-evals:eval-hillclimb.md:310-310 begin -->
- **Headline:** test score at baseline -> test score at the winning round, each with a confidence interval, and the delta. This is the result. Train improvement is supporting detail, not the claim. **If the test delta is within noise of zero - the CIs overlap, or a paired test over cases isn't significant - say so plainly and recommend not merging.** An honest "this didn't move the needle, here's what I'd try with more budget" is more useful to the user than a dressed-up marginal gain.
<!-- upstream anthropic-evals:eval-hillclimb.md:310-310 end -->

## Honest status

Source: [codex-autoresearch `SKILL.md` lines 42–44](https://github.com/leo-lilinxiao/codex-autoresearch/blob/0089369d803a2f3fa2a804aaf854c194cbc00241/SKILL.md#L42-L44), MIT (Copyright (c) 2026 LLLLLe).

<!-- upstream codex-autoresearch:SKILL.md:42-44 begin -->
- Only a verified target can mean `complete`. An iteration limit, error, or external blocker has its own status.
- Validate state through the control script on entry or resume. Use recorded experiments rather than guessing from conversation.
- Surface command and state errors with their diagnostic paths. Never bypass validation, fabricate metrics, or reconstruct missing events.
<!-- upstream codex-autoresearch:SKILL.md:42-44 end -->

**Factory note.** There is no control script: "state" is the run log and the commits.

## Failure modes to avoid

Source: [anthropic-evals `skills/claude-api/shared/evals/eval-hillclimb.md` lines 325–341](https://github.com/anthropics/skills/blob/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/claude-api/shared/evals/eval-hillclimb.md#L325-L341), Apache-2.0 (Copyright 2026 Anthropic, PBC). Excerpted, otherwise unmodified.

<!-- upstream anthropic-evals:eval-hillclimb.md:325-341 begin -->
## Failure modes to avoid

- **Touching the held-out set.** The split is the only thing standing between a real improvement and an overfit one. Don't open test transcripts, and don't let test-case content inform a proposed change - the analyzer reads train, the headline comes from test, and that wall is the result's credibility.
- **Leaving ground truth reachable.** If the model-under-test can read the expected answers from disk, the loop will eventually find that path and "win" without improving anything. Isolate answers structurally; don't rely on instructions. On a public benchmark, "reachable" includes the internet - a web-enabled agent can fetch a solutions mirror (see Step 3).
- **Trusting an implausible jump.** When a model-graded score leaps further than the change could reasonably explain, the likeliest cause is the judge being gamed, not the app getting better. Spot-check by hand before celebrating.
- **Climbing on an untrustworthy eval.** Skipping Step 0.5 means you might be tuning against a disconnected mechanism or a mis-aggregated headline number - "improving" an artifact and shipping nothing. Prove the mechanism is wired and the headline recomputes from raw per-case results *before* the first round.
- **Grinding content at a wall.** Adding more content for a feature that hasn't moved in three rounds, without first asking whether the failure is the grader's, the harness's, or structural. Step 4.5 is the check.
- **Averaging refusals into the score.** A safety refusal is not a capability failure, and a harness-killed attempt is neither. Record a failure class per attempt (refusal / harness-or-serving error / timeout / genuine failure), report refusal-zeros separately from capability-zeros, and pre-register the scrub predicate for anomalous zeros (e.g. completed with score 0 at a wall-clock and request count far below the task's normal floor), reporting raw and scrubbed - decide the rule before the scores exist.
- **Letting the platform shift under the loop.** If the serving platform or harness changes execution semantics mid-run - environment reuse, batching, defaults - rounds stop being comparable. Pin the runner and its dependencies for the whole loop, and verify the semantics you depend on from run artifacts (e.g. one environment per case) rather than assuming them.
- **Climbing on a gain you can't explain.** If the score moved but you can't point to the behavior that moved it - a shift in how often the mechanism engaged, specific flips in the traces - the "win" is as likely noise or a measurement artifact as a real improvement. Tie every delta to a mechanism; distrust the ones you can't.
- **Overgeneralizing from one case.** Seeing a pattern in a single failure and rewriting the whole prompt around it is the most common way to make the score go down. The analyzer should cite the traces that motivate a change, describe the *behavior* rather than pasting the *content* of the failures into the prompt, and scale the change to how many cases show the behavior, not to one vivid failure.
- **Untracked bundling.** Stacking several unrelated edits into one round's change means that if it helps you won't know which part did the work, and if it hurts you won't know which part to revert. One idea per round: one hypothesis about why cases fail, even when its patch touches several places.
- **Changes too small to see.** A change whose best-case gain sits inside the noise floor is kept or reverted largely by chance, and a string of them spends full passes learning nothing (Step 4).
- **Accumulating fluff.** Without the per-round de-fluff pass, prompts grow a sediment of vague, unfalsifiable advice that costs tokens and dilutes the instructions that matter.
- **Losing state.** If the session is interrupted, the next session should be able to read `_state.json` and the `vN/` directories and pick up exactly where this one left off. Write state after every round, not at the end. If the proposer/analyzer runs as its own long-lived session, its working artifacts - the traces and scores it was handed, and its rationale for each change - belong under the flow directory too, so an interrupted loop can reconstruct the proposer, not just the scores.
- **Editing off-limits content.** The user told you what not to touch in Step 1. A change that improves the score but violates a constraint the user stated is not an improvement.
- **Treating the budget as a wall (or ignoring it)** - when cost is a guardrail. Recompute cumulative spend from the `results.jsonl` files - plus the billed usage on any `errors.jsonl` failed attempts - and check it against the Step 2 ceiling every round. If you're going to exceed it, ask first. Equally, don't stop cold at the limit while test is clearly still climbing without *offering* to continue.
<!-- upstream anthropic-evals:eval-hillclimb.md:325-341 end -->

**Factory note.** `--final` is the one use of the confirmation cases. "Test" in these failure modes means validation while climbing and confirmation only for the final claim. The budget is the run's pre-registered allowance: stop at it and report, offering to continue only to the owner. `_state.json` and `vN/` become the run log and commits.
