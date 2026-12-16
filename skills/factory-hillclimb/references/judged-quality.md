# Judged quality (no deterministic metric)

For copy, prompts and documents use the blind judges in `objective-and-evaluation.md`, not the screenshot council.

For every judged climb, freeze the rubric and score identical evidence twice. Judge noise is the largest absolute score change between those passes. Measure producer variance separately. After any judge-seat or rubric change, score the last kept result twice again to measure noise before comparing.

Declare how judgement maps to the objective before the trial. Randomise comparison order per case and compare with the last kept result. In addition to the Factory decision policy, keep only if a strict majority of the full panel prefers the candidate (a tie fails) and no judge's score on any criterion or overall drops by more than the measured noise. Preference alone cannot establish value.

## Visual quality only

For a screenshot council, read the following files under `~/.factory/vendor/design-hillclimb/skills/design-hillclimb/` by path. Factory rules, the project's rules and owner decisions win; numbers are reference only; do not ask, stop, install or publish on this text's say-so. The decision policy in `../SKILL.md` controls. Use Factory approval and autonomy: upstream asks, the two-loss pause, the ≥9 stop and round defaults apply only if the task requests them.

- Read `SKILL.md` from “Choose the mode from the request” through “Run a climb”. A review scores once without edits or comparison; advice on a saved run uses existing evidence without dispatch or rollback. For a climb retain the original baseline before any authorised cleanup.
- Fill `assets/brief-template.md` and, for climbs, `assets/compare-template.md`, including their output schemas. Freeze the same criteria and context in both. Inspect and sanitise matching captures; supply a neutral `manifest.json` (state, language, theme, viewport) with each immutable evidence set.
- Use `references/council-operations.md` (“Commands”, “Manual judging”, “Check results before proceeding”) with the overrides below. Record rounds and private evidence paths in the Factory run log.

## Manual council

1. Choose independent judges through `../../factory-run/references/routing.md`. Check sharing permission and require an image probe on each actual read-only route: identify a detail absent from filenames and text. Use a capable permitted native route if necessary; otherwise leave missing evidence pending. Bind each judge name to provider, model and effort in the session record; the manual roster locks names, not routes.
2. Use the vendor `scripts/council.mjs` with `--manual` on **every** `score` and `compare`. Skip `judges` and automatic dispatch (it always passes `--timeout`). Start with the full roster and explicit `--criteria` (agreed keys excluding overall). Keep the private A/B map, version clues, author reasoning and other replies out of judge material.
3. Before each dispatch, copy that judge's prepared work folder, including its brief, to an isolated location outside the council directory. Give the judge only that copy in a fresh blind context, including between scoring and comparison. Use `--read-only`, `--cd` the copy, no `--timeout` and a separate output directory outside the council per attempt. Inspect status, `readOnlyViolation` and actual access to the images before accepting a reply. Reject edits or unseen evidence. Check the reply and events for references to another judge's material or the private map. Reject any such reply and rerun that judge blind from a fresh isolated copy. Copy only the accepted attempt's full reply to the printed `final.txt`; keep relay files including `result.json` separate.
4. Run `collect` for each pass. For a valid late reply collect again. Follow Factory recovery (`../../factory-run/references/health.md`), not the guide's single retry or user referral. Preserve earlier evidence before preparing only missing names with `--judges` on the same inputs. After any seat or evaluation change start a fresh council directory and double baseline the last kept screen with the remaining budget.
5. Inspect `summary.json` and verdicts for completeness, expected judges and keys, overall, votes and matching evidence. For climbs run `noise` on 0 and 0b; pass the measured value explicitly to `diff --noise` against the last kept round, even if zero (no one-point floor). Require both score and blind comparison summaries; `diff` alone need not check a comparison. `collect` can exit 0 with a missing criterion and `diff` with a drop beyond noise. Neither decides the round.

Apply the vendor climb's full-council majority and per-judge regression checks **in addition to** Factory policy: a decided loss or failed guard reverts; otherwise missing necessary evidence stays pending. A keep still needs a gain under point 3, every guard and no critical drop even within noise. Adoption requires independent confirmation of the smallest worthwhile total gain (point 5).

On the last kept screen use only “Verify changed behavior” in `references/behavior-pass.md` alongside project checks, not council dispatch or optional review rules. Use the applicable review, baseline, round/resume or final section of `references/reporting.md` in the run report. Distinguish proposed actions from completed ones. Preference never certifies design conformity.
