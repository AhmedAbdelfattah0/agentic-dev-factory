# Measuring the application

## What did we promise?

Start with the project's target and its source. Where does the user start, and what correct result must they see by the end? For a search, time from submission to usable results at the client if that is the promise. A handler timer misses queueing, transport and rendering. For a worker, a receipt may precede the durable effect. Don't invent a threshold or substitute a convenient internal metric.

When changing how durable jobs resume or whether earlier readers can use new writes, test each affected promise in isolation before review (see the [isolated recovery example](delivery.md#isolated-recovery-example)), even in Manual Merge or with no pull request or deployment. No rollout is needed.

Before changing the path, define which operations count and under what load. To show improvement or preserve prior measurable behaviour, capture or reuse a representative baseline on the known revision and target. If there's no predecessor, say so and measure the absolute target without inventing a comparison.

Use the project's tools and authorised, sanitised evidence. Match the journey mix (including slow cases), data size, arrival pattern, concurrency, resources, dependencies and observation window. Separate cold and warm runs if their mix matters. Keep correctness, access boundaries, error rates and relevant resource costs in view. A local result supports a local claim, not a production one.

## Which requests disappeared?

Compare the intended load with what the driver actually issued and what reached the service. A driver waiting for each reply may send less traffic as latency rises. If it delivered half the required rate, even perfect results don't prove capacity. Count at the promised boundary: a request lost before the server still matters to the caller. Distinguish unique operations from retry attempts.

Follow the same arrivals through completion, including failures, timeouts, drops and work still in flight across window boundaries. Don't substitute completions from earlier arrivals. Check sampling, export lag and gaps. A missing signal isn't zero failures; recover the evidence or leave the affected claim unverified.

Suppose 95% of searches must return correct results within 300 ms. Of 1,000 submissions, 940 qualified before. Now all 930 timed replies qualify, but the client confirms the other 70 timed out. That's 93%, down from 94%, not 100%. Without a matching entry count, don't claim a rate. Conversely, 970 qualifying and 30 late under matched load meets the target; accept a gain if it clears measured variation and the safeguards hold. A cache returning stale answers faster fails the correctness check.

Check units and bucket edges. With cumulative counts through 0.25 and 0.5 seconds, observations between those edges can't be placed precisely against 300 ms. If the bounds straddle the goal, get finer evidence or leave it undecided. Combine compatible distributions, not averages of host percentiles. See [Prometheus Go client bucket selection](https://github.com/prometheus/client_golang/blob/07a649b587de471c21cbd692ed2a9164a445ff9f/prometheus/histogram.go#L903-L927) (Apache-2.0).

## What would distinguish the causes?

Use existing entry and completion records first. Follow a representative slow or failed request across boundaries with a trace or profile. Check continuity and clock alignment; don't add overlapping spans. If the delay precedes the first handler span, compare enqueue and start times before tuning a query. Error-selected traces can explain a failure, not estimate its frequency.

Add a signal only for an unanswered question. With synthetic success and failure cases, inspect what actually arrives at the approved destination and whether it identifies the failing boundary. Check redaction, retention, storage and runtime overhead. Prefer bounded labels such as route pattern and outcome, never personal identifiers, raw URLs or payloads. Keep correlation details in restricted diagnostics. Don't export data, generate load or induce failures outside the authorised scope.

Fix the demonstrated cause with the smallest sufficient change and repeat the scenario and affected safeguards. If instrumentation or conditions changed, measure the unchanged version under the new conditions before comparing. Record the observed effect, sample limits and remaining gaps. A reproducible defect needs no optimisation rounds, nor does a met goal. For worthwhile comparisons between alternatives, use `factory-hillclimb` and its existing decision policy, including the unchanged control, guard sensitivity and confirmation against the starting point.

Diagnostic questions adapted from Addy Osmani's [performance](https://github.com/addyosmani/agent-skills/blob/57d90c8b288b6d87787e6451f24af6e095ef4488/skills/performance-optimization/SKILL.md#L30-L44) and [instrumentation](https://github.com/addyosmani/agent-skills/blob/57d90c8b288b6d87787e6451f24af6e095ef4488/skills/observability-and-instrumentation/SKILL.md#L224-L238) guidance (MIT).
