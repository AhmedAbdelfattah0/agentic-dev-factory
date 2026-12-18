# BRD Compliance Audit — ASTF-244 (Claude, independent)

| | |
|---|---|
| Audited commit | `d3c6e5706ed175186930d14a719118df7fc5d2a8` (origin/main, "Merge pull request #3"; extracted with `git archive`, no checkout) |
| Authoritative set | `docs/requirements/01–04` at the audited commit, "Baseline v0.3 approved … 14 December 2026": **142 BRs** (BR-001–BR-142, counted) and **47 owner decisions** (OD-01–OD-47, counted) |
| Independence disclosure | Most of the Factory and most runtime evidence were produced by Claude sessions, so this auditor shares a provider with most of the implementation. |
| Date | 16 Dec 2026 |

## 1. Method and evidence grades

- **Instruction fidelity:** each BR, with its FR/NFR/GOV/DEV verification line, Appendix A ACs and linked ODs, was compared with the skills, references, hooks and scripts at the audited commit.
  - `docs/ACCEPTANCE.md`.
- **Version attribution:**
  - All runtime evidence was produced on beta.4 (`bd8f3e9`) or earlier.
  - The audited commit is beta.4 plus three merged changes: ASTF-222 (delivery, concurrency, closure and owner-question rules stated at the point of action), ASTF-221 (`factory-hillclimb`) and docs.
  - `routing.md`, `host-claude.md`, `host-codex.md`, `continuity.md`, `health.md`, `night.md` and the RCA and Review-Debate paragraphs of `factory-review` are **identical** in beta.4 and at the audited commit (`git diff v0.1.0-beta.4 d3c6e57`). Beta.4 runtime evidence on them applies to the audited text directly.
- **Evidence grade** (Grade column in the matrix):
  - **X:** corroborated by transcript, git or PR.
  - **R:** real-run session record. This is the lead's own record, not independently verified.
  - **T:** toy project (accepted as behavioural evidence by OD-46).
  - **A:** `ACCEPTANCE.md` self-report.
  - **—:** none.

### Status classes (from ASTF-244)

| Code | Meaning |
|---|---|
| **E** | Correctly implemented and evidenced |
| **U** | Correctly specified; runtime unverified (no evidence is not a failure) |
| **I** | Incomplete, incorrect or conflicting instruction |
| **M** | Missing |
| **V** | Confirmed runtime violation |
| **N** | Not applicable, with justification |

## 2. Reconciled counts (142 BRs)

| Status | Count | BRs |
|---|---|---|
| E | 110 | all others |
| U | 17 | 012, 020, 026, 027, 031, 033, 040, 041, 058, 060, 068, 102, 118, 122, 135, 138, 141 |
| I | 1 | 117 |
| M | 0 | — |
| V | 14 | 003, 005, 009, 023, 025, 035, 036, 047, 078, 081, 082, 104, 108, 113 |
| N | 0 | — |
| **Total** | **142** | |

The primary status is the worst applicable one. Rows marked E with grade X and a "repo artifact" note are design or development properties evidenced by the repository itself. **Secondary instruction defects** (I alongside V) affect 003/104, 025/005, 036, 081 and 082.

The 14 V fall into three groups:
- **Four overlap references** under BRD Appendix C: 005→025, 009→036/078/081, 023→036 and 035→036.
- **Seven against text still deficient or unchanged at the audited commit:** 003 (its permission half; the engineering-questions half was corrected), 025, 036, 078, 081, 082 and 104.

The 47 ODs are covered in §6, with 0 orphaned.

## 3. Priority requirements: BR-024, BR-025, BR-027, BR-028, BR-030

### 3.2 Assessment

**BR-024 Subagent-level model routing** (OD-07). Status **E**, grade **X**.
- Instruction: `routing.md` chooses per worker by responsibility and classification, with Light, Standard and Strong roles for both providers, and records job, provider and model. `host-claude.md` requires an explicit `model`.

**BR-025 Active multi-provider execution** (OD-08; overlap BR-005). Status **V** with secondary **I**, grade **X**.
- The requirement: Claude and Codex both participate in planning, coding, tests, review and repair, with **no permanent roles**. FR-025's verification is real work proving each provider coded and reviewed, "not merely fallback or a permanent reviewer".
- Instruction defects that produce the pattern. None states a quota or a role, but together they restrict both providers:
  1. `routing.md`: "The owner's model rules override this table." Unlike `factory-review` ("a personal or project table of model names says which model to use **within a provider**, not that the review must stay with the implementer's provider"), this sentence has no within-provider limit. An owner table that lists only Claude models for building therefore reads as "build with Claude".
  2. `routing.md` says "prefer a reviewer from the provider that did not implement" and "Keep small jobs with yourself". With no prompt to consider the other provider for build, test or repair, the default becomes: the lead's provider implements and the other provider is the reviewer.
  4. `host-claude.md` lists Claude workers first. Codex is described mainly under "Independent reviewer: 1. Codex". The implementing mode ("Without `--read-only` Codex implements") is present but never offered as a routing option. The `ARCHITECTURE.md` diagram likewise names the other provider only at review. `README.md` itself is neutral: "Codex CLI | lead (less proven), worker and reviewer".
- Minimal correction (wording only: no ratios, no mandatory assignment, no new mechanism, no change to the Delegate skill): see F-01.

**BR-027 Automatic model escalation** (OD-08). Status **U**, grade **T/A**.
- Instruction: `routing.md`, "Escalate", matches FR-027: move up with the task, what was tried and the evidence.
- Note: Codex escalation is by effort only ("configured model, high effort"), which BR-029 permits.

**BR-028 Automatic model fallback** (OD-08, OD-40, OD-43, OD-44). Status **E** at worker and reviewer level, with lead-level limits accepted; grade **X/R**.
- Instruction:
  - `routing.md`, "Fallback", matches FR-028: an alternative with the same context and an independent reviewer; otherwise save the work, continue and resume.
  - The host "Independent reviewer" ladders add same-provider recording.
  - `handover.sh` provides Claude→Codex lead hand-over.
- Limits, accepted or deferred by decision:
  - The automatic Claude→Codex lead hand-over has been shown only with a simulated trigger.
  - There is no hand-over from a Codex lead (OD-43).
  - Lead crashes are resumed manually (OD-40, OD-44).
- Residual, optional: a Codex lead has no scheduled check, so "resume when a suitable model returns during activity" depends on waiting in the foreground (`host-codex.md`, "Taking over"). This falls within OD-43's deferral.

**BR-030 Quality-preserving efficiency** (governing). Status **E**, grade **R**.
- Instruction: "Never save tokens by dropping coverage, security or quality" (`routing.md`). Night Mode forbids passing time pressure to reviewers.

## 4. Findings

### Release blockers


Minimal corrections, all wording:
1. `routing.md`: change "The owner's model rules override this table." to "The owner's model rules override this table for which model to use within a provider; they do not tie building, testing, repair or review to one provider. A limit the owner sets on providers for the run still applies (`intake.md`)."
2. `routing.md`, after "share the work by fit, with no quotas": add "No provider has a standing role: for each build, test, repair or investigation job, weigh the other provider as you would your own."
3. `host-codex.md`, "Workers": add "In a Factory run, the owner's request for the run is the explicit request that `claude-delegate` asks for; use it for implementation, tests and repair as well as review."
4. `host-claude.md`, "Codex relay": add one clause that the relay without `--read-only` is a normal option for an owned part of the build, test or repair work (`execute.md`, "Build").

Verification uses FR-025's own line: real work showing each provider used in writing code and in review, "not merely fallback or a permanent reviewer". Use the next real run's records, with no ratio or quota.

- Instruction: `factory-review` §2 has the rule, and `continuity.md` already asks the record to hold "their cause and how many repair rounds". The text omits FR-081's clause "different wording does not reset the count".

- Instruction: `plan.md` says "Complex or sensitive: write it and debate it first". It does not say, as `night.md` does, that under one consolidated approval **each** complex or sensitive task still gets its own plan and debate before code.
- Minimal correction: add the `night.md` sentence to `plan.md`, "Approval".

- Instruction: `factory-review` §2 requires the same reviewer, but `host-claude.md` and `host-codex.md` "Independent reviewer" give only fresh-reviewer dispatch. The relays support continuing a thread (`codex relay --resume-last`; `claude relay --session <id>`), and the Claude Agent can be continued with SendMessage. Neither host file says so.
- Minimal correction: in both "Independent reviewer" sections add "A re-review goes to the same reviewer (Agent: SendMessage; relay: resume its thread) with the finding and the fix; a fresh reviewer only if that one is gone, given its earlier report."

- Instruction gap at the audited commit: the search-before-asking rule covers "information or a decision". No rule says that, before asking for a **permission or approval** or declaring a blocker, the lead reads the current state and tries the authorised tools and permissions it has. FR-104 says a failed first attempt is not a sufficient blocker.

- The audited text (`parallel.md`, `deliver.md`, `SKILL.md`, `intake.md`) corrects each one correctly. No run on the corrected text exists ("not yet re-run on a real sprint").
- Action: verify on the next real run. No wording change is needed.

**F-07: No instruction for periodic progress status** (BR-117, basic; OD-16). Status I. No existing ticket.
- `SKILL.md` covers short updates and on-demand answers, and `health.md` covers wake-ups. Nothing asks for status **without** a request.
- No runtime evidence was evaluated either way.
- Treated as a blocker because BR-117 is a basic requirement with no instruction. It is small.
- Minimal correction (`SKILL.md`, "Always"): "While a run is active, give a short status when a task changes state, without stopping work."

### Optional improvements (not blockers)
- **O-2 (traceability docs):**
  - `01-business-requirements.md` reading rule 1 still says "BR-001 إلى BR-140", while 142 exist.
  - The `04-acceptance.md` matrix has 140 rows: BR-141 and BR-142 appear only in Appendix A.
  - This is a documentation inconsistency, not a behaviour defect.
- **O-3 (BR-024 record):** worker records often omit the Codex model and the escalation or fallback field that `routing.md`, "Record", asks for.

## 5. Requirement-by-requirement matrix

Refs are paths under `skills/` unless stated otherwise. "b4" marks runtime evidence on beta.4.

| BR | ODs | Implementation refs | Instruction fidelity | Runtime evidence | Grade | Status |
|---|---|---|---|---|---|---|
| 007 | 04, 23 | Skills plus 2 scripts | Correct | Repo artifact: skills plus `cli.mjs` and `handover.sh`; no engine | X | E |
| 012 | 05, 36 | factory-review/vapt/quality standalone clauses; cli.mjs symlink of security-audit | Correct | Symlink present (install.json); standalone use not observed | A | U |
| 020 | 06 | intake search-before-asking | Corrected in beta.5 | Corrected text unverified; b4 failures counted under 003/104 | — | U |
| 026 | 07, 37 | intake "Reclassify" | Correct | Reclassification "Passed (toy)" | T/A | U |
| 027 | 07, 08 | routing "Escalate" | Correct | Toy only (§3.2) | T/A | U |
| 029 | 04, 07, 08, 47 | routing "configured model"; host files | Correct | Fable added as reviewer without redesign; three platforms install-tested | A/R | E |
| 032 | 18 | quality "judgment, not numeric limits"; review "No limit"; DESIGN-DECISIONS | Correct | Repo artifact: no size, count or attempt limit in any skill (grep at baseline) | X | E |
| 033 | — | intake "implied cases" | Correct | No evidence evaluated | — | U |
| 040 | 10 | plan "add no requirement" | Correct | No evidence evaluated | — | U |
| 041 | 10 | plan; execute | Correct | No run evidence of a dependency-driven plan update | — | U |
| 056 | 18 | = 032 | Correct | Same artifact as 032 | X | E |
| 058 | 03, 17 | quality | Correct | No evidence evaluated | — | U |
| 059 | 03, 17 | one quality skill | Correct | Repo artifact: one quality skill, no per-stack skills | X | E |
| 060 | 17 | quality "Defects AI tends to write" | Correct | No evidence of AI-defect detection evaluated | — | U |
| 068 | 17, 27 | quality → factory-hillclimb | Correct | No live improvement demonstrated (ACCEPTANCE) | A | U |
| 070 | 17, 18 | quality | Correct | Same artifact as 032 | X | E |
| 084 | 18, 19 | factory-review "No limit" | Correct | factory-review "No limit on the number or length of findings"; same grep | X | E |
| 090 | 04, 23 | ARCHITECTURE | Correct | Repo artifact (ARCHITECTURE; no engine, DAG or state machine) | X | E |
| 091 | — | health.md; Stop hook | Correct | — | R/T | E |
| 102 | 15, 39 | continuity "Resume" bullets | Correct | "merge already made" (toy) | T/A | U |
| 105 | 28, 34 | DEV; priorities table | Correct | Priorities table; deferrals carry owner decisions (NEXT-RELEASE ↔ OD-43/44) | X | E |
| 106 | 26, 29, 30 | external-skills assessment; THIRD_PARTY | Correct | EXTERNAL-SKILLS-ASSESSMENT.md | R | E |
| 110 | 22, 24 | = 086–089 | Correct | — | R | E |
| 116 | 14, 25 | parallel "last user" | Correct | — | R/T | E |
| 117 | 16 | SKILL "Keep updates short" | No explicit periodic status (F-07) | — | — | I |
| 118 | 16 | SKILL "answer status questions without stopping" | Correct | No evidence evaluated | — | U |
| 122 | 16 | deliver "Plain language" | Correct | No evidence evaluated | — | U |
| 123 | 31 | requirements docs | Correct | Repo artifact: approved docs/requirements | X | E |
| 124 | 23, 30, 31 | research/, DESIGN-DECISIONS | Correct | — | R | E |
| 125 | 28, 31, 34 | priorities table | Correct | Repo artifact: priorities table, OD-34 | X | E |
| 126 | 31 | ARCHITECTURE after requirements | Correct | DESIGN-DECISIONS follows requirements | X | E |
| 128 | 31 | incremental beta releases | Correct | Tags beta.1–beta.4 | X | E |
| 129 | 31, 46 | ACCEPTANCE.md vs ACs | Correct | — | A | E |
| 130 | 31, 46 | ACCEPTANCE | Correct | Most scenarios real or toy; BR-135 pending | A | E |
| 132 | 31 | tests; regression scenarios | Correct | ACCEPTANCE: re-run of a failed hillclimb case after the fix; tests not read | A/R | E |
| 136 | 01, 31 | separate repo | Correct | Repo artifact: separate repository | X | E |
| 138 | 31 | — | — | Final acceptance not reached; blocked by F-01–F-07 | — | U |
| 141 | 41 | night.md | Correct | Toy only; real long run not tried | T/A | U |

## 6. Owner decisions (47)

| OD | Linked BRs | Result |
|---|---|---|
| 39, 40, 44 | 098–104, 139; 100, 028; 100 | Honoured: manual lead resume documented in SKILL.md "This version" and NEXT-RELEASE. |
| 41, 42 | 141; 142 | Implemented. OD-41 has toy evidence only. |
| 43 | 028 | Honoured (deferred, documented). |

All 47 ODs map to at least one BR row. None conflicts with the audited instructions.


**Wording:** correct, except for one gap.
- Already present:
  - `SKILL.md`: "waiting for owner" only for what only the owner can give; park only the dependent work.
  - `deliver.md`: authorisation is the narrower of policy and owner words; never deploy around protections; recover within what is authorised or park.
  - `intake.md`: Full Ship authorises the merge and ticket update, while a deployment still follows the release policy. So Full Ship correctly does not override deployment approvals.
- Gap (F-05): no rule requires reading the actual state and trying the authorised tools before declaring a permission or approval owner-only.


## 8. Limits of this audit

- Toy and `ACCEPTANCE.md` claims were not re-run.
- This report has had no independent review.
