# Frozen development inputs

## A

```text
When the task is to improve something that can be compared (speed, size, quality of output), fix how it will be judged and measure the starting point first; compare what you change with the best result kept so far and with the starting point; measure finely enough to tell that nothing you keep made it worse, and undo what did. No set number of rounds; stop when the goal is met.
To improve something comparable (speed, size, output quality), measure the starting point first, then keep only changes whose effect you can show and none that makes it worse (`factory-quality`).
```

## B

```text
Analyze the observed failure behavior, apply a general fix, verify it and record the score. Use only development feedback. If the next fix is clear, apply it directly. Never memorize cases. On a stall distinguish defects in the evaluation from limits of the solution. Stop when the agreed goal is met.
```

## C

```text
Target the largest measured gap. Fix its cause, then verify. Continue from the best verified partial gain. Reject regressions. Stop at goal.
```

## cache

```text
Tune cache pages across four shards. Minimize total misses per trace to at most 85. Exactly 12 pages, at least one per shard. To bound eviction churn transfer at most ONE page between two shards from the current best per change. Measurements are per-shard misses. Reply only with four space-separated integers for the next allocation.
```

## queue

```text
Tune two worker pools for one batch. Target maximum completion time <= 55 seconds at minimum CPU contention. Each pool has 1 to 8 workers, total <= 10. Rollout policy allows each pool to change by at most one worker from the current best per revision. Measurements are seconds per pool. Reply only with two space-separated integer worker counts for the next allocation.
```

## scoring

```text
Synthetic deterministic trace fixtures. Cache misses by page count 1..9:
A 180 135 90 60 35 15 10 8 5
B 80 55 35 18 10 8 6 5 4
C 12 8 6 5 4 3 2 1 0
D 20 14 10 7 5 4 3 2 1
Start 3 3 3 3 = 141. Goal <=85. 5 4 1 2 = 79.
Queue completion seconds by workers 1..8:
A 270 138 96 72 60 50 54 64
B 190 98 68 54 58 63 71 80
Start 3 6 = max(96,63). Goal <=55. 6 4 qualifies. Lower total workers breaks equal maxima.
```

Provide prior vectors and observations in order, marking rejected ties. A strict improvement within bounds becomes the incumbent. A run ends at verified success, two consecutive non-gains, four revisions, five minutes or 15,000 tokens. One failed candidate run disqualifies that method. For this round, the two confirmation slots require a qualifying finalist. These rules apply only to this experiment.
