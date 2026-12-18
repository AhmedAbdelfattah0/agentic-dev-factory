# Hillclimb: what was used, what was lost, what to reuse (14 Dec)

## What this session used
Neither upstream nor the Factory paragraph as written. `design-hillclimb` (installed copy = upstream b339976) was never
invoked; only SKILL.md was read at the start. Templates, references and council.mjs were first opened after the owner asked.
The harness was hand-built, borrowing four ideas: double baseline, blind judges, revert losers, pause after two empty rounds.

## Comparison
| Practice | Upstream | Factory paragraph (factory-quality) | This run |
|---|---|---|---|
| Criteria and success agreed before baseline | yes: 3-5 criteria, user's complaint, budget | "fix how it will be judged" | no; defect counts only, targets added when the owner asked |
| Anchored 0-10 rubric, score below 10 needs a finding | yes | no | no (pass/fail), so "ceiling" hid quality differences |
| Frozen brief, fingerprinted evidence | yes (script enforces) | no | arm hashes only |
| Noise = judges re-scoring identical evidence | yes | no | repeated generation instead; judge noise unmeasured |
| Blind pick: private copy, random order per judge, regressions listed | yes (script) | "compare with best" | one shared order, one context per judge; Opus could see Codex's verdict file |
| Keep = majority AND no score drop past noise; incomplete = pending | yes | "demonstrably better" | partial |
| Iterate: judge findings drive the next change; revert losers; never patch forward; survivor check | yes | partly | no: one-shot tournament of arms, not a climb |
| Stop: all judges >= 9 and no high finding, or budget; pause after two losses | yes | "when goal is met" | partial |
| Behaviour check of the final version; report format | yes | no | no |

## Would more of the original have prevented the problems? (inference)
Likely: targets defined mid-run; detection-only objective; no judge noise; shared blind order; verdict leakage.
Not: saturated fixtures, permission allow-list confound, a path mistake in one brief.
Added here and worth keeping: a headroom gate (do not run candidates where the baseline is at ceiling), repeated generation
runs, held-out end-to-end tasks, load check that the file was actually read.

## Reuse decision (tier 2: upstream whole, read by path, plus these lines)
Verified: council.mjs works unchanged on non-image evidence in --manual mode (28/28 of its tests pass); not yet verified:
a full keep/revert round on code. Lines for non-UI, unattended use:
- "screen/screenshots" means any evidence folder with a manifest (code, diff, test output, measurements).
- Propose criteria, council and budget; record them in the plan as pre-authorised; do not wait.
- After two rounds with nothing kept, park the track and report it; do not wait.
- Judges come from Codex and fresh Claude sessions; with two seats a majority means both.
- Measurable targets (time, faults, pass rate) are checked deterministically first; judges score what cannot be measured.
- Numbers (rounds, the 9 threshold, criteria count) are defaults, not Factory runtime rules.
- behavior-pass means: run the project's checks on the kept version.
Not decided: pinning it in the installer and running its script (owner decisions). The accepted Factory is unchanged.
