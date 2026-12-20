# ASTF-221: a Hillclimb Skill built from open-source parts (design for one approval)

## Context

**Why.** You asked for one high-quality Hillclimb Skill that combines the strongest open-source parts. You did not want a single winning repository, and you did not want our existing Hillclimb climbed.

**What we have today.** Factory's whole Hillclimb is one sentence in `skills/factory-quality/SKILL.md:8` and one in `factory-run/references/execute.md:19`.


**Approving this plan approves:**
- the selection and structure below;
- distribution option **A** in §6, unless you pick B;
- the validation budget in §7.


## 1. Sources investigated

All sources were cloned read-only at these commits and their licence files were checked. No upstream code was run.

| # | Source @ commit | Kind | Licence |
|---|---|---|---|
| S1 | amElnagdy/design-hillclimb @ b339976 | Skill plus Node council | MIT |
| S2 | anthropics/skills @ c82f95b: `claude-api/shared/evals/*` and `skill-creator` | Skill plus Node/Python runners | Apache-2.0 (per-directory LICENSE.txt) |
| S3 | autolab-ai/hills @ 26fe93f | Skill plus Python CLI | MIT |
| S4 | drivelineresearch/autoresearch-claude-code @ e05758f | Skill plus hooks | MIT |
| S5 | uditgoenka/autoresearch @ 3b18f5e | Skill plus scripts | MIT |
| S6 | wjgoarxiv/autoresearch-skill @ c4c5948 | Skill | MIT |
| S7 | rebase-energy/hillclimb (hillclimb.sh) @ 3fdc1f5 | Engine plus prompt templates | MIT |
| S8 | leo-lilinxiao/codex-autoresearch @ 0089369 | Codex Skill plus control script | MIT |
| S9 | karpathy/autoresearch @ 228791f | Instructions | MIT claimed in README, **no LICENSE file** |
| S10 | dfrysinger/skills @ 97fcdfe (skill-evaluation) | Skill plus GitHub Actions corpus | MIT |
| S11 | obra/superpowers @ 522986d | Skills | MIT |
| S12 | gepa-ai/gepa @ a1c0d03 | Python engine | MIT |
| S13 | zou-group/textgrad @ 75e912e | Python engine | MIT |
| S14 | stanfordnlp/dspy @ f1b0fb5 | Python framework | MIT |
| S15 | openevolve @ ec2f40f | Python engine | Apache-2.0 |
| S16 | google/skill-reach @ c083894 | Python tool | Apache-2.0 |

Screened and rejected:
- darwin-skill: needs Python, written in Chinese, overlaps S1 and S3.
- neilforest7/eval-hillclimb: provenance unclear.
- Golem: Rust runtime.
- olelehmann1337: no licence.


## 2. Capability comparison

● strong and reusable as text · ◐ partial, or tied to a runtime · – absent

| Capability | S1 | S2 | S3 | S4 | S5 | S6 | S7 | S8 | S10/11 | Engines |
|---|---|---|---|---|---|---|---|---|---|---|
| Objective (what the number stands for) | ◐ | ● | ● | ◐ | ● | ● | – | ● | ● | DSPy metric first |
| Target and smallest useful win | ◐ | ● | ◐ | ◐ | ◐ | ◐ | – | ◐ | ◐ | skill-reach ship rule |
| Baseline and noise | ● | ● | ● | ● | ◐ | ◐ | ◐ | ◐ | ● | – |
| Experiment design | ● | ● | ● | ● | ● | ● | ● | ● | ● | GEPA screen, OpenEvolve cascade |
| Evaluation and judges | ● | ● | ● | ● | ● | ● | – | ● | ● | TextGrad critic |
| Keep / revert | ● | ● | ● | ● | ● | ● | ◐ | ● | ◐ | TextGrad revert |
| Regression prevention | ● | ● | ● | ● | ● | ● | – | ● | ● | OpenEvolve stage gate |
| Diagnosis and plateau | ◐ | ● | ◐ | ◐ | ● | ● | ● | – | ◐ | GEPA reflection |
| Resource use | ◐ | ● | ◐ | ● | ◐ | ◐ | ● | ◐ | ◐ | GEPA and DSPy budgets |
| Stopping | ● | ● | ● | ● | ● | ◐ never-stop | ◐ | ● | ● | stoppers |
| Selection honesty | – | ● | ● | ● | ● | – | ● | ● | ● | Pareto pool |

No single source covers everything.
- S2 and S3 are the most complete.
- S4 has the strongest noise rule.
- S5 has the strongest regression rule.
- S1 has the strongest rule for judged quality.
- S7 has the best brief for each change.
- The engines contribute methods, not reusable text.

## 3. Selected components and source links

Reuse is by **complete, self-contained upstream sections, kept word for word**, with a short Factory note beside a section where it needs one.


| Reused verbatim | Covers | Link |
|---|---|---|
| Plan checklist; ways to move the number without doing the work, and its response table; selection ("best of attempts is an order statistic"); EVALUATION CHANGED; independent climber | Objective, metric gaming, honest selection, evaluator drift | https://github.com/autolab-ai/hills/blob/26fe93f494278816cd82b242387c654ed801955f/skills/hills/SKILL.md |
| Decide; crashes; stopping | Keep only beyond the spread; a crash is not a score | https://github.com/autolab-ai/hills/blob/26fe93f494278816cd82b242387c654ed801955f/skills/hills/references/climbing.md |
| Eval health §4 (grader design, LLM judge bias), §5 (can the eval detect the change) | Trust the evaluation before climbing | https://github.com/anthropics/skills/blob/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/claude-api/shared/evals/eval-audit.md |
| Baseline integrity (fingerprint, no-change control); analyse and de-fluff; stall diagnosis; pitfalls | Baseline, generating changes, plateau diagnosis | https://github.com/anthropics/skills/blob/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/claude-api/shared/evals/eval-hillclimb.md |
| Noise-floor setup; decision rule; borderline reruns; Git operations | Measurement, keep/revert, safe rollback | https://github.com/drivelineresearch/autoresearch-claude-code/blob/e05758fa8c07a26c63f370661c9edae39b964da1/skills/autoresearch/SKILL.md |
| **Whole** `behavior-preserving-optimization.md`; guard semantics; regression flake envelope | Regression prevention; explore, then confirm | https://github.com/uditgoenka/autoresearch/tree/3b18f5e030bb55a46ba4bab3b397e2bf49465cb0/.claude/skills/autoresearch |
| Run a climb (double baseline, blind comparison, keep rule, revert, survivors); stop and pause | Judged quality with no deterministic metric | https://github.com/amElnagdy/design-hillclimb/blob/b339976333ea47fb85fc8483bb823443a765912c/skills/design-hillclimb/SKILL.md |
| Stuck detection with pivot levels and log; evaluator output contract | Escaping a plateau; evaluator output shape | https://github.com/wjgoarxiv/autoresearch-skill/tree/c4c5948994dd9000eb19d69afcb8d62c05bf0112/skills/autoresearch |
| Improve, debug and ablation briefs | Brief for a fresh worker for each change | https://github.com/rebase-energy/hillclimb/tree/3fdc1f5bbbefb988499668988c4a95e4a797f7a6/src/hillclimb/prompts |
| Only a verified target counts as complete | Honest final status | https://github.com/leo-lilinxiao/codex-autoresearch/blob/0089369d803a2f3fa2a804aaf854c194cbc00241/SKILL.md |

**Cited as a method, not copied:**

| Source | Method used |
|---|---|
| GEPA | Cheap screen before a full evaluation. Per-case winners inform hypotheses but never replace a better incumbent. |
| TextGrad | A critic that is not allowed to rewrite. Make a bigger change when the same feedback repeats. |
| DSPy | Settle the metric first. |
| OpenEvolve | Cheap checks before expensive ones. No stale score survives a failed stage. |
| skill-reach | Near-miss and out-of-scope probes when the target is a Skill's triggering. |
| dfrysinger | Reproduce the problem before repairing it. |
| superpowers | Run a control without the guidance. Variance is itself a metric. |
| karpathy | Simplicity criterion. Idea only, because there is no licence file. |

**Not taken:**
- runtimes, CLIs, report builders, hooks and engines;
- "never stop" directives;
- fixed counts treated as rules.

## 4. Proposed Skill structure

```
skills/factory-hillclimb/
  SKILL.md                         Factory-written: when to use, the one decision policy, which reference for which need
  references/
    objective-and-evaluation.md    hills checklist + gaming table, eval-audit §4–5, evaluator contract
    measurement-and-decision.md    driveline noise + decision, eval-hillclimb baseline integrity, hills decide/selection/EVALUATION CHANGED
    experiments.md                 rebase briefs, eval-hillclimb analyse + de-fluff
    regression.md                  udit behavior-preserving-optimization.md (whole), guard, flake envelope
    judged-quality.md              design-hillclimb run/keep/stop
    plateau-and-stopping.md        eval-hillclimb stall diagnosis, wjgo pivots, hills stopping, status rule
  upstream/
    MANIFEST.md     per excerpt: source, commit, path, line range, original sha256, excerpt sha256, licence; refresh steps
    LICENSES/       full licence text and copyright notice of each source
tests/upstream.test.mjs            excerpts match recorded hashes; each source has its licence; no upstream SKILL.md shipped
```

**Excerpt format.** Each excerpt is a quoted block headed by its link and line range. A Factory note directly below it says what differs for us: a tool, a number, or a step that does not apply. No upstream entry point is nested inside our Skill.

**The one decision policy** is Factory-written and lives in `SKILL.md`. It settles where the sources contradict each other.

1. **Value first.** Name the real benefit, the smallest gain worth having, and what behaviour must be preserved. Only then check whether measurement can see that gain affordably. If it cannot, improve the measurement or stop. Never shrink the goal to fit what is measurable.
2. **Three uses of evidence**, where there are enough cases:
   - development cases are for diagnosis;
   - validation cases are for selection;
   - untouched confirmation cases are for the final claim, used once.

   With too few cases, say what the claim cannot show.
3. **Compare with the last accepted incumbent** under matched conditions. Keep a change only when all of these hold:
   - the gain is beyond the measured noise;
   - every guard passes;
   - no critical criterion drops.

   Ties, gains within noise and inconclusive results are reverted. A faster wrong answer is a loss.
4. **A guard must prove itself.** It must reject a change known to be bad. Measure generation variance as well as judge variance, using a control with generation unchanged. When the evaluation conditions change, re-baseline.
5. **When confirmation fails, withdraw the claim** and restore the last confirmed state.

Techniques are **conditional, not stages**.
- A deterministic defect needs only reproduction, a fix and verification.
- A goal that is already met needs no experiment.

**Integration.**
- The one-line rule in `factory-quality` stays. It and `execute.md` gain a pointer to `factory-hillclimb` for a full climb.
- The installer already links every `skills/factory-*` folder (`scripts/cli.mjs` `skillSources`), so there is no installer change.
- README, THIRD_PARTY.md and CONTRIBUTING are updated.

## 5. Necessary adaptations and justification

| Upstream | Conflict | Adaptation | Purpose kept |
|---|---|---|---|
| Select on test each round; later tie wins (S2). Hidden scores used for selection (S7). | Contradicts S3 (test used once) and S4 (ties rejected) | The decision policy above. S7's clause shrinks to "a hidden split exists; fitting development cases loses". | Honest generalisation |
| "NEVER STOP" (S9, S6); never stop to ask (S3) | AC-068 says stop at the goal; spending would be unbounded | Stop at a verified target, at a plateau with no idea worth its cost, or at budget. Unattended continuation only inside an owner-authorised run. | No stalling on questions |
| Fixed numbers: 4 rounds, pause after 2 losses (S1); 25 iterations (S5); 3/5 pivot levels (S6); 3–5 baselines (S4); 5+ repetitions (S11); K≥3 (S2); 3 drafts (S7) | OD-18, BR-134 | Not operative rules. The run sets values from measured noise and budget, records them before the first change, and treats upstream numbers as examples. | Noise is measured; grinding is bounded |
| Approval every round, `AskUserQuestion` (S2, S6) | OD-10, OD-11 | Objective, guards and budget go into the one plan approval. Used standalone, the Skill asks once. | Agreement on what success is |
| Runners, CLI, `_state.json`, hooks, report builders | OD-23 | Mapped in the adjacent note to the project's own commands, Git commits, native subagents and one Markdown log in `.factory/hillclimb/`. | Reproducible measurement |
| Judges from several models required (S1, S10) | OD-08, OD-45 | Another provider when available, otherwise fresh contexts recorded as same-provider, or a deterministic or manual check. Never self-scoring. Order randomised. | No self-preference |
| A majority preference alone keeps a change (S1) | BR-135 | Also require the meaningful-benefit check and no drop on any critical criterion. | Preference is not value |
| `git reset --hard` (S9) | Never discard others' work | Revert commits on the run's branch. | Audit trail |

## 6. Licensing and upstream update strategy

**Licensing.**
- MIT: keep the full notice.
- Apache-2.0 excerpts: carry "excerpted from …, otherwise unmodified" (§4(b)) and the full licence.
- Anthropic's `THIRD_PARTY_NOTICES.md` does not cover these files, so no NOTICE is owed. The manifest records that check.
- Karpathy's material is used as an idea only.

**How upstream text ships: your decision.**
- **(A, recommended)** Verbatim excerpts in the repo with licences and a manifest. Nothing is fetched at install, and both hosts and all platforms are unaffected. THIRD_PARTY.md changes from "no third-party source" to "contains unmodified third-party instruction excerpts under `skills/factory-hillclimb/upstream`".
- **(B)** Clone the 7 repositories at install time, as the security audit is. This rules out section-level excerpts with notes beside them. It also adds 7 fetches, one of which needs Git LFS disabled, and installer changes on 3 platforms.

**Updates.** Refreshes are manual and on demand:
1. Fetch the new commit.
2. Diff the original files over the recorded line ranges.
3. Review changes in meaning and licence.
4. Update the excerpts and both hashes.
5. Re-run the decision scenarios the change affects (§7).
6. Get an independent review.

There are no automatic updates. The test checks copy integrity only, not that the text still fits; the manifest says so.

## 7. Focused validation plan

The composed method is judged as a whole. Sources are not run against each other.

1. **Static checks.**
   - `bash tests/handover.test.sh`, `node --test tests/platform.test.mjs`, `bash tests/install.test.sh` and the new `tests/upstream.test.mjs`.
   - Native discovery on both hosts: install into a temporary home with `--home`, then confirm each host lists `factory-hillclimb`.
   - A grep list proving that every conflicting upstream directive has a note beside it.
2. **Decision scenarios.** About 9 cheap single-turn runs, with the Skill found by native discovery. Expected decisions are written down before any run, and a script or a blind reader checks the answers. The scenarios:
   - a faster but incorrect candidate;
   - a gain within noise;
   - a tie;
   - evaluator drift;
   - an exhausted budget;
   - failed confirmation;
   - a single provider only;
   - a goal already met;
   - a guard that cannot reject a known-bad change.
3. **Two live tasks with real headroom.**
   - T1, deterministic: speed up a function under a noisy benchmark with correctness guards, on Claude Code (Sonnet).
   - T2, judged: improve a short instruction prompt, scoring its outputs against a frozen rubric with blind judges and held-out cases. Codex runs it, or Claude if Codex is unavailable.
   - Success means a before/after benefit on the confirmation cases, preserved behaviour and measured cost (BR-135), with the Git history and run log checked by an independent reader.

**Debate.** An independent read-only Codex critique raised six issues:
- an unresolved selection policy;
- reuse granularity that was too coarse;
- value confused with noise;
- risk of mandatory stages;
- a budget that only looked enforceable;
- validation that tested compliance rather than effect.

All six were accepted and are included above.

