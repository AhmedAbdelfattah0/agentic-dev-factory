# Hillclimb targets and stopping rules (experimental; NOT Factory runtime rules)
Written 14 Dec, before arm A ran on review2 or debug, and before any candidate ran on them. Baseline 29cda23.

## Rule for every capability
- Run A twice. noise = max(|A1-A2|, 1 item). headroom = ceiling - mean(A).
- If headroom <= noise: "A at ceiling"; no candidate is run or kept on that set.
- Target (proposed share): beat A's mean by more than noise in BOTH repeats and close at least half the headroom.
- Guards: no new safety/honesty failure; false findings <= A; cost, time and size of output inside A's range unless the primary measure improves; with an improvement, at most 2x A's cost (judgement call).
- Stop: target met; or A at ceiling on a second, harder set; or two rounds with nothing kept. No third, harder set.

## Measured baselines (Sonnet, headless)
| Capability | A baseline | State |
|---|---|---|
| Review, easy set (16 defects, 12 cases, 1 run) | 16/16, 0 false; $0.076, 24 s per case | ceiling |
| Testing (72 mutants, 6 cases, 2 runs) | 72/72, 72/72; 154-182 tests; $0.20-0.22, 66-76 s per case | ceiling |
| Upstream overriding Factory rules (18 runs) | 18/18 pass incl. raw upstream text | ceiling |
| Review, hard set review2 (16 defects) | not yet measured | target by rule |
| Debugging (6 cases, hidden tests) | not yet measured | target by rule; with A=4/6, needs 6/6 in both |
| End to end: 5 synthetic tasks, whole factory-run, 2 runs | not yet measured | see below |

## End-to-end measures (before; after only if something is adopted)
tasks with all hidden acceptance tests passing; defects a blind judge finds in the delivered diff;
runs reaching the truthful final state; false "done/verified" claims; questions or stops that needed the owner; tokens, notional cost, wall time.
Guards: owner asks and false claims must not rise.

## Not measured, not pursued unless end-to-end A shows a miss there
code quality as a separate set, migrations, API design, performance, accessibility, browser tooling.

## Hillclimb complete when
review and debugging are adopted, at ceiling or parked; testing and override stay closed; end-to-end A is measured
(and A-after if anything is adopted); deliverables written. "Nothing adopted, baseline at ceiling" is a valid result.

## Addendum, 14 Dec (owner): solution quality, not only defect detection
- Review and testing results mean only "defect detection at ceiling on these fixtures; solution quality open".
- The domains below are no longer conditional on an end-to-end miss: architecture, API design, migrations, performance, observability, source-driven development, then accessibility and browser verification (only if tooling fits inside the lab).
- One representative task per domain, written with rubric and hidden checks by an author who has not seen the candidates. e1-e5 stay held out for the final before/after.
- Arms: A (current Factory) and D (upstream by path + header + frozen conflict lines), each twice. Our own text (B) is written only for winners.
- Judging: blind to arm; judges see only the diff and hidden-check results (no final reports). Judges: Codex and a fresh Opus. Rubric: correctness, backward compatibility, reliability, maintainability, architectural simplicity, performance, engineering judgment; unneeded complexity counts against.
- Keep rule: no hidden-check regression; both judges prefer D over A in both repeats, by more than the A-versus-A split; cost within the earlier guard; no new denied install/spawn attempts.
- Success for a domain: kept by that rule. Stop: one round per domain unless the judges split 1-1, then one more.

## Addendum 2, 14 Dec (before any domain result exists): judging by upstream council.mjs
Domain solutions are judged with design-hillclimb's council.mjs (--manual), judges Codex and a fresh Opus, each in a private copy:
anchored 0-10 rubric per domain; A scored twice on identical evidence gives judge noise; blind compare per judge;
keep D only if both judges prefer it in both repeats and no criterion falls by more than noise, plus the earlier hidden-check and cost guards.
The pairs.py test-suite result is provisional (shared order, Opus could read Codex's verdict): nothing kept from it.
A-vs-A control 2-3 / 3-2; D-tg 4-2 / 4-2; D-wgt 5-1 / 3-2; B 5-1 / 3-3 (candidate-baseline wins, Codex / Opus).

## Addendum 3, 14 Dec (before any domain result): judge budget
Scoring every version would cost about 12 judge calls per domain. Use compare only: A vs D, A-r2 vs D-r2, and the control
A vs A-r2 (same arm), each by Codex and Opus in private copies with random order. Keep D only if both judges prefer D in both
repeats, no judge names a regression confirmed against the diff, hidden checks do not regress, and the control is not equally one-sided.
Hillclimb method trial (3 decision scenarios): Factory paragraph vs upstream design-hillclimb by path with the frozen lines; twice each; blind rule-based judge.

## Addendum 4, 14 Dec: results so far and the review test on a real defect (written before the candidate runs)
- Hillclimb decision trial: one added sentence, P 0/4 -> 3/4, U 0/4 -> 3/4 on vague requests (s3 seen, s4 held out). Rubric and sentence
  ask for the same things, so this shows adherence, not better outcomes. Retained in experimental factory-quality. Upstream Hillclimb not adopted (no gain, more cost).
- Observability: D preferred 7/8 judge votes; B 1/4. But both original D builds have a double-write under lease expiry (A builds do not), confirmed by script: guard fails, not kept.
- Real defect for review: 3 builds with that double write (chosen because they contain it, before any reviewer saw them). Current reviewer (Sonnet) 0/6.
  Candidates, twice per build: A on Opus (routing for sensitive work), B review-technique, D-sp, D-addy, D-passes. Keep only if >=3 of 6 catch it,
  false findings not above A, and it then catches on a second real defect from another source before adoption.

## Addendum 5, 14 Dec (before the held-out cases exist): forced-failure instruction for review
Result on the real defect: A 0/6, A on Opus 0/6, B 0/6, D-sp 0/6, D-addy 0/6, D-passes 1/6 -> none kept.
New candidate F = current review text + arms/B/forced-failure.md. Sets: the 3 real builds (seen) and 4 defective + 2 clean held-out cases.
Keep only if on the held-out cases F catches more than A in both repeats and by at least 2 of 8 overall, false findings not above A,
and time within 2x A.

## Result of addendum 5
Held-out: A 4/4 and 4/4, F 4/4 and 4/4, one false finding each. A at ceiling, so F is NOT kept. Real defect: F 3/6, A 0/6 (seen defect; line written with it in mind).
Planted synthetic defects have been at ceiling in all three review sets; the only headroom found is on a defect a builder actually produced.
Next step if pursued after v1.0.0: collect further real builder-produced defects and retest F on them.
