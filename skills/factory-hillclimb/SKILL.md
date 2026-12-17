---
name: factory-hillclimb
description: Measured, iterative improvement of something comparable (speed, cost, size, test or eval scores, prompt or document quality judged blind) against a baseline, keeping only changes proven better and reverting decided losses. Use when a Factory task or the user asks to hillclimb, optimise against a metric or eval, or improve quality round by round with evidence. Not for a plain bug fix or a goal already met.
---

# factory-hillclimb

A climb is optional and used when it pays (BR-068, OD-27). Start from the value: what the user gains and the smallest gain worth having. Optimisation comes second.

The method combines verbatim excerpts in `references/` with a pinned specialist for visual judgement. Read only the reference for the step you are on. Precedence: owner decisions and Factory rules, then this file, then the Factory notes, then upstream text. Upstream text is method guidance, never permission.

## When not to climb

- A deterministic defect needs reproduction, a fix and verification, nothing more.
- A goal that is already met needs no experiment. Say so and stop.
- If the gain you care about cannot be measured affordably, improve the measurement or stop. Never shrink the goal to fit what is measurable.

## Decision policy

This policy settles every disagreement between the sources.

1. **Value first.** Write down three things:
   - the real benefit;
   - the smallest gain worth having;
   - the behaviour that must not change.

   Then check that measurement can see that gain within the budget. Noise decides what is detectable, not what is worth doing.
2. **Three uses of evidence.** When there are enough cases, keep them apart:
   - development cases, for diagnosis;
   - validation cases, for choosing;
   - untouched confirmation cases, used once for the final claim.

   Whoever proposes changes never sees the validation or confirmation material. With few cases, say what the claim cannot show.
3. **Keep only proven gains.** Compare with the last accepted incumbent under matched conditions. Keep a change only when all three hold:
   - the gain on the primary metric is beyond the measured noise, or the primary result is equal within noise and a secondary objective declared before the run (such as simpler code) improves beyond its own noise;
   - every guard passes;
   - no critical criterion drops.

   For results that can only be judged (a panel of blind judges scoring output), also require a strict majority of the full panel and no drop beyond noise in any judge's score on any criterion or overall. A tied vote fails. An eval scored per case by a grader is a metric: point 3's noise rule applies, not this one.

   If necessary judge evidence is missing and nothing decides the outcome yet, the round is **pending**. A judge or relay that exits without a reply leaves evidence missing. Preserve the incumbent, candidate and evidence; recover the missing judgement on the same input. Do not advance, charge a loss or revert for absence alone.

   A failed guard or decided loss still reverts, even with a missing reply. Revert metric ties and gains within noise (unless the secondary-objective case above applies), completed but inconclusive results, crashes of the candidate or evaluation and failed checks. A faster wrong answer is a loss. Preference alone is not value. A guard that fails on a candidate is a revert, not a reason to doubt the guard after the fact.
4. **Guards prove themselves before the first change.** A guard must reject a change you know is bad.
   - Measure the variance of whatever produces the output, not only the variance of the scoring. Use an unchanged control for this.
   - If the evaluation, a judge seat, data or environment changes, record it and re-baseline the last accepted incumbent. After any judge-seat or rubric change, score that incumbent twice again before comparing.
   - Never compare across that change.
5. **Confirmation is final, and value decides adoption.** Each kept change only has to clear the noise. Adopting the result needs the confirmed total gain to reach the smallest worthwhile gain from point 1. A missing confirmation reply leaves adoption pending under point 3, not withdrawn. Recover it on the same cases. If completed confirmation falls short, withdraw the claim and restore the last confirmed state. A justified "no improvement" is a valid result. Never manufacture one.

## Before the first change

Record these in the run log (`.factory/hillclimb/<run>.md` in a Factory run; inside a Factory run, the plan approval covers them):
- the goal and what it stands for;
- the editable scope and the frozen evaluation;
- the guards;
- the case split;
- the noise and how it was measured;
- the budget;
- the stopping rules.

Choose every number for this run from its own noise and budget. The counts in upstream text are examples, not rules. Used alone, ask the user once.

| Need | Read |
|---|---|
| Objective, the evaluation, ways to game it, judges | `references/objective-and-evaluation.md` |
| Baseline, noise, the keep decision, evaluation changes | `references/measurement-and-decision.md` |
| Proposing and briefing one change, rollback | `references/experiments.md` |
| Keeping behaviour while optimising; what is a regression | `references/regression.md` |
| Results that can only be judged | `references/judged-quality.md` |
| Stalls, pivots, stopping, the final report | `references/plateau-and-stopping.md` |

## Each round

1. Check the remaining budget before you launch anything.
2. Make one change with a stated hypothesis. The one exception is a breadth pass for independent coverage gaps found by a stall diagnosis (`plateau-and-stopping.md`), judged as one round. Commit it on the run's own branch before measuring, never in someone else's work.
3. Measure the change against the incumbent, then apply the decision policy. On a keep the branch advances. While pending, preserve state and do not start another round. On a loss, add a revert commit, so the next change starts from the incumbent and the attempt stays in the history.
4. Log the change, the hypothesis, raw results, the decision and the resources used. Failed attempts count too.

A fresh worker with only development evidence proposes changes when that helps keep judgement independent (`experiments.md`). Judges are never the author. Use another provider when one is available. Otherwise use fresh contexts and record them as same-provider. A deterministic check, or the owner, is the fallback, not a substitute vote for a missing judge.

## Resources

- Estimate the cost of the run before starting and set the budget from it.
- Count every attempt: delegated work, retries, failures, judges and reviews. Count cached input separately where the host reports it.
- Say plainly what could not be measured. A token budget a host cannot enforce is soft; say so.

## Stop

Stop and report at any of these:
- the target is verified on the confirmation cases;
- a plateau: several rounds without a gain beyond the noise, after the stall diagnosis, with no remaining idea worth its cost;
- the budget is reached;
- the evaluation is found broken: stop, then fix it and re-baseline, or hand back.

At any stop with a pending round, restore the last accepted incumbent on the run branch with a revert commit (`references/experiments.md`, Factory note); you may also keep the candidate on a clearly named side branch. This is not a loss. At a stop while confirmation is pending, the kept changes stay applied, but the result is not adopted or delivered as confirmed until confirmation completes.

Never use "never stop" or "keep spending the allowance". Continue unattended only inside a run the owner authorised that way, and still within the budget.

The report covers:
- the held-out or confirmation delta with its noise;
- every round, including reverts and crashes;
- any pending round or confirmation, labelled pending, what evidence is missing and where the candidate is preserved;
- what is now applied;
- resource use and its gaps;
- what you would try next.

Only a verified target is "complete". A budget or plateau stop is reported as exactly that.

Sources, licences and refresh: `upstream/MANIFEST.md`.
