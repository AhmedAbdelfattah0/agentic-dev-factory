# Product experimentation and measurement

Load when evidence about beneficiary outcomes could change a choice in the objective, or when existing impact evidence or exposure is at stake. Follow the question, not a sequence:

- **Risk now, a running comparison, resume or stop?** Use [operations](experiment-operations.md) immediately. Don't wait for analysis to protect people.
- **Can we learn enough to choose?** Use [design](experiment-design.md) for the cheapest credible comparison. Set the [inference rule](experiment-inference.md) before new results. In execution, use [operations](experiment-operations.md) to establish readiness and actually run the authorised comparison, including a useful isolated one. A proposal is not execution.
- **A result already exists?** Go directly to [inference](experiment-inference.md). Recover what was actually specified beforehand; mark later choices exploratory. No launch needed to audit a claim.

## Which decision is still open?

Name who benefits, what they need, the alternative if evidence is insufficient and what result would change the choice. Compare against that alternative, not a weaker retired design. Fix an incorrect total and verify it; never deliberately leave it wrong for a control. Stop investigating a settled goal. A local rename, capacity calculation or performance comparison alone needs no product experiment. Lost purchase records can reopen a product claim even without a code change.

Search authorised history by mechanism, audience and outcome, not just feature name. Check objectives, decisions, metric definitions and versions, aggregate complaints and incidents. If the learning summary is empty look at stopped, losing and inconclusive comparisons. Match any stored result to the actual run and dates: a restart can retain an old verdict. Trace reports to their samples; two charts from one cohort aren't replication. State access gaps rather than “never tested”.

For and against each explanation, ask what still transfers across price, channel, season, eligibility, coverage, event definition and implementation. Use sound comparable evidence instead of repeating it. Prioritise uncertainties by how likely resolving them is to change action, reach and severity of benefit or harm, strength of existing evidence and cost of implementation, delay and reversal. Repeated tracking failures may make repairing measurement more valuable than another design.

**Make a prediction that can fail.** Suppose departures peak when shipping appears. Earlier work increased clicks but not payments; fixed-fee markets saw no benefit. Is it surprise, price itself or a slow quote? For signed-in accounts where variable fees are known at entry, show the same correct total at entry rather than later, always before commitment. Predict more accounts paying within seven days without excess refunds. Hold price and terms fixed. If exits just move earlier and payments stay flat with sufficient precision, the predicted gain fails. Timeouts test delivery cost; missing payment records undermine measurement, not the hypothesis. Even more payments wouldn't alone prove surprise was the cause.

Choose the engineering method and justified technical values. Respect existing owner decisions and approvals; don't invent a tolerance for loss, broaden the audience or turn a local choice into a growth strategy. Park only what depends on a reserved decision. An optional hypothesis isn't a delivery gate.

## Bring the evidence back together

In parallel work keep one accountable operator for each effect and respect task ownership, dependencies and capacity. At the join trace one eligible unit through the actual combined revision: do identity, access, definition, served policy and last durable write agree? A working display keyed by account and working analytics keyed by device don't establish an account effect. Don't pool audiences across tasks. Reopen affected evidence and review after changes to head, contract, tool, mix or denominator; keep independent evidence still valid.

Keep claims separate even when one action informs several:

- QA prevents conflicting definitions of “paid”; QC compares amount and currency to a trusted answer. Runtime Verification follows the served version through retries to one saved order. Check focus, keyboard access, direction and slow responses where relevant; an identical screenshot can hide broken focus. Product lift excuses none of these failures or independent review. One observation isn't two independent witnesses.
- Keep **Hillclimb** unchanged where applicable: compare with the last accepted incumbent under matched conditions, prove guards against known faults, measure unchanged noise, separate diagnosis, selection and untouched confirmation. Require gains beyond noise (or a primary tie within noise and a predeclared secondary gain beyond its own noise), all guards and no critical drop. Blind judging still needs a strict majority of the full panel and no individual criterion or overall drop beyond noise for any judge. Revert decided losses even if a reply is missing; otherwise a needed missing judgement stays `pending` on the same input. Keep its stopping and confirmation rules: adoption needs confirmed total value. A faster benchmark doesn't prove more purchases. Don't transfer panel voting, tie rules or code reverts to people.

## Decide and leave a usable lesson

Lead with the recommendation, scope and why: which benefit and harm bounds clear or miss which thresholds? What contrary evidence remains, what would reverse the decision, and what is still unknown? Use `Not met` for a demonstrated contradiction and `Not verified` for missing applicable proof, not `N/A`. Separate recommendation, owner decision, action actually verified and remaining exposure. No rollout on a recommendation alone.

In the existing permitted record tie the criterion to hypothesis, rival, comparator, revisions, environment, cohort, dates, metric and query definitions, authority, sanitised counts and calculation, uncertainty, exclusions, deviations, surprises and decision. Include last confirmed state, outstanding risk, recipient, next check and due time. Link corrections to earlier conclusions; preserve contrary results within retention policy. No new store. On the next related request retrieve this evidence before choosing: for fixed shipping revisit price and the contrary history rather than importing variable-fee lift. If payment rose but returns rose too, investigate decision quality rather than optimising clicks.

Method sources: [GrowthBook Skills, experiment history and learning](https://github.com/growthbook/skills/tree/52867bf8816ea10cd06c442c0ee3f42fbaf45ace/skills/experiments) (MIT), [Corey Haines, ab-testing 2.0.9](https://github.com/coreyhaines31/marketingskills/tree/90606af73c0848bc7d86e011a2e305c83961e0b3/skills/ab-testing) (MIT), [Design Hillclimb, behaviour checks](https://github.com/amElnagdy/design-hillclimb/blob/b339976333ea47fb85fc8483bb823443a765912c/skills/design-hillclimb/references/behavior-pass.md) (MIT). Use the diagnostic questions, not connector setup, scoring quotas or a target win rate.
