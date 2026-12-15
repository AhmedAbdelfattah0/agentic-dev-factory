# Designing and running one experiment

Read when you propose, brief or apply a change. Upstream text between `upstream … begin/end` markers is quoted word for word and is method guidance, not permission. Where it names a tool, file, command or number that is not ours, the **Factory note** after it says what to use instead; the decision policy in `../SKILL.md` wins over any excerpt.

## Analyse with a fresh worker that sees development evidence only

Source: [anthropic-evals `skills/claude-api/shared/evals/eval-hillclimb.md` lines 229–229](https://github.com/anthropics/skills/blob/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/claude-api/shared/evals/eval-hillclimb.md#L229-L229), Apache-2.0 (Copyright 2026 Anthropic, PBC). Excerpted, otherwise unmodified.

<!-- upstream anthropic-evals:eval-hillclimb.md:229-229 begin -->
**Analyze.** If the next change is already clear - the user named a specific fix, or the last round's result points straight at one - skip the analyzer and write `vN/change.md` directly. Otherwise spawn **one fresh analyzer subagent** (the Claude Code Task tool) and give it: the previous round's **train-split trace files** - the runner writes a trace for every case, so don't hand over the `traces/` directory; list the exact `vN/traces/<id>_rep<k>.json` paths whose `<id>` is in `_state.json.train_ids` (or copy them to a scratch directory) and tell the analyzer not to read anything else under `traces/` - the **train rows of `results.jsonl`** so it sees every metric's per-case score, the **train rows of `trajectory/scores.tsv`** so it sees how each case has moved across every prior round, the current version of the artifact being iterated on, the scope and off-limits list from Step 1, and **which metric this round is targeting** - on round 1 that's the Step 1 goal, along with the guardrail metrics it must hold. The analyzer scans the scores to pick which transcripts to read, reads however it likes - sort by the target metric, diff low vs high scorers, correlate across metrics, spot cases stuck flat across rounds - and returns a proposed change with a short rationale that cites the specific traces motivating it. Save that rationale to `vN/change.md`. A fresh subagent each round keeps the outer session from accumulating transcript content in its own context.
<!-- upstream anthropic-evals:eval-hillclimb.md:229-229 end -->

## Apply, with a de-fluff pass

Source: [anthropic-evals `skills/claude-api/shared/evals/eval-hillclimb.md` lines 243–243](https://github.com/anthropics/skills/blob/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/claude-api/shared/evals/eval-hillclimb.md#L243-L243), Apache-2.0 (Copyright 2026 Anthropic, PBC). Excerpted, otherwise unmodified.

<!-- upstream anthropic-evals:eval-hillclimb.md:243-243 begin -->
**Apply.** (If `approve_each_round` is set, show the diff and one-line rationale and wait for a yes before running; a no counts as a reverted round with the user's reason recorded in `change.md`.) Before applying, do a **de-fluff pass** on the proposed change: cut anything that's a platitude, a restatement of default behavior, or advice with no operational content ("be careful," "think step by step"). Do this every round - fluff accumulates one reasonable-sounding sentence at a time. Then edit the actual files in the user's codebase and save the diff to `vN/change.patch` so it can be reverted cleanly (for a brand-new artifact with no prior version, diff against `/dev/null`). That patch is the round's record of what changed (and what the full viewer's diff drawer renders - click a variant row in Summary), so cut it against the user's real source paths - not a scratch copy under `.claude/hillclimb/` - so each hunk reads as an edit they can apply directly to their repo; if the loop is iterating on a temporary copy, diff the original file instead. Also snapshot the full post-change artifact - the system prompt, skill file, or whatever you're iterating on - to `vN/` (e.g., `vN/skill.md`) so each round is inspectable on its own without replaying patches. If the patch touches a path in `_state.json.harness_paths`, the next run will stop for `--approve-harness`: show the user the diff and wait for their OK rather than running the round unattended.
<!-- upstream anthropic-evals:eval-hillclimb.md:243-243 end -->

**Factory note.** Use the host's own subagent (Claude `Agent`, a Codex worker) with an explicit model. Train/test here maps to development cases for diagnosis, validation cases for choosing and untouched confirmation cases for the final claim (decision policy, point 2). `vN/` and `.claude/hillclimb/` become commits plus the run log. No per-round approval unless the owner asked for it.

## An independent climber

Source: [hills `skills/hills/SKILL.md` lines 274–279](https://github.com/autolab-ai/hills/blob/26fe93f494278816cd82b242387c654ed801955f/skills/hills/SKILL.md#L274-L279), MIT (Copyright (c) 2026 Autolab).

<!-- upstream hills:SKILL.md:274-279 begin -->
If you authored the hill in this context you have seen the evaluator internals
and the private layout, so delegate this phase to a fresh subagent. Its prompt
carries the hill name, the user's goal, the stopping criteria, and an instruction
to load this skill and follow `references/climbing.md`. Nothing about your
authoring work, nothing about what is in `private/`, no hints about what you
think will work. Without subagents, tell the user to clear the session first.
<!-- upstream hills:SKILL.md:274-279 end -->

**Factory note.** Load `factory-hillclimb` and this file in the worker's brief instead of `references/climbing.md`; give it the goal, the editable scope and the stopping rules, nothing about held-out material. The "Do not stop" paragraph that follows upstream is not adopted.

## Brief for one improvement

Source: [rebase `src/hillclimb/prompts/improve.md` lines 30–30](https://github.com/rebase-energy/hillclimb/blob/3fdc1f5bbbefb988499668988c4a95e4a797f7a6/src/hillclimb/prompts/improve.md#L30-L30), MIT (Copyright (c) 2026 Rebasian Technologies AB).

<!-- upstream rebase:improve.md:30-30 begin -->
Make **exactly ONE measurable change** to improve validation {{metric_name}}: one engineered feature, one model swap, one hyperparameter adjustment, one validation-scheme fix — a single attributable modification. State your hypothesis as the first line of `notes.md`. Keep everything else identical so the score change is attributable to your change.
<!-- upstream rebase:improve.md:30-30 end -->

## Attribute first, then change

Source: [rebase `src/hillclimb/prompts/ablation_cue.md` lines 1–16](https://github.com/rebase-energy/hillclimb/blob/3fdc1f5bbbefb988499668988c4a95e4a797f7a6/src/hillclimb/prompts/ablation_cue.md#L1-L16), MIT (Copyright (c) 2026 Rebasian Technologies AB).

<!-- upstream rebase:ablation_cue.md:1-16 begin -->
Attribute first, then change:

1. **Ablation study.** Break `solution.py` into its 3-6 major components
   (feature groups, model choice, preprocessing, validation scheme,
   post-processing). Estimate each component's contribution to the validation
   score: disable or simplify one component at a time and re-run a FAST
   evaluation (subsample rows / cut estimators so each run takes a minute or
   two — never full training). When an evaluation breakdown is shown above,
   let it focus the study: the largest error contributors point at the
   components worth measuring. Record findings in `ablation.md` — one line
   per component with its measured (or reasoned) impact — and mark the
   component you chose to target. If prior ablation findings are shown above,
   do NOT redo them; extend only what is missing.
2. **Targeted refinement.** Pick the highest-leverage component (largest
   impact or clearest weakness) and confine your ONE change to it. Name the
   component in the first line of `notes.md` (`<component>: <hypothesis>`).
<!-- upstream rebase:ablation_cue.md:1-16 end -->

## Brief for a failed attempt

Source: [rebase `src/hillclimb/prompts/debug.md` lines 1–1](https://github.com/rebase-energy/hillclimb/blob/3fdc1f5bbbefb988499668988c4a95e4a797f7a6/src/hillclimb/prompts/debug.md#L1-L1), MIT (Copyright (c) 2026 Rebasian Technologies AB).

<!-- upstream rebase:debug.md:1-1 begin -->
The solution script in your working directory (`solution.py`) failed when the orchestrator executed it. Repair it with the smallest change that preserves the original approach. Do not add features, change the model, or refactor.
<!-- upstream rebase:debug.md:1-1 end -->

## Record the root cause

Source: [rebase `src/hillclimb/prompts/debug.md` lines 25–25](https://github.com/rebase-energy/hillclimb/blob/3fdc1f5bbbefb988499668988c4a95e4a797f7a6/src/hillclimb/prompts/debug.md#L25-L25), MIT (Copyright (c) 2026 Rebasian Technologies AB).

<!-- upstream rebase:debug.md:25-25 begin -->
Diagnose the root cause in one or two sentences in `notes.md`, then write the repaired `solution.py`.
<!-- upstream rebase:debug.md:25-25 end -->

**Factory note.** Read `solution.py` as the editable scope, `notes.md` as the run log entry and `{{metric_name}}` as the agreed metric. Where the briefs say "validation", give the worker development results only: the validation and confirmation cases stay with the lead (decision policy, point 2). A "validation-scheme fix" changes the frozen evaluation: it is not an experiment; the worker hands it back and the lead treats it as an evaluation change and re-baselines (`measurement-and-decision.md`). "3-6 components" is an example. These are briefs to paste into a worker's prompt; the upstream orchestrator is not used.

## Git operations

Source: [driveline `skills/autoresearch/SKILL.md` lines 144–160](https://github.com/drivelineresearch/autoresearch-claude-code/blob/e05758fa8c07a26c63f370661c9edae39b964da1/skills/autoresearch/SKILL.md#L144-L160), MIT (Copyright (c) 2026 Kyle).

<!-- upstream driveline:SKILL.md:144-160 begin -->
### Git operations

Never stage the entire repository or restore/clean the entire working tree.
Inspect the diff and index. On a keep, stage **only the explicit experiment files**
using `git add -- <files>`, check `git diff --cached`, and commit with a description
and a valid `Result: {...}` JSON trailer. Record the resulting HEAD hash.

On discard/crash/checks_failed, use `git restore --source=<starting-HEAD> -- <tracked-experiment-files>`
and remove only exact untracked files created by this experiment after inspecting
those paths. Preserve pre-existing files and artifacts. Do not use blanket
`git checkout -- .`, `git clean`, or `git reset --hard`. If ownership is unclear,
pause with the diff intact. Record starting HEAD for discarded results.

Backtracking requires a clean experiment workspace and an explicit recorded parent;
restore the intended scoped code from that parent. Compare against the segment's
best metric, and leave the best code in place when pausing. Do not silently detach
HEAD or change branches under the Codex supervisor.
<!-- upstream driveline:SKILL.md:144-160 end -->

**Factory note.** Factory order: commit the experiment before measuring it, so every result belongs to a commit; on a keep the branch advances; on a discard, crash or failed check add a revert commit (`git revert`), so the next experiment starts from the incumbent and the history keeps the attempt. The upstream variant (restore files, commit only on keep) is equivalent only when nothing was committed. Work on the run's own branch in its own worktree. The `Result: {...}` trailer and the Codex supervisor are upstream runtime; record the result in the run log. Never discard work you did not create.
