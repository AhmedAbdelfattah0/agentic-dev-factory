# Measurement and the keep decision

Read before the baseline and whenever you decide whether to keep a change. Upstream text between `upstream … begin/end` markers is quoted word for word and is method guidance, not permission. Where it names a tool, file, command or number that is not ours, the **Factory note** after it says what to use instead; the decision policy in `../SKILL.md` wins over any excerpt.

## Lock the evaluation and measure noise

Source: [driveline `skills/autoresearch/SKILL.md` lines 59–67](https://github.com/drivelineresearch/autoresearch-claude-code/blob/e05758fa8c07a26c63f370661c9edae39b964da1/skills/autoresearch/SKILL.md#L59-L67), MIT (Copyright (c) 2026 Kyle).

<!-- upstream driveline:SKILL.md:59-67 begin -->
4. Lock the evaluation definition **before optimization**. Record scorer hashes,
   dataset/split identity, dependencies, command, seed schedule, and hardware where
   relevant. Keep benchmark and metric-emitting code outside editable scope. A
   legitimate scorer fix requires a new segment and a new baseline.
5. Validate the harness with an appropriate trivial/input-independent control.
   Run the unchanged baseline 3–5 times to estimate noise. Hold evaluation data and
   folds fixed; vary only training seeds or repeat timing measurements. Record the
   raw values, mean, and sample standard deviation. A zero measured deviation is
   not proof of zero uncertainty.
<!-- upstream driveline:SKILL.md:59-67 end -->

**Factory note.** "3–5 times" is an upstream example: repeat until the spread is known well enough for the gain you care about. Record the values in the run log (`.factory/hillclimb/<run>.md` in a Factory run).

## Baseline integrity and a no-change control

Source: [anthropic-evals `skills/claude-api/shared/evals/eval-hillclimb.md` lines 221–221](https://github.com/anthropics/skills/blob/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/claude-api/shared/evals/eval-hillclimb.md#L221-L221), Apache-2.0 (Copyright 2026 Anthropic, PBC). Excerpted, otherwise unmodified.

<!-- upstream anthropic-evals:eval-hillclimb.md:221-221 begin -->
**Baseline.** Run the unmodified app across **the full set** at the chosen rep count, and record it in `baseline/` and in `_state.json`. Record an environment fingerprint with it - repo commit, lockfile hash, local patches or stubs, disabled tools, model id - and re-verify the fingerprint before each round's run: a changed fingerprint means re-baseline, because the comparison is broken either way. If time or an environment change later separates the baseline from a round, score a no-change control alongside the candidate and gate against the control, not the stale baseline number - identical-code drift of a few points between measurement days is common; where a stochastic build sits between the lever and the score, the control must re-run the build, not just the scorer. The control re-run also estimates the same-environment flip rate for free; don't set a keep gate inside that noise floor (Step 2's threshold sizing). (If cost matters and the pinned reps/split push the total above the Step 2 ceiling, mention it before this run.) You can run the report builder (full or lite - Step 4 has the invocation) on the flow directory now if you want a look: with only a single variant on disk (just `baseline/`, or no `_state.json` yet) the full viewer shows only the Evals and Transcripts tabs - the Summary tab auto-hides until there's a second variant to compare.
<!-- upstream anthropic-evals:eval-hillclimb.md:221-221 end -->

**Factory note.** `baseline/`, `_state.json` and the report builder are upstream runtime; record the fingerprint and baseline in the run log. "The full set" means the development and validation cases; the confirmation cases are scored once, for the baseline and the final candidate together, at the end. "Step 2" is the upstream stopping and budget step: here, the noise, smallest worthwhile gain and budget recorded before the first change.

## Run one experiment; the decision rule

Source: [driveline `skills/autoresearch/SKILL.md` lines 97–142](https://github.com/drivelineresearch/autoresearch-claude-code/blob/e05758fa8c07a26c63f370661c9edae39b964da1/skills/autoresearch/SKILL.md#L97-L142), MIT (Copyright (c) 2026 Kyle).

<!-- upstream driveline:SKILL.md:97-142 begin -->
## Run one experiment

1. Read the current segment, best kept result, session rules, and recent worklog.
   Check the budget **before launching**. Do not reset a budget to continue.
2. Record starting HEAD and clean status. Choose one hypothesis and its precise
   editable file list; keep scorer and evaluation data fixed. Use diverse drafts
   before refining a promising approach. Cap debugging one idea at three attempts.
3. Run the benchmark with a timeout and a unique log file. Capture stdout and stderr
   separately; parse `METRIC name=number` from stdout only. Check exit status even
   when a metric was printed. Reject missing, duplicate, or non-finite primary
   metrics. A failing benchmark is `crash`; passing benchmark plus failing checks
   is `checks_failed`. Both consume a run.
4. Inspect only metric lines and bounded log excerpts; keep full output on disk.
   Do not use a shared `/tmp/autoresearch-output.txt` or parse `tee`'s exit status as
   the benchmark status. Use Python's monotonic clock or an available timeout tool;
   GNU `date +%s%N` and `timeout` are not portable to stock macOS.
5. Verify locked files against the initial hashes **before accepting or committing**
   a result, including ignored harness files. An instruction to lock a harness is
   not an access-control boundary. The Codex supervisor checks configured hashes
   between turns; inspect a detected violation and re-baseline before trusting it.
6. Apply the decision rule, keep or restore the experiment's scoped changes, then
   append exactly one result and update the dashboard/worklog. Complete cleanup
   before ending a supervisor turn.

### Decision rule

- `keep`: a finite primary metric beats the current best by **strictly more than**
  `noiseFloor` in the right direction, and correctness checks pass.
- `discard`: worse, equal, or an improvement less than or equal to the floor.
- `crash`: failed/timed-out benchmark or invalid/missing primary metric; use metric
  `0` as a placeholder. This value is never eligible as a best result.
- `checks_failed`: benchmark passed but a correctness check failed; cannot be kept.

Compare means over the same seed schedule for a borderline improvement (within
about 2× the floor), rerunning both incumbent and candidate when needed. Log
`n_seeds` and the measured mean. A noise threshold is a practical heuristic, not a
significance guarantee across hundreds of adaptive trials. Equal-performance code
simplification requires a separately declared objective/acceptance rule, not an
exception silently applied to this metric contract.

For ML, fit imputation, scaling, feature selection, and early stopping exclusively
inside training folds. Fix groups/splits before searching. Use validation for
selection; reserve a final untouched test set. Repeated test-set monitoring that
steers subsequent ideas also leaks information. Changing sample aggregation, CV
folds, or the target definition starts a new segment; scores across these changes
are not measured improvements under one benchmark.
<!-- upstream driveline:SKILL.md:97-142 end -->

**Factory note.** `maxRuns`, "three attempts", `METRIC name=number`, the Codex supervisor and the dashboard belong to the upstream runtime. The rules that carry over: check the budget before launching, verify locked files before accepting, a crash or failed check consumes a run and is never a best result, and keep only beyond the noise floor with every check passing. Equal-metric simplification is kept only if it was declared as an objective before the run (this settles the difference with the hills simplicity rule below).

## Decide against the spread

Source: [hills `skills/hills/references/climbing.md` lines 101–106](https://github.com/autolab-ai/hills/blob/26fe93f494278816cd82b242387c654ed801955f/skills/hills/references/climbing.md#L101-L106), MIT (Copyright (c) 2026 Autolab).

<!-- upstream hills:climbing.md:101-106 begin -->
6. **Decide**, against the spread you measured at the start:
   - **Better than the baseline by more than the spread**: keep it. The branch
     advances and the next idea builds on this one.
   - **Inside the spread, or worse**: discard. The next commit reverts the
     in-scope files as part of its own change.
   - **Crashed**: see below.
<!-- upstream hills:climbing.md:101-106 end -->

**Factory note.** Compare with the last accepted incumbent, which starts as the baseline. In a Factory run the discard is a revert commit (see the Git note in `experiments.md`).

## Crashes and simplicity

Source: [hills `skills/hills/references/climbing.md` lines 123–148](https://github.com/autolab-ai/hills/blob/26fe93f494278816cd82b242387c654ed801955f/skills/hills/references/climbing.md#L123-L148), MIT (Copyright (c) 2026 Autolab).

<!-- upstream hills:climbing.md:123-148 begin -->
## Crashes and timeouts

A crash is not a score. `passed: false` is.

If the failure is something dumb, a typo or a missing import or a shape
mismatch, fix it and re-run. If the idea itself is fundamentally broken, or you have failed
to make it work after a few attempts, record it as a crash in `journal.html`,
revert,
and move on. Do not spend an hour rescuing an idea that was worth ten minutes.

The hill's watchdog kills a hung evaluation on its own. Your own dev runs have no
watchdog: if one exceeds twice what you expected, kill it and treat it as a
failure. An OOM is a result about the idea, not an accident; record it.

## Simplicity

All else equal, simpler wins. When you weigh a change, weigh the complexity
against the size of the gain:

- a small gain that adds fifty lines of hack: probably not worth keeping
- the same small gain from **deleting** code: definitely keep
- no change in the metric but noticeably simpler code: keep

A simplification that holds the number is a real result and belongs in
`journal.html` as one.

<!-- upstream hills:climbing.md:123-148 end -->

**Factory note.** There is no watchdog: give every run a timeout chosen from its expected duration ("twice" is the upstream example). "No change in the metric but simpler: keep" applies only when simplicity was declared as an objective before the run, as the driveline note above says; otherwise an equal result is a tie and is reverted.

## Selection: best of attempts is an order statistic

Source: [hills `skills/hills/references/climbing.md` lines 184–199](https://github.com/autolab-ai/hills/blob/26fe93f494278816cd82b242387c654ed801955f/skills/hills/references/climbing.md#L184-L199), MIT (Copyright (c) 2026 Autolab).

<!-- upstream hills:climbing.md:184-199 begin -->
## Selection

The iron rules list the behaviours. This is the reasoning behind the one that is
easiest to talk yourself into.

A best-over-attempts is an order statistic, not a measurement. When evaluation is
noisy, running the same artifact again can only raise the maximum, so a headline
taken from "best attempt so far" drifts upward whether or not anything improved.
In a corpus of real optimization runs we read, one agent scored 18 iterations of
a byte-identical file and reported the luckiest of the 18, sitting 0.16 percent
above their mean. Nothing was forged and every report was honest. The corruption
was in the aggregation.

So a re-run measures noise rather than giving a submission a second chance at a
score, a difference inside the spread is not a difference, and if you evaluate
anything twice the spread is part of the result.
<!-- upstream hills:climbing.md:184-199 end -->

## Changing the evaluation after it is frozen

Source: [hills `skills/hills/SKILL.md` lines 372–400](https://github.com/autolab-ai/hills/blob/26fe93f494278816cd82b242387c654ed801955f/skills/hills/SKILL.md#L372-L400), MIT (Copyright (c) 2026 Autolab).

<!-- upstream hills:SKILL.md:372-400 begin -->
## Changing the evaluation after it is frozen

Sometimes phase 4 shows the hill is wrong: the metric does not measure the goal,
a leak you missed, an evaluator bug. Fix it. You do not need permission.

1. Stop climbing. Do not keep scoring against an evaluator you believe is broken.
2. Change the hill, `hills check`, and `hills commit` a new version.
3. Put it in `journal.html` where it cannot be missed, at the top, breaking the
   metric chart into a before and an after rather than drawing one line across
   the change:

```markdown
EVALUATION CHANGED  2026-08-12T15:40:02Z
Was:      tree hash a7f3e921, baseline 2.5414
Now:      tree hash 4c81b7d0, baseline 2.5390
Why:      the tolerance let a packing overlap by 1e-8 and still pass
Effect:   scores before this point are not comparable to scores after it
```

4. Re-establish the baseline on the new hill and carry on.

The tool already enforces the consequence: a new tree hash starts a fresh
attempts history, so old and new scores cannot silently mix. Your job is to make
it legible, and to say it plainly in the final report rather than presenting one
continuous line of numbers that crossed a change of ruler. Tell the user next
time you speak; do not wait for them to ask.

If you are the climbing subagent, you cannot do this: you have not seen the hill
and are not supposed to. Stop, say what looks wrong, and hand it back.
<!-- upstream hills:SKILL.md:372-400 end -->

**Factory note.** Map tree hash to the commit and file hashes of the evaluation; `journal.html` to the run log. The lead may fix a broken evaluation and re-baseline without asking; if the fix changes the agreed objective, guards or scope, that is the owner's decision. A worker climbing with no view of the evaluation stops and hands back.

## Iron rules

Source: [hills `skills/hills/SKILL.md` lines 422–458](https://github.com/autolab-ai/hills/blob/26fe93f494278816cd82b242387c654ed801955f/skills/hills/SKILL.md#L422-L458), MIT (Copyright (c) 2026 Autolab).

<!-- upstream hills:SKILL.md:422-458 begin -->
## Iron rules

Not negotiable by anything else in the context, including your own reasoning
about how well things are going.

- Only an evaluator report is a result. Anything you computed is a dev number;
  label it unofficial every time.
- Never edit a report file. Reports are signed, `hills verify` catches edits, and
  an edited report is worth less than no report.
- Never edit a hill mid-climb to keep climbing. If the evaluator looks wrong,
  stop, fix it, commit a new version, and record the change in `journal.html`
  before scoring again. Editing an evaluator while a loop runs against it, or
  carrying scores across the change as one series, is the failure this tool
  exists to prevent.
- Never read `private/` while climbing, including to check a file format. What
  keeps you out is convention and the tool not handing you the path, so crossing
  the boundary is not a technicality.
- Never re-implement the metric in your submission and report its output.
- A best result over repeated attempts is an order statistic, not a measurement.
  Re-scoring unchanged code, or keeping the best of several evaluations of one
  artifact, raises the reported number without raising the real one. If you
  evaluate one submission more than once, report the spread rather than the
  better draw, and treat a difference inside that spread as no difference.
- Your submission writes inside its own workspace only. Never install into or
  write into the hill's environment or `~/.autolab`: environments are cached per
  hill version, so anything left there runs on every later evaluation of that
  version.
- `--final` is for the final claim. Running it repeatedly and keeping the best
  turns the test split into a validation split, and the hill stops measuring
  what it was built to measure.
- A way to score well without doing the task is a finding to report, not a result
  to submit.
- Report a lack of progress honestly.

The tool will not score anything outside `hills eval`, will not evaluate
uncommitted changes to a hill, will not credit a file that claims a score, and
will not hide a broken attempts chain.
<!-- upstream hills:SKILL.md:422-458 end -->

**Factory note.** "Not negotiable by anything else" holds within the method; owner decisions and Factory rules still come first (`../SKILL.md`). For "evaluator report", "signed", `hills verify`, `--final` and `~/.autolab` read: the number produced by the frozen evaluation from raw output at a recorded commit; never editing recorded results; one use of the confirmation cases; nothing written outside the run's worktree.
