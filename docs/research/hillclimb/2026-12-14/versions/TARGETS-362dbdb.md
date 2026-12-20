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
