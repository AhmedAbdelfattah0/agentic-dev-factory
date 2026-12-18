# Can a different Hillclimb method reduce work at equal quality?

This experiment concerns only optional measured improvement (BR-068, BR-135, OD-27). Its temporary limits do not govern Factory runs. The reference is bd8f3e9, before v1 acceptance. No installation or runtime change is proposed by this protocol.

## Starting evidence

The earlier local experiment at 3dfe7b4 reported a tie but did not execute the whole upstream loop. Scoring identical evidence twice, separating judges and comparing with the last verified result were missing. Improved goal wording on three of four requests did not establish better software. Eight unscored end-to-end runs cannot establish a baseline. These observations inform the design only.

## Source screen

The links pin the material inspected. License observations refer to the repository license or, for Anthropic, the claude-api directory. No upstream runtime is installed in the Factory.

| Source | License | Useful mechanism and fit |
| --- | --- | --- |
| [Design Hillclimb](https://github.com/amElnagdy/design-hillclimb/blob/b339976333ea47fb85fc8483bb823443a765912c/skills/design-hillclimb/SKILL.md) | MIT | Repeat a baseline score, separate blind judges and revert losses. The full Node council and screenshot workflow require independent judging within the loop, a poor fit for a text-only solver with deterministic checks. Retain blind assessment outside the solver. |
| [Eval Hillclimb](https://github.com/anthropics/skills/blob/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/claude-api/shared/evals/eval-hillclimb.md) | Apache-2.0 | Separate development feedback from held-out data, diagnose behavior and recognize stalls. Selected as the reference adaptation. The complete guide includes evaluator setup and separate analysis beyond the per-run context budget. |
| [Hills](https://github.com/autolab-ai/hills/blob/26fe93f494278816cd82b242387c654ed801955f/skills/hills/SKILL.md) | MIT | Freeze the objective and dependencies. Avoid adding the CLI and its autonomous experiment lifecycle. |
| [Skill Evaluation](https://github.com/dfrysinger/skills/blob/97fcdfe9f56f32d8ad81148da570f77538dc5a02/skills/skill-evaluation/SKILL.md) | MIT | Python corpus freezing and setup checks help reproducibility. They address evaluation readiness rather than selecting the next revision. |
| [GEPA](https://github.com/gepa-ai/gepa/blob/a1c0d0339aaac1b547448c3b7f0aa7eab63ecc47/src/gepa/core/engine.py) | MIT | Separate acceptance from candidate selection. A Python search engine and Pareto frontier are unnecessary for a single goal with hard invariants. |
| [Autoresearch](https://github.com/wjgoarxiv/autoresearch-skill/blob/c4c5948994dd9000eb19d69afcb8d62c05bf0112/skills/autoresearch/SKILL.md) | MIT | Explicit guard metric and noise handling. Its autonomous loop and encouragement to spend the iteration allowance conflict with stopping early. |
| [Skill Reach](https://github.com/google/skill-reach/blob/c0838946370100fb3881c271ed79216eeb6e51c2/src/reach/optimize.py) | Apache-2.0 | Empirical probes optimize descriptions and triggering. Python 3.12+ tooling measures a different outcome. |
| [Hillclimb.sh](https://github.com/rebase-energy/hillclimb/blob/3fdc1f5bbbefb988499668988c4a95e4a797f7a6/climbers/greedy/policy.py) | MIT | Its greedy policy repairs failures and selects strong parents. The Python 3.12+ dispatcher and tuning lifecycle would duplicate orchestration. |
| [TextGrad](https://github.com/zou-group/textgrad/blob/75e912e210864b61999781778cdf756d4468120f/textgrad/optimizer/optimizer.py) | MIT | Contextual diagnostic feedback is useful. A Python gradient optimizer and model engine would add dependencies to obtain it. |

## Original design before the baseline pause

A combines the existing Factory guidance verbatim. B distills the Eval Hillclimb loop to diagnosis, general fixes and development-only feedback. C tests a shorter instruction to address the largest gap and continue from the best partial gain without regression. B and C are adaptations. They cannot establish how complete upstream products perform. Prompt length is part of the measured cost.

For each of two development tasks, use two independent repetitions per method. Freeze the goal, starting output, assertions, model and feedback format. Test the baseline first. Exclude unsuccessful outcomes from efficiency calculations and disclose every failure. If baseline waste is zero, the target is undefined. If repeat range divided by mean exceeds the savings target, the comparison is too noisy. Either condition or a failed baseline pauses candidates.

Compare task means, then weight tasks equally. Require 30% fewer tokens, 30% fewer unsuccessful revisions and 25% less wall time through verification. A revision is unproductive if it fails an invariant or does not strictly improve the incumbent. A cost reduction cannot offset worse correctness, reliability or maintainability. Require a fresh independent assessor to compare anonymous outputs, check duplicate scoring and flag any regression. One sealed confirmation pair may reject a finalist but cannot establish generality.


## Final amendment and deviations

The owner authorized a final ten-slot round after the first four runs. Two development scenarios each received two A runs and one slot each for B and C. Failure disqualified a candidate from further runs. Two slots were reserved for confirmation only if a method qualified. Zero waste in a successful baseline requires zero candidate waste. Failures count toward resource consumption and success rates, and only verified successes enter efficiency comparisons.

The final round continued as a directional comparison despite a failed pool baseline and cache waste varying from zero to one (range divided by mean of 0.5 gives 200%). The first cache timing was also incomplete. We interpreted the final-round instruction and prohibition on further redesign as permission to finish the development comparison. The owner did not explicitly waive each original pause condition. This departure prevents a clean confirmation under the original protocol. No further trials followed.
