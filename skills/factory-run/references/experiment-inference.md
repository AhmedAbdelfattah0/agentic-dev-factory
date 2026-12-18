# Can the evidence support action?

Load to specify the analysis before new results, diagnose measurement, audit an existing claim or reconstruct an estimate independently. For current danger use [operations](experiment-operations.md) immediately. Work backwards from the claimed decision to the exact cohort, design and source, not from the dashboard's winner label.

## Which chances to claim success were allowed?

Recover the [design](experiment-design.md), including the original primary, margins, exclusions, directions, planned error and power, look history and versions. Distinguish precommitted rules from choices made after seeing results. Don't retrofit a stopping rule, switch the primary or promote a diagnostic. For new work settle the applicable choices below **before** looking.

- **Fixed horizon:** specify enrolment, maturity and final read. Inspect safety and measurement throughout, not efficacy for a convenient stopping time. Don't extend a completed result until it passes. After selective stopping a fixed-horizon interval need not retain coverage.
- **Early decisions matter:** choose a validated group-sequential design or time-uniform method under its assumptions. Specify information measure, mature observations, looks, maximum horizon, late arrivals, success, harm and futility boundaries. For example total two-sided spending `.05t²` at information fractions `.50, .75, 1` is `.0125, .028125, .05` cumulatively. Allocate tails and compute crossing boundaries accounting for correlated looks; these numbers aren't raw p-value thresholds. Sample fraction needn't equal information fraction. Check the tool's handling of overshoot; don't revise past boundaries using later counts. If claiming calibration, test error and uncertainty over repeated null scenarios matching allocation and looks, not one A/A.
- **Bayesian decision:** justify likelihood, prior, dependence, loss for wrong actions, stopping and posterior decision threshold. Check sensitivity to credible priors, fit, simulation convergence and decision calibration. `p=.04` doesn't mean a 96% chance of winning. Neither a posterior nor a dashboard label guarantees frequentist error control.
- **Any winner:** define the family across arms, metrics and segments. Ten independent true nulls tested at .05 each give `1−.95¹⁰ ≈ 40%` chance of some false positive. For family-wise control with valid p-values, Holm orders smallest first, multiplies by remaining count and takes running maxima capped at one: `.012,.021,.040 → .036,.042,.042`. Bonferroni at .05 would pass only the first. Neither repairs selected looks. Use compatible intervals for adjusted claims; false discovery rate for an exploratory list isn't the same guarantee.
- **One decision requiring benefit AND every guard:** require every component to pass its directional rule. For this intersection-union test alone, each can be tested at the claim's error level: any false joint success must pass a true component null. Plan joint power; this doesn't license separate claims or selection among variants. For segments estimate the predeclared arm-by-segment interaction with sizes, interval and family adjustment. Significant here but not there isn't a significant difference. Confirm discovered segments independently.

## Where could the denominator have changed?

Rebuild counts by cohort, arm, period, stratum and relevant client/revision from the decision source through **eligibility → coverage → unique assignment and reason → usable exposure → interaction → independent outcome → maturity**. Start with all assignments, retain unmatched units and investigate conflicting arms, crossovers, overlaps and identity changes. Outside coverage, forced tests and pre-draw fallback aren't random controls. After assignment, a delivery failure stays in its original arm for ITT. Use a symmetric display definition, not a flag read or a B-only click. Keep first valid display for reach while preserving evidence of conflicts.

Attribute by occurrence relative to assignment, not ingestion order. Exclude prior and out-of-window outcomes; reconcile late in-window ones. Deduplicate retransmissions by operation, not real repeated effects. Zero requires a complete trusted source and finished window. Example:

| Observed path | Count |
|---|---|
| One account assigned A, valid views on web then phone, one payment confirmation delivered twice | One assigned, one exposed, one paid |
| B fails to render; complete mature ledger has no payment | Assigned B, no verified display, known zero |
| Client defaults to A before any draw | Operational fallback, not control |
| B displayed; ledger feed interrupted | Assigned and exposed B, unknown outcome |
| A has a valid payment but no display record | Assigned A, paid, no verified display |

Four assignments, two confirmed exposures, two A successes; B has one known zero and one unknown, **not** `0/2`. Remove only the first account's two view records: confirmed exposures fall from two accounts to one. ITT still counts four assignments (two per arm) and both A successes. Check invariance to row order and repeat transport. A view of the same event stream isn't an independent outcome source.

### Sample ratio mismatch (SRM)

At the draw compare unique assigned units with planned probabilities **within each period and stratum**, not displays, clicks or outcomes. Use one count per arm per check, not a stack of cumulative snapshots. Prespecify diagnostic sensitivity and cadence considering repeated alarms and cost of misses. For independent draws with known positive probabilities summing to one and adequate expected counts, use `Eᵢ=Npᵢ`, `χ²=Σ(Oᵢ−Eᵢ)²/Eᵢ` against `k−1` degrees of freedom for `k` arms. For sparse counts use an exact binomial or multinomial reference as appropriate. For blocked, clustered or adaptive assignment reproduce the actual design distribution; don't analyse adaptive weights as fixed. Testing arm/segment independence isn't SRM.

`5,300/4,700` under equal independent allocation gives `300²/5000 + 300²/5000 = 36` on one degree of freedom. That's a strong alarm, not a diagnosis or direction of bias. If the first thousand were 90:10 and the next nine thousand 50:50, expected totals are `5,400/4,600`; totals alone cannot check either period. Opposite deviations can cancel.

Find the **first** discrepancy. At allocation inspect identity, seed, persistence, eligibility and config revision. At delivery inspect redirects, timeouts and caches. At ingestion and joins compare keys, delay, retries and filters to the independent source. A bot filter that removes newly active people can erase the very gain being measured. In analysis check post-treatment selection; across experiments inspect overlapping eligibility and spillovers. Investigate implausible jumps in units and event duplication rather than discarding large effects.

Suspend affected claims for unexplained mismatch. Reconstruct the original population symmetrically from sound sources where possible; document the correction. Never trim the larger arm to balance it or pool a repaired period with corrupted history. Justify any isolation independently of the effect and state the new scope. If only display telemetry failed, independently complete assignment and outcome records may still support ITT, not the mechanism.

### Balance can pass while inference fails

- With 100 payers per 1,000 assigned in both arms, active counts of 400 versus 600 make conversion among active users look like `25% → 16.7%` despite unchanged 10% ITT. Activity itself changed. Even equal active counts needn't mean equal composition.
- Check missingness and delay by arm and source. A fast page may close before sending success. With 110 known successes and 30 unknowns among 1,000 B assignments, B lies between 11% and 14%. Against complete A at 12%, that's **−1 to +2 points before sampling error**. Bound both arms if needed; neither zero fill nor complete cases are neutral. Justify weighting or imputation with a missingness model and sensitivity to differential loss. Unrecoverable selective loss can invalidate the requested estimate despite perfect SRM.
- Check a pre-assignment measure and, where useful, identical policies (A/A). A difference in the past suggests selection or chance, not treatment. One clean check doesn't exclude B-specific failures. Test that a known break is detected as well as a sound case accepted.
- Compare cohorts at the same exposure age across dates and the same cohort over time, keeping the assigned denominator. A repeated early spike that fades suggests novelty; one calendar spike across ages suggests a campaign or fault. Standardise within-period effects to a common target mix: A/B rates `90/1000 vs 8/100`, then `20/100 vs 190/1000`, lose one point for B each day but pooled `110/1100 vs 198/1100` falsely suggests +8 points. Account for weights and time dependence in uncertainty.

## Reconstruct the estimate and its uncertainty

Report arm sizes, values and event counts, absolute `B−A` and interval at the declared level, relative change `(B−A)/A` where meaningful and baseline nonzero. State units, tails and approximation. A confidence interval isn't a posterior probability. Use the actual independence unit and design for estimates and resampling. Preserve enough permitted aggregates: counts, sums, squares and cross-products can recover means, variances and covariances, not arbitrary cluster structure.

- **Binary:** for independent arms consider a Newcombe difference interval built from Wilson limits or inversion of a suitable score test. Use an appropriate exact or randomisation procedure for rare events. Zero observed harm mustn't give a zero-width assurance. Check that a nonzero absolute margin isn't silently converted from a relative input using an observed baseline.
- **Continuous:** check tails, unequal variance and dependence. For suitable independent means use Welch with matching degrees of freedom. A cap, trim, median or percentile changes the question; prespecify and compare with raw sensitivity, not a favourable post hoc cut. Resample whole assignment clusters, not visits, preserving design blocks and weights.
- **Ratio:** for unit pairs `(U,V)=(10,100),(3,10)`, ratio of sums `r=13/110≈11.82%` differs from mean of ratios `20%`. Check numerator and denominator separately. Preserve covariance by resampling complete pairs at the independent unit or, for regular independent units, approximate within-arm variance by `Var(U−rV)/(n·mean(V)²)`. A zero total denominator is undefined; near zero may be unstable. Define how individual zeros affect the chosen measure.
- **Prior adjustment (CUPED):** use pre-treatment history `X`, not a click caused by treatment. Fix window, common slope estimation and missing-history policy first. Compare raw and adjusted `Y−θ(X−mean(X))` with appropriate uncertainty. In the ideal single-variable case `θ=Cov(Y,X)/Var(X)` for positive variance; correlation .6 leaves `1−.6²=.64` of variance, not guaranteed sample savings. Check past or A/A predictive value, singular inputs and leakage; separate training or cross-fit flexible models.

Independently reproduce from sanitised source aggregates by hand or a suitable available reference, specifying numerical tolerance before comparison. Check sample sizes, sign, tails, interval and multiplicity. Swapping arms maps `B−A [L,U]` to `A−B [−U,−L]`. One-sided superiority over zero cannot hold in both directions. Keep the statistic's sign: `−abs(stat)` can make an effect in the wrong direction look significant. Investigate disagreements before relying on the result. If source detail is insufficient state what cannot be reconstructed.

## Compare bounds with the decision, not just zero

For non-inferiority with margin `m>0`, require `L>−m` for higher-is-better or `U<+m` for lower-is-better. To preserve the same claim when reversing the contrast, reverse the inequality and negate the threshold: `B−A>−m` becomes `A−B<+m`, so check the new upper bound `−L<+m`.

Non-inferiority can hold both ways. In percentage points, `B−A = 0` with bounds `[−0.10,+0.10]` clears both equivalence margins: `−0.10>−0.20` and `+0.10<+0.20`. Both one-sided tests pass, but neither arm shows superiority. Verify sensitivity: both versions failing to load or contaminated arms can manufacture similarity. Lack of significance isn't equivalence or safety.

**Worked continuation of the [design example](experiment-design.md).** Suppose mature, balanced periods, 100,000 assigned per arm, 98,000/97,000 verified displays and independent complete outcomes for everyone. Investigate the display gap but keep all assignments. With many independent events use the illustrative two-sided 95% approximation `B−A ± 1.96√(pA(1−pA)/nA + pB(1−pB)/nB)`. Results below are percentage points. Only B refunds change in the last two alternatives.

| Event | A / B counts | Difference [interval] | Implication |
|---|---|---|---|
| Payment | 10,000 / 11,000 | +1.00 [+0.731, +1.269] | Lower bound clears +0.30. Relative +10%; central net `100000×.01×20−6000 = 14,000` under the stated assumptions. |
| Refund | 1,000 / 1,000 | 0 [−0.087, +0.087] | Upper bound below +0.20. With payment and protections intact, recommend reversible expansion only in this market. |
| Refund instead | 1,000 / 1,150 | +0.15 [+0.060, +0.240] | Crosses +0.20. Complete but inconclusive on safety; don't adopt or selectively extend. |
| Refund instead | 1,000 / 1,350 | +0.35 [+0.256, +0.444] | Lower bound exceeds tolerated harm. Reject adoption despite payment gain. |

A payment interval `[+0.02,+0.18]` is positive but rules out the required gain at this level. A sound interval spanning the threshold is inconclusive; seek independent confirmation only if worth its cost. A cohort awaiting known maturity needs a dated read, not a rerun. Broken evidence needs recovery or a new valid comparison, not a wider label of uncertainty. Keep the comparator absent sufficient support unless a separate reason justifies another decision. Return scope, contrary findings and next action to the [learning record](experimentation.md); no recommendation grants authority.

Method sources: Microsoft ExP [SRM taxonomy](https://doi.org/10.1145/3292500.3330722) and [metric pitfalls](https://doi.org/10.1145/3097983.3098024); [Spotify Confidence 4.1.0](https://github.com/spotify/confidence/tree/0f12dd39afd15c48baf24e9d28fcbe72a905bb53/spotify_confidence/analysis/frequentist) (aggregates, allocation and spending, Apache-2.0); [Wise tw-experimentation 0.1.2.4](https://pypi.org/project/tw-experimentation/0.1.2.4/#files) (monitoring and CUPED, Apache-2.0, source archive SHA-256 `837d886f54270223a5ebfba77d69e89e4585f8593c2e48b305b36e12650b5d6e`, not a purported official mirror); [statsmodels 0.15.0](https://github.com/statsmodels/statsmodels/tree/278ff9950636cdd4939b4055e339a8e681d79cab/statsmodels/stats) (proportions, power, margins and Holm, BSD-3-Clause). Independent references, not dependencies: Wise's `^0.13` constraint excludes that statsmodels version. No upstream code included; for redistribution check notices, modifications, applicable `NOTICE` and dependency licences.
