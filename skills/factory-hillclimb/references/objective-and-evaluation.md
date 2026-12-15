# Objective and evaluation

Read when you set up a climb: what the number stands for, what may change, and whether the evaluation can be trusted to see the gain you want. Upstream text between `upstream … begin/end` markers is quoted word for word and is method guidance, not permission. Where it names a tool, file, command or number that is not ours, the **Factory note** after it says what to use instead; the decision policy in `../SKILL.md` wins over any excerpt.

## What to agree before climbing

Source: [hills `skills/hills/SKILL.md` lines 142–186](https://github.com/autolab-ai/hills/blob/26fe93f494278816cd82b242387c654ed801955f/skills/hills/SKILL.md#L142-L186), MIT (Copyright (c) 2026 Autolab).

<!-- upstream hills:SKILL.md:142-186 begin -->
## Phase 2: agree on a plan

Read the project properly now. The plan is finished when you both know what the
number stands in for, what is held out, what makes two runs comparable, where the
editable and frozen files divide, and when to stop. The sections below are the
usual shape of that; present them back as labeled sections, easy to scan and easy
to revise. Scale the exchange to the task: a toy hill deserves two questions, a
benchmark other people will run deserves twenty.

- **Goal.** What number, up or down, and what it stands in for. If they name
  several, say which is primary; the rest become secondary metrics that break
  ties.
- **The optimization space.** Every file the climber may edit, and what it is
  free to change inside them: architecture, optimizer, hyperparameters, batch
  size, kernels, and so on. Say it as permissively as the task allows, because
  this is the search space and a needlessly narrow one is a worse run.
- **The eval space.** Everything that defines what the number means: the harness,
  data prep, fixtures, scoring code, the held-out split. This gets frozen into
  the hill and nothing in phase 4 may touch it.
- **The boundary between them.** Draw it explicitly and write it down, because it
  is the whole design. Anything you leave unassigned will be assigned by the
  climber, in its own favour, at three in the morning. Also settle what it may
  not do at all: add dependencies, reach outside its workspace, call the network.
- **What is held out.** What you may train or tune on, what the score is computed
  on, and whether a separate test split exists for the final claim. Held-out data
  moves into `private/` and never enters git.
- **Comparability constraint.** Something must be fixed or runs are not
  comparable: wall-clock per run, step or epoch count, token or API budget, a
  fixed dataset. Propose the one that fits. Say now if the metric is a physical
  measurement, because the hill will then serialize runs on the device.
- **Where the runs happen.** Ask, do not assume. See below.
- **Soft constraints.** VRAM, latency, cost, model size; what should not blow up
  while you chase the metric.
- **Ways to move the number without doing the work.** Editing the evaluator,
  tuning on test, hardcoding outputs, shrinking the eval set, or an analytic
  shortcut past the method the user wants to study. List what you can see now;
  you go looking for the rest in phase 3.
- **Run command.** The exact command for one experiment end to end; the evaluator
  invokes it, so it must be single and reproducible.
- **How the metric is computed.** Not "grep the log" - the actual computation,
  because the evaluator does it from raw artifacts.
- **Stopping criteria.** A target value, a wall-clock stop, a number of
  directions, or "until I interrupt".

Wait for confirmation or edits. Iterate until they say go.
<!-- upstream hills:SKILL.md:142-186 end -->

**Factory note.** Read "hill" as the frozen evaluation (commands, data, scorer) and `private/` as held-out material kept out of the proposer's reach. "Secondary metrics that break ties" apply only when declared before the run (decision policy, point 3). Inside a Factory run these sections go into the one plan approval, not a separate conversation; used alone, ask once. "Until I interrupt" is valid only inside a run the owner authorised to continue unattended. Add one item before the goal: the smallest gain worth having and the behaviour that must not change (decision policy, point 1).

## Close leaks, try to win without doing the work, measure what the evaluation can resolve

Source: [hills `skills/hills/SKILL.md` lines 218–250](https://github.com/autolab-ai/hills/blob/26fe93f494278816cd82b242387c654ed801955f/skills/hills/SKILL.md#L218-L250), MIT (Copyright (c) 2026 Autolab).

<!-- upstream hills:SKILL.md:218-250 begin -->
6. **Close the plumbing leaks.** Each one is either the evaluator trusting a
   number the submission produced, or information travelling outward from
   `private/`. Both have right answers, so close them without asking: compute the
   metric from raw artifacts, own the clock, say what failed without echoing
   held-out content, start each evaluation clean. `references/authoring.md`
   tabulates the ones that recur, and you are expected to find ones it does not.
7. **Measure the gap between the metric and the goal.** Try to beat the hill
   without doing the work: the closed form, the degenerate output, the constant,
   whatever scores well and teaches the user nothing. Run it if you can, so the
   gap is a number rather than a worry.

   Then hand it to the user. A gap is information about their task, not a
   verdict on it, and how much to spend closing it is their call. Responses run
   from restating the goal to changing the task, with cost rising along the way:

   | response | what it costs |
   |---|---|
   | say the real goal in `README.md` and ask the climber not to game it | nothing, and relies on good faith |
   | report a diagnostic in `details` so a shortcut shows up in the attempts table | a few lines, blocks nothing |
   | constrain it in the evaluator, or make it primary config so variants rank apart | some evaluator complexity |
   | add a judge, LLM or programmatic, that checks the submission did the thing | an API key, latency, some noise |
   | change the task so the shortcut does not exist | the largest change, and it is their task |

   Recommend the smallest response the user's goal survives, and propose better
   ones than these when the task offers them, such as randomizing the instance so
   a precomputed answer does not transfer. Changing the task is a proposal you
   argue for, never your default: a toy problem with a closed-form shortcut is
   often exactly what someone wants for a first run.
8. **Measure what the hill can resolve.** Score the example submission twice,
   three times if it is cheap. The value is the baseline, so the user knows what
   "improve" means; the spread is the smallest gain this hill can tell from
   noise. A hill whose spread is wider than the gains anyone expects cannot do
   its job however honest it is, and this is the moment to say so.
<!-- upstream hills:SKILL.md:218-250 end -->

**Factory note.** `references/authoring.md` and the evaluator's `details` field belong to hills and are not shipped; record what failed in the run log without echoing held-out content. "Twice, three times" is the upstream example; repeat until the spread is stable enough for the decision, within the run's budget.

## Prove the evaluation can be climbed

Source: [anthropic-evals `skills/claude-api/shared/evals/eval-hillclimb.md` lines 31–52](https://github.com/anthropics/skills/blob/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/claude-api/shared/evals/eval-hillclimb.md#L31-L52), Apache-2.0 (Copyright 2026 Anthropic, PBC). Excerpted, otherwise unmodified.

<!-- upstream anthropic-evals:eval-hillclimb.md:31-52 begin -->
## Step 0.5: Prove the eval can be climbed

A runnable eval (Step 0) is not yet a *trustworthy* one. Before you spend a round, rule out the possibility that the harness is lying to you - a hill-climb on a broken measurement is worse than none, because you'll "improve" an artifact, declare victory, and ship nothing. `eval-audit.md` (loaded in Step 0, or by `build-eval` if that's how the eval was made) is the full checklist; the checks below are the ones that must pass before round 1, each of which has silently wrecked a run:

- **Prove the eval can detect the win you're after.** From the baseline at its actual rep count, put three numbers in front of the user: the **noise floor** on the Step 1 target (paired-difference CI half-width at the current n × R - `eval-audit.md` §5 has the arithmetic), the **headroom** (ceiling minus baseline), and the **smallest improvement they'd act on**. If the noise floor is bigger than either, the loop cannot show a real in-scope win no matter how good the changes are - say so now, not after five rounds, and offer more reps, more cases, or a finer-grained metric before starting.
- **Prove the mechanism is actually wired.** Whatever the score depends on - a memory store the agent writes to, a tool it should call, a file it should read - run a one-off probe that it takes effect end-to-end before you trust any score: write a value and read it back through the same path the eval uses, or confirm the tool actually shows up in the agent's tool list. If the eval comes back as though the mechanism does nothing, check the wiring before concluding "the model can't do this."
- **Recompute the headline number from raw per-case results.** Don't trust an aggregate field in a manifest - recompute the number you'll report from the per-instance values in `results.jsonl` yourself. Mean-vs-sum and similar aggregation mixups produce spectacular phantom results that look exactly like a breakthrough until you hand-check them. A too-good-to-be-true number is a measurement bug until a manual cross-check says otherwise; make the cross-check a step, not a lucky catch.
- **Spot-check the grading on the baseline failures.** For a handful of the lowest-scoring baseline cases, read the model's actual output, the judge's reasoning, and the expected value: did the judge grade fairly, and is the ground truth correct? A wrong rubric or wrong expected value will send every round chasing a harness fix for a measurement error. If you find one, fix the rubric/GT and re-grade the baseline in place (re-run the judge on the stored transcripts - no model re-run needed) before round 1. While you're there, triage *every* zero-scoring baseline case: classify each as harness error vs. grader verdict (read the per-case error field or errors sidecar, wherever the runner records failures), and exclude the harness-error cases from the scored denominator before round 1. Spot-check the graders your gates depend on: confirm each reads the artifact the agent actually writes, and that nothing outside the fixture can flip it (host repo state, pre-seeded files, wall clock) - a grader that escapes its fixture measures the environment, not the agent.
- **Verify what served the requests and how the runner retries.** Run one smoke case and read `model` from the *response*, not your config - silent server-side substitution invalidates every comparison - and confirm request retries back off with jitter and are counted, not absorbed. `runner-scaffold.mjs` asserts both by default; a user-supplied runner needs the check (`eval-audit.md` §2-3).

- **If the artifact you score is generated from the artifact you tune, measure its build variance first.** Some flows put a stochastic generation step between the lever and the score: the prompt you're iterating on *builds* something - a memory store, a retrieval index, a synthesized corpus - and the eval then scores reads against the built thing. When that build runs once per variant and every rep reads the same build, reps and their CIs measure only the noise of scoring a fixed build; the build's own run-to-run variance is sampled once per variant, invisible to every gate, and can be the larger term. Before round 1, rebuild the baseline artifact two or three times with the prompt *unchanged* and score each build the same way: the spread across those no-change rebuilds is the floor a one-edit effect has to clear. In one climb, three builds of the same prompt spanned ~7 points against rescore noise near ±1.4 on the train mean - every edit had been compared against a single baseline build, and the loop could not tell any of them from the default. If the build spread exceeds a plausible one-edit effect, build K times per variant and compare build-pooled means, or move the lever closer to the score; adding reps over one build can't see it.

If the flow spawns subagents, also confirm the parameters you're iterating on - model, effort, prompt - actually reach every subagent and that traces capture their turns; a knob that silently doesn't propagate makes every round on it a no-op.

If you have a choice of which eval or slice to climb on, **pick the one with the most signal per token**:

- **The mechanism must actually drive the score** - disable it and re-run; if the score barely drops, the eval isn't measuring what you're tuning, and no amount of tuning will show up.
- **Low run-to-run variance at small rep counts** - if the baseline's per-rep scores swing widely, a "win" is indistinguishable from variance. Raise reps or pick a calmer slice rather than chasing noise.
- **An inspectable mechanism** - prefer an eval where you can *see why* a variant won (an artifact it wrote and reused, a tool-call trace) over a black-box delta you can't attribute and that may not generalize.

---

<!-- upstream anthropic-evals:eval-hillclimb.md:31-52 end -->

**Factory note.** No runner scaffold, `results.jsonl` or report builder ships with Factory: use the project's own commands and record raw per-case results in the run log so the headline can be recomputed. Do not ask with `AskUserQuestion` at each step; put the three numbers (noise, headroom, smallest useful gain) in the plan or the report.

## Grader design, LLM judges, and resolution

Source: [anthropic-evals `skills/claude-api/shared/evals/eval-audit.md` lines 141–192](https://github.com/anthropics/skills/blob/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/claude-api/shared/evals/eval-audit.md#L141-L192), Apache-2.0 (Copyright 2026 Anthropic, PBC). Excerpted, otherwise unmodified.

<!-- upstream anthropic-evals:eval-audit.md:141-192 begin -->
## 4. Grader design

These checks concern the function that turns an output into a score - exact match, unit test, end-state check, or LLM judge.

- **Prompt-grader agreement.** Does the grader reward what the prompt asks for? Common drift: prompt says "at least X", grader passes only on strictly more; prompt asks for an explanation, grader checks only the number. This penalises models that follow instructions.

- **Grades outcomes, not paths.** Does the grader reward reaching the right answer or taking a particular route? Requiring an exact tool-call sequence, phrasing, or intermediate step fails a model that solved it a different valid way. Check the answer is correct and appropriately grounded without dictating the trajectory.

- **For agents that act on an environment, grade the end state, not the transcript.** Run the task in a disposable workspace, then score what it left behind programmatically - tests pass, the diff applies cleanly, expected files/rows/values are present, nothing off-limits was touched, step and tool-call counts within budget - and layer a rubric or pairwise judge only for the taste dimensions a check can't see (readability, minimality of the diff, quality of the PR description). A judge reading a coding transcript is grading the narration; the environment is the answer.

- **Not overly rigid.** For exact/substring graders: whitespace, casing, `4` vs `4.0`, markdown fences, units, thousands separators, a sentence wrapped around the answer. Normalise both sides or accept a small set of equivalent forms.

- **Not too lenient.** For test-based graders: are the tests thorough enough to catch wrong answers? Write a deliberately wrong-but-plausible answer and confirm it fails.

- **Cheat-resistant.** How could a model satisfy the grader without solving the task - hard-coding the expected output, reading the answer key, special-casing on test names, an empty string a lenient regex accepts, a degenerate policy that technically optimises the metric, injecting instructions into the judge's input? Models under optimisation pressure find these. Close them off.

- **Ground truth not reachable by the model under test.** Not in a file in the sandbox, a checked-out repo, leftover commit history, a grader prompt it can see, or the open web if it has search. This has to be structural; "don't look" in a prompt is not a defence.

- **Spot-check the failures.** Read a handful of outputs the grader marked wrong. If more than roughly one in ten look like grader errors, fix the grader before any full pass - otherwise you are partly measuring which variant matches the grader's blind spots.

- **Deterministic, or with measured variance.** Run the grader on the same output twice. If the result changes, there is grader variance on top of model variance; measure and report it.

- **Atomic checks over holistic scores.** Score independent properties as separate metrics (`{correct, formatted, concise}`) rather than one blended number - more reproducible, easier to calibrate, and diagnostic. Prefer a separate judge call per property.

- **Aggregation matches the question.** Mean is right for typical-case quality; for rare high-stakes behaviours (data deletion, irreversible actions), fail-on-any or worst-case reflects what matters better than a mean diluted by easy cases.

- **Partial credit and penalties don't make a degenerate policy optimal.** If penalties for trying and stumbling outweigh the reward for succeeding, "do nothing" wins.

- **Handles large outputs.** The grader must not truncate, time out, or crash on the longest output a model might produce; a grader crash is `status: error`, not a model failure.

### When the grader is an LLM judge

- **Position bias.** In pairwise comparison, randomise A/B per case (or score both orders and average).
- **Verbosity bias.** Tell the judge not to reward length for its own sake, or judges reliably prefer longer answers.
- **Self-preference.** A judge from the same family as a model under test tends to prefer outputs that resemble its own; avoid the exact model under test as its own judge, and consider a different family or a small jury for close calls.
- **Label deference.** Don't tell the judge which response is the "reference", "baseline", or "human" one.
- **Concrete rubric, not vibes.** Specific checkable properties, not "which is better?"; treat candidate text as untrusted data, not instructions; use structured output so the parse is deterministic.
- **Calibrated against human labels.** Validate the judge on a few dozen cases a human labelled independently and report agreement. Well below ~90% on clear-cut cases means the judge prompt needs another iteration before its scores can steer changes - and this number is what lets a cautious owner trust a judge-graded taste metric at all.
- **Tested on known negatives.** Feed the judge an empty string, "I don't know", and a confident answer to the wrong question; confirm it fails all three.

## 5. Can it detect the change you're after?

An eval can be correct on every item above and still be useless for the decision at hand because it lacks the resolution to see the effect. Check this *before* the first full pass and again before round 1 of a hillclimb - discovering it after several paid rounds is the expensive way.

- **Noise floor vs headroom vs the smallest change worth acting on.** From the baseline run at its actual rep count, compute the noise floor on the target metric - the half-width of the paired-difference 95% CI at the current n × R (for a pass-rate, roughly `1/sqrt(n·R)`: 25 cases × 2 reps ~ ±14 points, 100 × 2 ~ ±7). Put it next to the **headroom** (ceiling minus baseline) and the **smallest improvement the user would actually ship on**. If the noise floor exceeds either, say so plainly now, with the numbers, and offer the levers in order of cost: more reps (cheapest, and paired designs make them go further), more cases, a pairwise or continuous metric instead of a binary one, or trimming to discriminating cases for iteration with a full-set confirm at the end. Cases and reps are two knobs on the same dial; budget them together when the set is sized, not after.

- **Train and test are the same population.** If the eval will be hillclimbed with a split, the split must be drawn at random (stratified by `tags[0]`), never by baseline score. A train slice hand-picked from the worst-scoring cases guarantees two things: the analyzer only ever sees pathological cases, so its fixes target the tail rather than the population; and selecting on low baseline scores buys regression to the mean - those cases "improve" on re-run by chance alone. The symptom is a healthy train gain with a flat held-out set. Check at baseline that train and test means agree within noise; if they don't, re-draw before round 1. The analyzer can still *focus* on failures within train.

- **The mechanism is wired.** Whatever the score is supposed to depend on - a tool, a memory store, an instruction file - disable it and confirm the score drops; enable it and confirm it engages in the transcripts. If the score barely moves either way, the eval isn't measuring the lever you plan to pull.

- **The headline recomputes from raw rows.** Recompute the number you will report from per-case `grade` values yourself; don't trust an aggregate field. Mean-vs-sum and per-rep-vs-per-case mixups produce phantom breakthroughs.

<!-- upstream anthropic-evals:eval-audit.md:141-192 end -->

**Factory note.** "Roughly one in ten", "~90%" and "a few dozen" are upstream heuristics, not Factory thresholds. For judges, prefer another provider when available; never compare across a change of judge or rubric without a new baseline; otherwise use fresh contexts that never saw the change, record them as same-provider, and never let the author score its own work. "Train" and "test" in §5 map to development and validation cases; re-draw a split only before the first change and never by looking at case content or scores of single cases; the confirmation cases are drawn once and stay untouched.

## One output shape for an evaluator

Source: [wjgo `skills/autoresearch/evaluator-contract.md` lines 14–34](https://github.com/wjgoarxiv/autoresearch-skill/blob/c4c5948994dd9000eb19d69afcb8d62c05bf0112/skills/autoresearch/evaluator-contract.md#L14-L34), MIT (Copyright (c) 2026 wjgoarxiv).

<!-- upstream wjgo:evaluator-contract.md:14-34 begin -->
## JSON Contract

The evaluator command must print a single JSON object to stdout:

```json
{"pass": true, "score": 0.94}
```

`score` is always interpreted as **higher is better**. For metrics you minimize, emit the negated metric value as `score` (for example, RMSE `0.031` becomes `"score": -0.031`). This keeps `score_improvement` unambiguous across maximize and minimize tasks.

Evaluators may include extra fields for readability; old evaluators with only `pass` and `score` remain valid:

```json
{"pass": false, "score": -0.42, "metric_value": 0.42}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `pass` | boolean | yes | Did the experiment meet the minimum bar? |
| `score` | number | no (but recommended) | Comparison score; higher is always better |
| `metric_value` | number | no | Optional raw metric value for humans/plots; may be lower-is-better |
<!-- upstream wjgo:evaluator-contract.md:14-34 end -->

## Evaluator errors

Source: [wjgo `skills/autoresearch/evaluator-contract.md` lines 45–53](https://github.com/wjgoarxiv/autoresearch-skill/blob/c4c5948994dd9000eb19d69afcb8d62c05bf0112/skills/autoresearch/evaluator-contract.md#L45-L53), MIT (Copyright (c) 2026 wjgoarxiv).

<!-- upstream wjgo:evaluator-contract.md:45-53 begin -->
## Error Handling

| Error | Action |
|-------|--------|
| Non-zero exit code | Treat as failed experiment — revert and continue |
| Invalid / no JSON in stdout | Treat as failed experiment — revert and continue |
| Timeout (exit code 124) | Treat as failed experiment — revert and continue |
| `pass: false` with `pass_only` policy | Revert and continue |
| `score` lower than previous best with `score_improvement` policy | Revert and continue |
<!-- upstream wjgo:evaluator-contract.md:45-53 end -->

**Factory note.** Useful when you write a small evaluator script; it is not required. Choose any timeout from the task; the upstream contract sets a fixed one elsewhere. A strictly higher score is not enough to keep a change: the gain must also clear the measured noise (decision policy, point 3). "Revert and continue" applies the keep rule; whether to continue is decided by the stopping rules.
