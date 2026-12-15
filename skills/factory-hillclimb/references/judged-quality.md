# Judged quality (no deterministic metric)

Read when the result can only be judged (copy, design, prompts, documents). For visual UI work with a council of screenshot judges, the full `design-hillclimb` Skill is the specialised tool. Upstream text between `upstream … begin/end` markers is quoted word for word and is method guidance, not permission. Where it names a tool, file, command or number that is not ours, the **Factory note** after it says what to use instead; the decision policy in `../SKILL.md` wins over any excerpt.

## Double baseline, blind comparison, keep and stop rules

Source: [design-hillclimb `skills/design-hillclimb/SKILL.md` lines 39–56](https://github.com/amElnagdy/design-hillclimb/blob/b339976333ea47fb85fc8483bb823443a765912c/skills/design-hillclimb/SKILL.md#L39-L56), MIT (Copyright (c) 2026 Ahmed Mohammed (amElnagdy)).

<!-- upstream design-hillclimb:SKILL.md:39-56 begin -->
For a climb, score identical evidence twice (0 and 0b). Use round 0 as the starting point. Noise is the largest absolute score movement, with a minimum of one. Report the baseline and key screenshots. Freeze criteria and scoring instructions. Changing the council or rubric requires a fresh double baseline on the last kept screen before comparing again.

## Run a climb

1. Verify findings against the screenshots. Prioritize issues shared by multiple judges, then severe defects. Consider removing unnecessary elements within scope.
2. Keep changes independently reversible, one commit per fix when authorized. Protect unrelated work. Ask before initializing Git. Capture and inspect all changed views and fix visible breakage before judging.
3. Score the candidate and blindly compare it to the last kept capture. Check every score against that same kept round. Incomplete evidence leaves the decision pending, with no loss charged.
4. **Keep** only if a strict majority of the full council picks the candidate and no score from any judge drops by more than the noise. A tie fails. A drop exactly equal to noise is allowed.
5. **Otherwise revert** the losing changes. If clearly separable fixes survive, recapture and judge the survivors once as `<n>r` against the same kept round. Keep them only if they pass both checks. If attribution is unclear or the retry loses, revert the whole round. Never patch a losing change forward.
6. Record the outcome and [report](references/reporting.md) with key before and after images. Count the survivor check as part of the original round.

## Stop, pause and finish

Check the last kept screen after baseline and each decided round. Stop when every judge scores it at least 9 overall with no high-severity findings. At budget exhaustion report what remains and ask whether to extend.

Pause after two consecutive rounds with nothing kept, even under instructions to continue automatically. Explain both losses, outstanding issues, remaining budget and a different next attempt. Wait for the user's decision before another round.

When the climb ends, [verify changed behavior](references/behavior-pass.md) and give the final report. Stay within the user's authorization for commits, external review, pushes, PRs and deployment.
<!-- upstream design-hillclimb:SKILL.md:39-56 end -->

**Factory note.** Screenshots, `council.mjs`, the brief templates and the linked `references/reporting.md` and `behavior-pass.md` are design-hillclimb files that are not shipped; record rounds in the run log and verify changed behaviour with the project's checks. "A minimum of one", "at least 9" and "two consecutive rounds" are that Skill's defaults, not Factory rules: take noise from the double baseline and set the run's own stop and pause rules before the first round. Pausing for the user applies when they asked for it or the run is not authorised to continue; inside an authorised run, stop by the rules in `../SKILL.md`. Majority preference also needs the guards, no drop on a critical criterion (decision policy, point 3) and, for adoption, the smallest worthwhile gain (point 5). Randomise comparison order per case.
