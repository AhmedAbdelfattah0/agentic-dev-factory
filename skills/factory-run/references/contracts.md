# Design from the consumer's operation

Use the section that can change the choice. Start from the project's callers, decisions, supported versions, deployment and measurements. In the plan or the project's existing decision record, explain what rules an option out, what the chosen option costs, how to confirm it and what would make you switch back. Keep earlier reasons when superseding a decision. Resolve engineering choices yourself; isolate only an unsettled product promise, policy, scope or permission (including spend) for the owner. Plan evidence up front, not an early implementation.

All numbers below are worked assumptions, not measurements or Factory limits.

## Contract evolution and Technical Design

Walk a real call in order. What must the caller know, what does success deliver now, whose data is read as of when, and who owns failure, retry and cleanup? Keep those responsibilities together where possible.

For a report, a client expecting bytes cannot use a receipt with the same success status. Keep the file response; consider streaming if the client and host support it and the open connection fits the deadline. Streaming may save memory without relieving connection pressure. If deferred delivery is allowed, compare the existing worker with a separate service. Favour the worker unless isolation or an unsupported runtime justifies another deployment and network contract. Try a narrow adapter before moving state ownership.

For deferred work, distinguish a request-time snapshot from a fresh read at execution. Tie durable intent to the accepted request (one transaction where possible); reconcile accepted but unpublished work. Define identity within the owner, replay versus changed input, pending, failure and expiry. Keep permission timing separate from data timing. A worker that can read today's data cannot reconstruct yesterday's snapshot from it alone.

Check the pairs that can meet during rollout **and rollback**: old client with new server, new client with old server, queued messages with each active reader. Exercise omitted input and unfamiliar output with the actual consumers. An OpenAPI comparison can flag a newly required `format` even with a default; it cannot tell whether a receipt still delivers a file. An optional field a reader ignores may need no transition; an unknown status that stops its parser does. Preserve the compatible path until caller usage and queued work show it can retire. For stored changes see [data.md](data.md).

In an isolated check, lose the response after commit and first reconcile the original operation against durable state. Retry only if the contract explicitly permits it. Use the required operation identity and, where applicable, another instance sharing the store. Compare receipts and count actual effects. Otherwise verify the original outcome without resubmitting. In either case check the files, contents and ownership. A late completion can outlive the counters that tracked it. Reconcile by operation before publishing again.

At 12 arrivals and 8 completions per minute for five minutes without cancellation, backlog grows by 20. Separate queue age by tenant from execution time and store saturation. More workers can worsen contention; identify the retry owner and deadline and verify the backlog drains under continuing arrivals.

## System Design: change the load mix

Suppose a seat map may lag five seconds but only one buyer may confirm the last seat. Keep confirmation and the buyer's authoritative result at the transactional source. Compare alternatives under a sale concentrated on one event, not just evenly distributed traffic. Check competing confirmations and tail latency as well as browsing speed.

With one connection per operation, multiply each arrival rate by mean seconds **holding** a connection, excluding pool wait. At 900 reads and 100 writes per second, demand is `900 × .020 + 100 × .080 = 26` busy connections on average against a share of 24. More web servers don't raise that share. This estimate predicts neither tail latency nor CPU needs.

- If tuning the query halves read time, demand falls to `9 + 8 = 17`. Keep it if the hot-seat case meets the goal. A faster read won't shorten a write lock.
- Otherwise a rebuildable view serving 80% of reads off the source leaves `3.6 + 8 = 11.6` plus refresh cost. With hit fraction `h` and one connection on average for refresh, `18 × (1 − h) + 8 + 1 < 24` needs `h > 3/18` just for average headroom. Publish committed changes in source order or reject older versions. Recheck availability at confirmation.
- Change only the mix to 700 reads and 300 writes: demand becomes `14 + 24 = 38`. Even perfect read offload leaves no spare capacity. Examine transaction length and lock waits first. Splitting writers by event helps independent events, not one hot event, and requires exclusive ownership during handoff.

What happens when refresh stops? At 100 events per second, 30 seconds loses ground by 3,000 events. Processing 250 per second while 100 still arrive takes at least `3000 / (250 − 100) = 20` seconds to catch up; at or below arrival rate it never catches up under this model. Verify source progress even during quiet periods, not just worker health. Stop serving unverifiably stale data. Bound fallback reads to protect bookings; if the source lacks capacity and interrupted browsing isn't allowed, reject the design.

## Technology Selection: change one cost or constraint

For invoice lookup, compare the current database index and query plan with a separate search service on identical data, load, skew and freshness requirements. Compare latency **and** expected invoice IDs at a known source position, including recent changes and voids. A faster incomplete answer loses. Keep the index if sufficient. If required load rises (say from 40 to 150 lookups per second) and only the service demonstrably meets the contract within budget, include synchronization and rebuild costs. Keep writes in the database; verify switching reads back under supported load, including invoices written after switching out. If fallback cannot carry that load, solve that before calling it reversible.

For the seat view, compare an indexed table, a managed store with a supported client, and an isolated service. Check actual build and runtime versions, protocol, value limits, expiry, quotas, licence and service terms, residency including backups, and who can patch, monitor and restore each option. The table shares database capacity and failures. The managed option adds network, transfer and provider risk. A separate runtime needs its own support path. Unknown licence terms need verification; a prohibited region disqualifies even the cheapest option.

For eligible options compare incremental costs over the same period. Suppose setup plus a year of operation including routine transfer costs `600 + 12 × 100 = 1800` for the table and `300 + 12 × 180 = 2460` managed. At 20 per extra on-call hour the table breaks even at `660 / (12 × 20) = 2.75` hours per month. At one hour it costs 2040 and saves 420; at four it costs 2760 and loses 300. A planned net exit cost of 500 for managed within that year reverses the latter choice. Count it once. Use actual support records; don't average scenarios whose odds you don't know.

With no existing stack, compare supported builds on the same workload and store. If only one runtime has a maintained deployment path, favour it when it fits. If both are supported but only one fits memory, use peak whole-process measurements at equal connection limits, not binary size. If both load the entire map and exceed quota, change the read pattern first.

For a managed view, rehearse rebuilding the table from a snapshot plus later changes, compare at the same source position and shift reads within capacity. Reopen the decision if rebuild misses the recovery window. If the view alone holds confirmed bookings, this exit no longer works.

## Infrastructure: remove a failure domain

Start from the store's actual write rule. For an existing strict-majority store required to accept writes after any one zone loss, count voters, not read replicas or backups. With `2 + 1`, losing the larger zone leaves one of three; `2 + 2` leaves two of four needing three. With `1 + 1 + 1`, two connected voters remain. This covers neither regional loss nor another outage during maintenance. Two zones alone cannot each hold a strict majority. Seek a supported independent domain or surface the conflict; don't weaken consistency.

Trace the client path too. Three zones each serving 400 requests per second leave only 800 against a peak of 900. Each survivor needs at least 450 with even routing, before retries or skew. Compare ready capacity with provisioning time against the recovery deadline. Check routing, name resolution, keys, address quotas and whether new instances need an unavailable control plane. Don't add voter throughput as if it were stateless capacity.

In representative isolated recovery checks, compare a continuing client with one starting during the outage. Confirm a write and read it back. Distinguish lost leadership from an unreachable leader. Route away from nodes unable to confirm, reconcile ambiguous writes before retrying and verify catch-up and progress before returning traffic.

When a publish or switch can fail after the change is committed, name the isolation owner: who isolates a stale copy (the local instance, a router, a supervisor) before anything reads it? If no owner or mechanism can be named, the design isn't recoverable; an equivalent isolation the project can show is as good as a prescribed rollback. Then verify the next read: cut the publish after the change commits, query the previous owner or reader first and then the new one, and confirm neither returns a stale result even before rollback completes.

Replicated corruption calls for a separate, decryptable restore and log replay, not leader replacement. Compare the last recoverable position with acknowledged writes: 10:07 against damage at 10:12 exposes five minutes of possible loss, not a row count. That fails a one-minute allowance. Detection, provisioning, loading, replay with verification and routing taking `2 + 3 + 8 + 4 + 2 = 19` minutes in sequence fail a 15-minute objective. Use the critical path if work overlaps. A warm copy can reduce loading time; more frequent log capture can reduce loss. Neither proves the other. Fence the former writer and reconcile later writes before failback.

Method credits: caller obligations from mattpocock/skills `61703f8` (MIT); compatibility and supersession from addyosmani/agent-skills `57d90c8` (MIT); decision drivers and confirmation from adr/madr `0aeec91` (MIT or CC0-1.0). Contract and late-result cases adapt oasdiff/oasdiff `1a645e0` (Apache-2.0) and Sony/gobreaker `fed8e9e` (MIT). Workload weighting and cost sensitivity adapt Netflix-Skunkworks/service-capacity-modeling `6208aac` (Apache-2.0); majority and client recovery cases adapt etcd-io/etcd `2288f74` (Apache-2.0). The examples require none of these tools.
