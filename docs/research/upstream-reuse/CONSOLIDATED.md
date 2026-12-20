# Upstream reuse assessment: amElnagdy skills in Agentic Dev Factory (consolidated)



Evidence labels: **V** verified in source or by running; **R** from earlier research, not reproduced; **P** inference.

## 1. Baseline and versions


- **No upstream changed since the 14 Dec assessment.** "Assessed vs latest" is the same text, so every gap below comes from what was selected, not from upstream drift. (V)
  - One material difference: `origin/main` contains `factory-hillclimb` (PR #2) and its hash-checked quoted-excerpt mechanism (`skills/factory-hillclimb/upstream/manifest.json`, `tests/upstream.test.mjs`). That is an already-approved reuse pattern.
- **Upstream tests rerun by the lead:**
  - review-skills: 78 tests, 77 pass, 1 skipped
  - design-hillclimb: 28/28 pass
  - delegate-skills (relay smoke and parity, run by the worker): green
  - guard-skills: no executable tests

## 2. Verdict per repository

| Repository | What we actually reuse | What we recreated or left out | Verdict |
|---|---|---|---|
| **review-skills** | Nothing directly. No reference anywhere in `skills/`. | Review technique partly re-expressed and weakened (the three sweeps the 14 Dec assessment selected are not actually prescribed). Not used: reviewer config isolation, structured finding validation, rebuttal reasoning, PR review-thread harvesting (babysit-pr). | **Reference-level influence and partial recreation; zero direct reuse.** Factory review topology (blind, criterion verdicts, legitimacy classes) is deliberately different and should stay. |
| **guard-skills** | Nothing directly; 0 of 5 guards are loaded. | Testing rules compressed from 353 lines (test-guard and its references) to 12; clean code from 1,428 lines to the 8 AI-defect bullets in a 37-line skill; docs from 320 lines to 9. wp-guard and woo-guard (657 lines) were never analysed in depth. | **Outcomes rewritten, expertise not retrieved.** Our summary keeps the rules but drops the *methods* (boundary and MC/DC row selection, per-runner practice, claim-verification procedure, SOLID diagnostics). |
| **design-hillclimb** | On `origin/main`, `factory-hillclimb` quotes `SKILL.md:39-56` (the climb rules) verbatim with hash and licence. | Not reused: the council runtime (`council.mjs`: evidence fingerprints, blinding map, validation, retry, tally), the scoring and compare brief templates, the behavior pass, the reporting format, the manual-judge fallback and the six behavioral evals. | **Genuine but narrow reuse.** The engineering that makes a judged climb trustworthy was left behind, and BR-135 live evidence is still pending. |

**Overall answer:** for three of the four repositories we extracted a small part (or only the idea) and rewrote the rest in our own words. delegate-skills is the only one integrated as code, and only its relays. Much of the rewriting is justified Factory orchestration, but a substantial share is engineering expertise duplicated at lower depth. That share is where direct reuse is the better option.

## 3. Consolidated capability table

Status is one of: Reused directly, Partially reused, Duplicated (rewritten), Overridden, Weakened, Restricted, Not used. **Rec.**: DR = direct reuse by path; INT = integrate (selected sections with Factory precedence); REP = replace our custom text with an upstream pointer; EXCL = justified exclusion. Upstream versions are those in §1. Factory locations are on `d3c6e57`.

### 3.1 delegate-skills (`b61f641`)

| Capability | Upstream source | Factory implementation | Status | Difference and implication | Rec. |
|---|---|---|---|---|---|
| Relay dispatch, `result.json`, process-tree abort | `{codex,claude}-delegate/scripts/relay.mjs` | `host-claude.md:8-13`, `host-codex.md:24` | Reused directly | Works, and the vendor pin avoids the stale global copies | keep |
| Brief → dispatch → wait → review → land loop | `*-delegate/SKILL.md` | `execute.md:15`, `factory-run/SKILL.md` | Duplicated | Mechanics rewritten; F adds independent review and delivery | REP (mechanics only) |
| Brief template and report contract | `writing-the-brief.md` | `execute.md:15` (prose list) | Duplicated | Workers get no four-part report contract | INT |
| Premises freeze; carry decided constraints into later briefs | `writing-the-brief.md`, `multi-task-queues.md` | absent | Not used | No procedure when a premise proves wrong mid-run | INT |
| Full `result.json` statuses (exit 2, `failed`/`timeout`/`aborted`, empty message, failed subagent spawn) | `dispatch-and-poll.md` "The result", "When a run misbehaves" | `host-claude.md:13`, `routing.md` Fallback | Partially reused | F names only 127 / `codex_unavailable`, so fallback decisions lack specifics | REP |
| Tests-first review of the worker diff; inspect staged and untracked files | `review-and-land.md` | `factory-quality:31`, `execute.md:15` | Weakened | Plain `git diff` misses staged changes and untracked contents | REP |
| `readOnlyViolation` tripwire | `claude-delegate` review-and-land | never read | Partially reused | A read-only reviewer that wrote files goes unnoticed | INT |
| Keychain false negative under Codex's sandbox | `claude-delegate/SKILL.md:36-40` | `host-codex.md:24` (symptom only) | Partially reused | A Codex lead can wrongly fall back to a same-provider review | REP |
| `--no-project-doc` | codex relay | absent | Not used | Conflicts with handing over instruction files on purpose | owner question |
| `--subagent-model`/`--subagent-effort` | codex d&p | absent | Not used | A worker's subagents run on defaults; upstream records a 50-minute idle after a refused spawn | INT |
| `--timeout` watchdog | relay | absent | Not used | Would be an imposed stop (BR-055/BR-139), but it is also process recovery (BR-100) | owner question |
| `--max-turns`, `--max-budget-usd`, `--dangerously-skip-permissions`, `danger-full-access` | relay | absent or forbidden | Restricted | artificial caps or unsafe | EXCL |
| Sequential queues by default | `multi-task-queues.md` | `parallel.md` | Overridden | Conflicts with BR-043/BR-046/OD-13 | EXCL |
| End-of-queue coherence check | `multi-task-queues.md` | per-task PR and CI | Overridden | No wave-level combined check after several merges | owner question |
| `delegate-setup`: discovery, lanes, fleets | `delegate-setup/**` | not linked | Not used | See §5 (routing) | INT (read-only) |
| 21 implementer relays sharing one result contract | `implementers.mjs` | Claude and Codex only | Restricted | Ready path for new agents (BR-029) | EXCL now |
| Upstream relay contract tests | `test/relay/*` | CI runs both relays' `--help` only | Partially reused | A pin bump is not checked against upstream contracts | INT |
| Lead hand-over (BR-028/OD-43) | not provided | `scripts/handover.sh` | n/a | Upstream covers Claude **workers** from a Codex lead, not lead failover. The relay cannot host a Claude lead (no skills, no Agent tool, commit denied) and cannot pass `--approve-for-me`. `handover.sh` duplicates nothing. | keep; input to the BR-028 design |

### 3.2 review-skills (`092f8a8`)

| Capability | Upstream source | Factory implementation | Status | Difference and implication | Rec. |
|---|---|---|---|---|---|
| Hunk, removed-invariant and caller/contract sweeps | `debate-review/assets/prompts/review-main.md:16-24` | `factory-review:34-36` ("read the diff and code around it") | Weakened | Selected on 14 Dec, never wired in. Reviewers get no systematic method for removed lines or changed contracts. | REP / DR (M:16-24, M:44-45) |
| Precision and evidence: trigger → wrong result | `review-main.md:44-51` | `factory-review:37` | Weakened | Findings lack a reproducible-trigger requirement | INT |
| Standards discovery with exact rule and offending line | `review-main.md:27-28`, `review-pr.mjs:232-260` | `factory-review:16` | Weakened | — | DR |
| Confirm / refute / downgrade reasoning | `review-debate.md:17-32`, `review-rebuttal.md:14-21` | `factory-review:56` (debate on real disagreement) | Weakened | Useful as reasoning inside our debate only; the fixed sequential chain stays excluded | INT |
| Sequential, non-blind debate chain | `SKILL.md:12-15`, CLI | blind pair (`factory-review:26`) | Overridden | Blindness prevents anchoring (BR-073) | EXCL |
| Confidence ≥0.5 filter, <15 findings cap, missing verdict filled as `confirm` | CLI, `validate.mjs:81` (V) | no caps (BR-084) | Overridden | Silent consent and caps conflict with OD-18/BR-084 | EXCL |
| **Project agent-config isolation** (`sanitizeAgentConfig`: 11 paths such as `.claude`, `.codex`, `.mcp.json`, on a disposable copy) | `scripts/lib/agent-config.mjs:7-84`, tested | none | Not used | An independent reviewer can run under the reviewed repo's own hooks and MCP. Already flagged as a possible gap on 14 Dec; still open. | DR (helper only, on a separate copy) |
| Structured finding schema, ID accounting, lost or invented disposition checks | `references/schema.md`, `validate.mjs` | narrative only | Not used | No mechanical reconciliation of every finding's outcome | INT (ID accounting, not status semantics) |
| Relay completion checks before accepting a review | `dispatch.mjs:114-132` | `host-claude.md:18` ("usable review") | Weakened | — | INT |
| Clean committed snapshot for review | `local.mjs` | committed head in run worktree | Restricted | — | INT (detached snapshot principle) |
| Dirty-tree synthetic snapshot; inline comment anchoring; forge publication (GitHub, GitLab, Azure) | `local.mjs`, `diff.mjs`, `forge.mjs` | none | Not used | Publishing needs owner authority (OD-22/24) | EXCL pending authority |
| **PR review-thread harvest** (GitHub/GitLab, paged, outdated/resolved state, SHA) | `babysit-pr/scripts/threads.sh` | `deliver.md` never reads review comments (V) | Not used | Valid reviewer and bot findings on the PR are invisible before "ready" or merge | DR (read-only) |
| Cross-round evidence, re-harvest before merge | `babysit-pr/SKILL.md` | `deliver.md:21-27` (own evidence only) | Weakened | — | INT |
| Reply, resolve and push from babysit-pr; stop after two pushes; ask before merge | `babysit-pr` | OD-20, delivery modes | Overridden / Not used | Conflicts with OD-20 and OD-22/24, or needs authority | EXCL |

### 3.3 guard-skills (`95a54f2`)

| Capability | Upstream source | Factory implementation | Status | Difference and implication | Rec. |
|---|---|---|---|---|---|
| test-guard core rules (distinct defect, caller behaviour, boundary mocks, value-only parametrization, framework-only, real state, persistence) | `test-guard/SKILL.md:38-104` | `testing.md:3-12` | Duplicated / Partially reused | Same intent; the diagnostics behind each rule are dropped | REP (`testing.md` lines 5-6, 8, 10) |
| Limit and neighbour values; MC/DC independent-condition pairs | `test-guard/SKILL.md:60-76` | absent | Not used | Our failure-path rule cannot tell inclusive from exclusive limits or a wrong connective | DR |
| Scenario → outcome naming; incident regressions | `test-guard/SKILL.md:83-93` | partial | Not used / Partially reused | — | DR / INT |
| Per-runner practice: pytest, PHPUnit/Pest, Jest/Vitest | `test-guard/references/{pytest,phpunit,jest}.md` | none | Not used | Examples, not mandates; needs OD-03 clarification | DR on demand |
| LLM-app testing (prompt contract, telemetry, agent transitions) | `test-guard/references/llm-app-testing.md` | none | Not used | Directly relevant to agent projects, the Factory included | DR |
| 15 AI failure modes with examples and sources | `clean-code-guard/references/ai-failure-modes.md` | `factory-quality:20-29` (8 bullets) | Weakened / Duplicated | Ours lists outcomes. Upstream gives detection method and exceptions (e.g. impossible guards needing type/path proof, trivial-dependency comparison). | REP (read A first) |
| SOLID/DRY/KISS/YAGNI operational tests | `clean-code-guard/references/{solid,dry-kiss-yagni,naming-and-functions}.md` | "apply as judgment" (`factory-quality:18`) | Weakened | No diagnostics for SRP co-change, LSP substitutability, wrong-abstraction recovery | DR |
| Numeric ceilings (≤20 lines, 4 args, complexity 10) | `clean-code-guard`, `dry-kiss-yagni.md:53-72` | judgment, no limits | Overridden | OD-18/AC-058; usable as smell signals only | EXCL (as gates) |
| "Ask before fixing a bug found while refactoring"; session-wide self-check | `clean-code-guard/SKILL.md:131,144` | `factory-review` out-of-task policy; change scope | Overridden / Restricted | Factory policy is deliberate | EXCL / INT (recheck later edits in-task) |
| **docs-guard claim extraction and definition-level verification** | `docs-guard/references/verification.md:12-51` | `docs.md:5` (one line) | Weakened | Overlooked on 14 Dec. Highest-value standalone method: inventory claims, verify parameters, defaults, CLI help, routes and versions at definition. | REP |
| Executable samples, safe sample data, docstring and tag integrity, navigation | `docs-guard/references/{code-samples,docstrings}.md` | `docs.md:7-9` | Weakened / Not used | — | DR |
| **wp-guard / woo-guard** (escaping matrix, i18n extraction, query/cache, HPOS, checkout parity, money rounding, gateways) | `wp-guard/**`, `woo-guard/**` | none (generic `security.md`) | Not used | Overlooked. No generic sentence reconstructs this; relevant whenever a project is WordPress or WooCommerce. | DR on demand (OD-03 question) |
| Report formats with caps or capped praise | review checklists | `factory-review` result | Overridden | — | EXCL |
| Evidence/honesty floor, trust boundaries, never weaken a test, BR-142 visual | (partly overlapping) | `factory-quality:31,35`, `security.md`, `visual.md` | Factory-specific | — | keep ours |


### 3.4 design-hillclimb (`b339976`)

| Capability | Upstream source | Factory implementation (`d3c6e57`) | Status | Difference and implication | Rec. |
|---|---|---|---|---|---|
| Climb rules: double baseline, noise, strict majority, no per-judge drop beyond noise, revert losers, never patch forward, survivors | `SKILL.md:39-56` | quoted verbatim in `factory-hillclimb/references/judged-quality.md:10-27`, under `factory-hillclimb/SKILL.md` precedence | Reused directly (text) | Subordinated to a general value gate. Missing evidence becomes a revert (H:10,39,72) where upstream leaves it pending. | INT (pending ≠ loss) |
| Mode selection: full climb / council review / resume decision | `SKILL.md:10-16` | partial routing; no review-only council | Restricted | An independent design assessment without edits is unavailable | DR (optional read-only review) |
| Scoring brief and pairwise compare brief | `assets/brief-template.md`, `compare-template.md` | absent | Not used | Ratings without anchors, localized defects or per-criterion A/B are hard to compare across rounds | DR |
| Neutral manifest, hidden recency, private A/B mapping | `SKILL.md:31`, `council.mjs:226-271` | partial | Weakened | Position and novelty bias are uncontrolled | DR |
| Council runtime: lane discovery, private evidence copies, SHA-256 evidence and roster lock, score validation, reply recovery, targeted retry, unblind and tally | `scripts/council.mjs` (600 lines, 28 tests pass) | absent | Not used | Without it, judged climbs rely on prose. Note: it searches `DELEGATE_SKILLS_DIR` and `~/.agents`/`.claude`/`.codex` skills, not the Factory vendor directory, and needs `delegate-setup` lanes the Factory never configures (V). | DR, optional, with verified prerequisites; or `--manual` |
| Behavior pass (focus, IME, hover, zoom/RTL, virtual keyboard, slow/error states) | `references/behavior-pass.md` | `visual.md` (still images) | Weakened | Still screenshots miss interaction defects | DR when applicable |
| Verdict-first reporting with images | `references/reporting.md` | `visual.md:10`, run log | Partially reused | — | DR |
| Manual-judge fallback; no self-score or vacant seat | `council-operations.md:33-42` | Factory forbids self-review but allows same-model fresh context | Partially reused | — | INT |
| ≥9 success stop; four-round default; pause after two lost rounds | `SKILL.md:52-54` | value gate, plateau, budget; Night Mode autonomy | Overridden | OD-18/OD-27, BR-038/OD-10/11 | EXCL (unless a task asks) |
| Behavioral evals (6 cases, 32 graders) | `evals/**` | `tests/hillclimb-scenarios.md` (own) | Not used | Upstream cases test what the agent does | INT as development probes |
| Conformity vs preference | n/a | BR-142 `visual.md` (conformity to an approved reference) | Factory-specific | A council judges preference. It must never certify conformity, and conformity must never be replaced by a vote. | keep both, distinct |

## 4. Interference: where our setup works against upstream intent

> **[Gap — withheld]** Items 1–2 of §4 are withheld; the numbering is intentionally not renumbered. See [EXCERPTS.md](../EXCERPTS.md).

3. **Claude relay children cannot load skills** (V: `--disable-slash-commands`, no Agent tool, no MCP; read-only mode has no shell). So `factory-review`'s "Use `factory-quality`" fails for a `claude-delegate` reviewer unless the brief names the file path. The same applies to any by-path upstream reference given to such a reviewer.
4. **The 14 Dec research overstated the relays**: upstream has **no fallback** (`lane.mjs:74-95` fails loudly). Fallback is entirely the Factory's.
5. **review-skills' blind-then-chain design and silent-confirm validator** conflict with BR-073/BR-084 if adopted whole. Reuse prompts and the helper, not the orchestrator.

> **[Gap — withheld]** Items 6–7 of §4 are withheld; the numbering is intentionally not renumbered. See [EXCERPTS.md](../EXCERPTS.md).

8. **Factory text that is not interference but does neutralise value**: our summaries (`testing.md`, `docs.md`, `factory-quality`, `factory-review:34`) satisfy the rule's letter, so the agent never reaches for the method. This is the "extract a little, rewrite the rest" pattern the assessment was asked to find.

## 5. Capability-based model routing (extension requested on 16 Dec)


**Requirements it serves (V):**
- BR-024 already reads "اختيار الموديل … حسب مسؤوليته **وقدراته** والتصنيف" (choose the model by responsibility *and capabilities* and classification).
- BR-025: no standing roles or quotas.
- BR-027: escalation. BR-028: fallback. BR-029: add models without rebuilding the cycle. BR-030: efficiency without lowering quality.
- FR-121: report measured models and cost only, never invent them.
- OD-07, OD-08, OD-11.

The requirements impose no model-name table (`02-decisions.md:72`). This is therefore a gap in meeting approved requirements, not a new objective.

**What delegate-skills provides (V):**

| Need | Upstream status |
|---|---|
| (a) capability profiles | Partly. `implementers.mjs` records mechanical capabilities (dials, read-only, sandbox, probes). No strengths, weaknesses or tools such as image input. A lane cannot carry a responsibility: any field other than `implementer` and supported dials fails validation (`config.mjs:186-205`). The setup "Basis" is shown but not stored. |
| (b) task → model choice | Not provided. "Discovery reports capability, never task fit." |
| (d) overlap, no permanent roles | Conflicts in shape: one lane binds one implementer, with no remap. |
| (e) new models | Partly: edit a `model` dial; a new implementer needs an upstream relay. |
| (f) autonomous selection and fallback | Not provided: no fallback or retry anywhere. |


**Recommended approach (lightweight, native, no engine; for approval, not implemented):**
1. **Keep the lead choosing by judgment.** Change only what it reads, and keep `routing.md`'s table as the default when nothing else exists.
2. **Optional owner profile.** One Markdown file read by both hosts, e.g. `~/.agentic-dev-factory/models.md`, with optional per-checkout override `.factory/models.md`. One section per model:
   - How (invocation path)
   - Good at / Weak at (free text; overlap expected)
   - Tools (image input, shell, read-only, web, subagents: yes / no / unknown)
   - Cost (the owner's words, e.g. "subscription, use freely" / "metered, keep for strong work")
   - Basis (experience, measured run, vendor docs or opinion) and Reviewed date
   - An optional Default

   No scores, weights or quotas, and no parser or validator: the model reads it. Alternative (ii-a): put the same text in the owner's existing instruction files (no new surface, but per host).
3. **Reuse upstream read-only:**
   - `delegate-setup/scripts/config.mjs load`: an owner's existing lanes count as a preference within availability, never an exclusive role (BR-025).
   - `discover.mjs` without `--usage`, at intake and again after a provider failure. The snapshot goes in the session record and informs availability; it decides nothing.
   - The "Basis" and "capability, never task fit" rules.
   - Not reused: lane writes, `--lane` dispatch, per-orchestrator fleets, usage scan.
4. **Six-step selection written into `routing.md`:**
   1. State the job's nature, complexity, risk and required tools.
   2. Take candidates from owner rules, profile and fleet, within run provider limits.
   3. Pick one whose strengths and tools cover the job. Among equals, follow the owner's cost note. Never pick a weaker model for complex or sensitive work. For review, prefer the other provider.
   4. If nothing covers the job, use the built-in table, without asking the owner.
   5. On failure, take the next covering entry, then the other provider, then the table, then the existing save, continue and retry.
   6. Record per worker the entry, the basis and the availability evidence.
5. **Honest signals only:**
   - Before dispatch: binary, version, auth (with the Keychain false-negative caveat) and model list.
   - After dispatch: relay status and `stderrTail`; Claude relay `usage` and `totalCostUsd`.
   - Never observable: remaining quota, plan limits, prices.
   - Cost is owner-declared, never estimated.
6. **New models need only a profile entry.** The workflow is untouched (BR-029). A new *provider* still needs a relay (upstream has 21).

Excluded by your constraints: routing engine or scoring code, fixed assignments, quotas, ZadLoop dependency, timeouts or turn caps, per-dispatch owner questions.

## 6. Recommended reuse strategy (for your review, nothing implemented)

**Mechanism.** Use what the Factory already has and has approved. Both of these exist on `origin/main`:
- **Pinned vendor clone read by path:** the delegate-skills precedent. Use it for large, whole-file expertise: guard references, review prompts and the agent-config helper, delegate references, design-hillclimb assets and `council.mjs`.
- **Hash-checked quoted excerpts:** the `factory-hillclimb` precedent. Use it for short sections where precedence lines must sit next to the text.

In both cases:
- the Factory keeps orchestration, approvals, evidence rules, review independence and delivery;
- upstream text is read from the pinned commit, never from global copies;
- each pointer carries the Factory precedence line;
- briefs for relay-dispatched Claude reviewers pass file paths or text, because the child cannot load skills.


| # | Item | Type | Gated on |
|---|---|---|---|
| 2 | Capability-based routing (§5) | INT | Q1–Q4 below |
| 3 | Testing and docs: read test-guard (+ `llm-app-testing`) and docs-guard `verification.md` by path; shrink `testing.md`/`docs.md` to Factory-only rules | REP / DR | pin approval, OD-03 |
| 4 | Review technique: `review-main.md:16-24,44-51` sweeps and debate reasoning; `agent-config` isolation helper on a reviewer copy; `threads.sh` read-only PR-comment harvest in `deliver.md` | DR / INT | pin approval; publication stays out |
| 5 | clean-code-guard `ai-failure-modes.md` and SOLID references by path behind `factory-quality` | REP | pin approval, OD-18 precedence line |
| 6 | design-hillclimb assets, behavior pass and optional council (or `--manual`) for requested UI climbs and reviews; fix pending-vs-loss in `factory-hillclimb` | DR / INT | lanes prerequisite; BR-135 live proof |
| 7 | wp-guard / woo-guard on demand for WordPress/Woo projects | DR | OD-03 clarification |
| 8 | Run upstream contract tests when a pin moves | INT | none |


## 7. Owner decisions needed

1. **Pins:** approve adding review-skills, guard-skills and design-hillclimb as pinned vendor sources (OD-36 names only Cloudflare), or prefer quoted excerpts?
2. **OD-03 / BR-059:** does "general quality, no stack-specific skills" forbid *writing and mandating* stack skills only, allowing on-demand upstream references (pytest/PHPUnit/Jest, wp-guard, woo-guard)? This repeats the 14 Dec open question.
4. **Codex worker isolation:** how to stop Codex workers implicitly loading `factory-run` (disable implicit invocation, change the marker, or `--ignore-user-config` after a test).
5. **Reviewer isolation:** adopt the review-skills agent-config strip on a separate reviewer copy, and `--ignore-user-config` for Codex reviewers? `--no-project-doc` only for untrusted PRs?
6. **Relay watchdog:** is a relay `--timeout` an imposed stop (BR-055/BR-139) or process recovery (BR-100)?
7. **PR feedback:** may delivery *read* PR review threads before ready and merge (recommended)? Posting, replying or resolving stays out unless you authorize it.
8. **Routing Q1–Q4:** existing lanes as owner rules (as a preference); new `models.md` vs instruction files (`USAGE.md` currently says "no configuration file"); honour a lane's timeout or not; usage scan allowed or not.
9. **Hillclimb:** should a requested UI council keep upstream's pre-capture agreement and two-loss pause inside an authorised run, or follow OD-10/11 autonomy?

## 8. Limits of this assessment

> **[Gap — withheld from this archive]** The body of §8 ("Limits of this assessment") is withheld. See [EXCERPTS.md](../EXCERPTS.md) for the withheld line ranges and reasons. No content is reconstructed here; read nothing into the missing text.
