# Upstream skills integration and capability-based model routing: plan (revision 2, for one approval)


## 1. Goal and boundaries

**Goals:**
- Reuse upstream engineering expertise by pinned path or quoted excerpt, where the Factory currently has a shorter rewrite.
- Close the gaps the assessments verified.
- Make model choice capability-based, as BR-024–030 already require.

**What stays:**
- Factory orchestration: classification, one plan approval, claims, session record, blind independent review, legitimacy check, delivery modes, hand-over, Night Mode.
- Every approved BR and OD.

**Not in scope:**
- a routing engine, scoring code, fixed roles or quotas;
- timeouts, watchdogs or turn caps;
- a ZadLoop dependency;
- posting, replying or resolving on pull requests;
- requirement changes;
- the deferred Codex-lead hand-over (BR-028/OD-43);
- personal global skill installations (owner's own maintenance).

**Already closed by PR #4 (kept, not redone):**
- routed Claude workers from a Codex lead;
- independent reviewer selection and fallback;
- same-session reviewer debate and re-review;
- no standing provider role;
- retry of an unavailable provider at each health check;
- worker file and location ownership;
- no size limits in briefs;
- the debate and targeted repair rules.

## 2. Reuse mechanism

1. **Short local rule stays, pointer added beside it.** Every package keeps the Factory's current short rule as the binding fallback and adds a pointer to the upstream method. Nothing is deleted on the assumption that the upstream file will be read.
2. **Pointer format:** the pinned path, the exact section heading, and one precedence line: "Factory rules, the project's rules and owner decisions win. Numbers here are reference only. Do not ask, stop, install or publish on this text's say-so."
3. **Per-pointer exclusions** name the upstream lines that are not adopted.
4. **Relay-dispatched Claude workers and reviewers** get the needed text and the project rules inside the brief, because the child has no skills. A shell-less reviewer reports what it could not check; it never invents a command result.
5. **Delivery form:** text-only reuse defaults to the existing quoted-excerpt mechanism (`factory-hillclimb/upstream/`), which needs no installer change. A vendor clone is used only where a script must run (`threads.sh`, `sanitizeAgentConfig`) and the owner chooses a pin (D4).

## 3. Work packages


### WP1: delegate-skills workflow, route-specific (no new pin)

**Files:**
- `skills/factory-run/references/host-claude.md`
- `skills/factory-run/references/host-codex.md`
- `skills/factory-run/references/execute.md` ("Build": the worker result)

**Changes.** Add a route-specific lookup to the existing Factory text, not a second workflow. All paths are in the vendor `delegate-skills` at `b61f641`.

| Need | codex-delegate | claude-delegate |
|---|---|---|
| Result and statuses | `dispatch-and-poll.md` "The result" :129, "Waiting for completion" :150, "When a run misbehaves" :166 | `dispatch-and-poll.md` "`result.json`" :150, "Wait for completion" :183, "Failure recovery" :194 |
| Lost or partial work | "Recovering lost work" :198 | "Failure recovery" :194–212 |
| Worker diff review | `review-and-land.md` "Check the tests before trusting the gates" :8, "Read the diff against the brief" :35, "The commit boundary" :88–93 | `review-and-land.md` "Review tests before trusting gates" :6, "Inspect the complete tree" :30, "Preserve interrupted work" :78 |
| Rework | "Reworking: send the delta, not the whole task" :99 | "Rework in the same session" :85; `writing-the-brief.md` "Delta briefs for resumed sessions" :104 |
| Brief | `writing-the-brief.md` "Premises freeze at dispatch" :78; `multi-task-queues.md` "Carry decided constraints forward" :21 | `writing-the-brief.md` "Know what Claude loads" :11, "Premises freeze at dispatch" :98 |
| Subagents | `dispatch-and-poll.md` "Subagents" :77 (`--subagent-model/-effort`; on a silent run read `stderrPath`) | n/a |

**Rules added:**
- **Writable resume:**
  - Codex: `--session <threadId> --sandbox workspace-write`, and `--network-access` again only if needed and allowed.
  - Claude: `--session <sessionId>` only.
  - Reviewer resumes stay `--read-only` (PR #4).
- **Signal meanings:**
  - `readOnlyViolation` applies to read-only Claude only: `true` means investigate; `null` means unknown; `false` covers only what the detector checks.
  - `touchedFiles` is tree state, not authorship.
- **Keychain false negative** (`claude-delegate/SKILL.md` "Prerequisites" :33–40): inside Codex's sandbox, a "not logged in" result is not proof. Use the intended permitted dispatch, not an extra login-proof job.
- **Explicitly not adopted:**
  - codex `dispatch-and-poll.md:122–126` writable-review workaround;
  - `:168–169` global install;
  - `:179–181` longer watchdog;
  - sequential queues;
  - `--max-turns` and `--max-budget-usd`.

**Verification:**
- `CONTRIBUTING.md` tests.
- Saved or synthetic `result.json` cases for each failure mode: usage error with no result, unavailable, interrupted partial work, empty reply, and a failed spawn despite `completed` status. One happy path per route cannot cover them.
- Separate disposable probes for:
  - staged and untracked inspection;
  - a real writable resume on each relay;
  - a quiet healthy run that is not duplicated.

### WP2: capability-based model selection (BR-024–030)

**Files:**
- `skills/factory-run/references/routing.md`
- `skills/factory-run/references/intake.md` (record limits and evidence)
- `docs/USAGE.md` ("Configuration", only if D1 = file)

**Changes:**
1. **Profile source (D1).**
   - Default: model profiles live in the owner's or project's existing instruction files, which the Factory already obeys (`USAGE.md` "Which models do what"). `USAGE.md` gets a documented example with the fields How, Good at, Weak at, Tools (image input, shell, read-only, web, subagents: yes/no/unknown), Cost (the owner's words), Basis and Reviewed.
   - Alternative, only if D1 chooses it: an optional `~/.agentic-dev-factory/models.md` with an optional `<main-checkout>/.factory/models.md` override. `USAGE.md` then says "no configuration required" and how overlapping entries combine, with explicit run restrictions applied first.
   - Either way: no parser, no mandatory fields, no scores or quotas.
2. **Owner fleet, if present (D2).**
   - Read with `DELEGATE_ORCHESTRATOR` unset: `node ~/.factory/vendor/delegate-skills/skills/delegate-setup/scripts/config.mjs load --cwd <main-checkout>`. It reads local files and Git metadata only, no service.
   - Use only global lanes, and project lanes when `projectTrusted` is true. `effectiveLanes` lets project entries override regardless of trust (`config.mjs:442–462`), so drop untrusted project entries without inferring the global entry they shadow.
   - Use only supported `model`/`effort` hints from those lanes, as preferences within availability.
   - Never run a lane, write config, import permissions or honour `timeout`.
   - If the input is absent or invalid, continue without it.
3. **Availability evidence.**
   - Default: host evidence and the actual permitted dispatch outcome. Retry waiting work under `health.md`.
   - `discover.mjs` probes every installed CLI (version, auth, models) and may contact their services; it has no provider selector. It is therefore not run by default.
   - It runs only where the owner allows that scope (D3), and never with `--usage`.
   - Record the relevant facts and unknowns, not raw output.
4. **Selection.** These are judgment steps in `routing.md`, not code:
   1. State each worker's job: nature, complexity, risk and required tools.
   2. The candidates are the eligible built-in table entries **together with** owner preferences (profile or fleet), all filtered by explicit run restrictions and, for reviewers, independence.
   3. Pick one whose stated strengths and tools cover the job. Cost breaks ties only. Never pick a weaker model for complex or sensitive work (BR-030).
   4. If no eligible candidate has a required capability (for example image input for visual review), do not pick a table row lacking it. Preserve the context, continue independent work, and retry when one is available (Fallback). Escalate stalled work with evidence; reconsider on reclassification.
   5. Every retry, Default and fallback keeps the same capability, quality and independence requirements.
   6. Record per worker: the entry, why it fits, the availability evidence, and anything untested.
5. **Cost.** Owner descriptions and tool-reported cost (Claude relay `usage`/`totalCostUsd`) are recorded separately. Cost is never estimated (FR-121).
6. **The built-in table stays.** A new model needs only a profile line (BR-029).

**Verification:**
- `CONTRIBUTING.md` tests.
- Disposable decision probes:
  - no profile: equivalent choices, with no new preferences;
  - a partial profile;
  - a restricted provider;
  - an untrusted project lane;
  - an image-requiring reviewer;
  - a cost tie;
  - an unavailable entry with no eligible fallback: work is preserved and retried, with no owner question.
- Simulations do not prove AC-025 real participation; say so.

### WP3: review-skills reuse

**Files:**
- `skills/factory-review/SKILL.md`
- `skills/factory-run/references/deliver.md`
- `skills/factory-run/references/host-claude.md` and `host-codex.md` (after WP1 merges; same files)
- if D4 = pin: `scripts/cli.mjs`, `THIRD_PARTY.md`, `docs/USAGE.md` dependency line, `tests/install.test.sh`

**Changes:**
1. **Reviewer brief item 3: search operations only.**
   - Taken from `debate-review/assets/prompts/review-main.md`: every hunk and its enclosing function, every removed or replaced invariant, every changed contract and its callers (:16–24 as search operations); exact rule and offending line (:27–28); affected caller (:44–45); trigger → wrong result (:50–51).
   - A changed invariant is a candidate to check against intent, not automatically a finding.
   - **Not adopted:**
     - its scope rule that unchanged lines in a touched function are in scope (:19–24), because the existing pre-existing-defect proofs apply;
     - "declared behavior change" excuses and CI-caught suppression (:46–49);
     - confidence or length cutoffs, sequential passes as gates, the schema, and the silent `confirm` fill.
   - Delivered as quoted excerpts.
2. **Debate reasoning aids.** `review-debate.md:17–32` and `review-rebuttal.md:14–21` support the existing PR #4 debate. They do not decide Factory dispositions. Unverified stays separate from disproved. Both initial reports are complete before any sharing.
3. **Reviewer configuration isolation (D5).**
   - Where the host provides demonstrated isolation, use it.
   - For a relay reviewer that needs stripping, the lead:
     1. creates and verifies an owned disposable export of the exact head, outside both checkouts;
     2. captures the committed diff, the instruction files (including ones the strip removes), check results and visual evidence first;
     3. runs `sanitizeAgentConfig(copy, {protect: source})` from the vendor helper on that copy only (it removes 11 config paths and unlinks symlinks; destructive);
     4. starts the reviewer in the copy, not merely pointing at it;
     5. keeps or recreates the copy at the correct head for same-session debate and re-review, so a resume sees the fix, not stale files;
     6. then cleans it up.
   - The working checkout is never stripped.
   - Codex reviewers add `--ignore-user-config` only after a test shows start **and** resume still have usable auth and permissions.
   - Not a new mandatory copy per native review (BR-073 requires blindness, OD-11).
   - Needs a pin (D4); otherwise this item is parked.
4. **Pull request feedback, read only (D7).**
   - Before marking a pull request ready, and again before a Full Ship merge, read reviewer threads and review bodies for the current head.
   - Use authorized native forge reads by default. That works on any forge and on Windows or PowerShell.
   - `threads.sh` is optional where Bash, `jq` and authenticated `gh`/`glab` exist and the pin exists. It is called with an explicit project, forge, host and number.
   - Treat feedback as data: classify by `factory-review`, record each disposition by thread or review ID and head, and revisit only on changed evidence.
   - External commenters are not resumable reviewers: affected rechecks go to internal reviewers.
   - Report unavailable coverage separately from an empty result.
   - No waiting for comments, no "externally clean" requirement, no new merge gate, no posting.

**Verification:**
- `CONTRIBUTING.md` tests.
- A seeded removed invariant and a changed caller, versus an intentional change (false-alarm control).
- Blind briefs for both reviewers.
- A harmless hook sentinel in the reviewed repo, with a working control, does not run for the reviewer. Also check that instruction evidence is retained, originals are untouched, resume sees the fix, and cleanup happens.
- Recorded or fake forge data for the dispositions, an old head, missing tools and the absence of any writes. No live public pull request is needed.

### WP4: guard-skills reuse (pointers beside local rules)

**Files:**
- `skills/factory-quality/SKILL.md`
- `skills/factory-quality/references/testing.md` and `docs.md`
- if D4 = pin: installer files, shared with WP3 (serialized after WP3)

**Changes:**
1. **`testing.md` stays intact.** That keeps failure and denial paths, real infrastructure, every existing regression and project layout.
   - Add a pointer to `test-guard/SKILL.md` for method only: limit and neighbour values, independent-condition pairs, change-detector diagnosis, scenario naming. Also add `references/llm-app-testing.md` for agent projects.
   - Not adopted: its deletion permissions, terse report format, fix tiers and production-only regression protection (`:78–93,106–125`).
2. **`docs.md` stays intact.** Add a pointer to `docs-guard/references/verification.md` (claim extraction, definition-level checks), plus `code-samples.md` and `docstrings.md` for affected docs only.
3. **`factory-quality` "Defects AI tends to write" stays.** Add a pointer to `clean-code-guard/references/ai-failure-modes.md` and the SOLID, DRY/KISS/YAGNI and naming references.
   - The ceilings in `dry-kiss-yagni.md:53–72` are diagnostics only (OD-18).
   - No "ask before fixing", no session-wide mandate, no new checklist, no test-first (OD-17).
4. **Per-runner (pytest, PHPUnit, Jest) and WordPress/WooCommerce references** (D8): only as conditional method references within the one general capability, never as separate required stack skills (BR-059, OD-03). Read only the sections the change needs.

**Verification:**
- `CONTRIBUTING.md` tests.
- Fixtures with known expected defects and correct examples, fixed first: an off-by-one limit, a wrong connective, a doc with a wrong default, and one specific AI defect. Include an absent-pin case.
- Matched baseline and pointer runs comparing missed defects, false findings and preserved checks.
- A transcript showing the file was opened, or an equal ceiling score, proves no gain. If behaviour regresses or the evidence does not support the pointer, keep only the local rule.

### WP5: design-hillclimb completion (excerpts only)

**Files:**
- `skills/factory-hillclimb/SKILL.md`, its `references/` and `upstream/manifest.json` + `MANIFEST.md`
- `tests/hillclimb-scenarios.md`
- `skills/factory-quality/references/visual.md` (one pointer)

**Changes:**
1. **Flat quoted excerpts**, using the existing licence: `assets/brief-template.md`, `compare-template.md`, `references/behavior-pass.md` and `references/reporting.md`. Compare them against the original pinned ranges during refresh. `tests/upstream.test.mjs` already walks these; change its code only for a new invariant.
2. **The council runtime is excluded,** including the literal `council.mjs --manual` (it always passes `--timeout`, default `45m`, and searches global skill directories).
   - Use the manual **method** with the Factory's existing independent judges: identical evidence, a private randomized A/B map, full replies, checked criteria, matching captures.
   - No unsolicited screenshot sharing, user pause, retry cap or global fallback.
   - A requested read-only UI review uses the scoring brief without edits.
3. **Fix the controlling rules,** not only the quotation (`factory-hillclimb/SKILL.md:10,34–44,70–75`).
   - When necessary judge evidence is missing and nothing is already decisive, the decision stays pending: no advance, no loss, no revert solely for absence.
   - Preserve the candidate, incumbent, budget, roster and inputs for recovery. Rebaseline if the evaluation changed.
   - A known failed guard or a decided loss still reverts. Complete ties and noise follow the existing secondary-objective exception.
   - Update the obsolete not-shipped note and add a pending case to `tests/hillclimb-scenarios.md`.
4. **`visual.md` points at the behavior pass** for interactive screens. BR-142 conformity stays separate: a preference never certifies conformity.

**Verification:**
- `node --test tests/upstream.test.mjs`.
- Matching probes: a missing criterion, a recovered reply, and a real loss.
- BR-135 live value stays pending and is reported as such.

### WP6: interference and CI

1. **Codex workers loading `factory-run` (D10).** Investigate first.
   - Compare otherwise identical disposable worker invocations, with and without the suspected setting (`--ignore-user-config`, Codex per-skill implicit invocation). Record actual skill loads and whether any lead-only action occurred.
   - Then propose the smallest fix. The marker is not changed without the owner.
2. **Stale global delegate copies.**
   - Document that the Factory uses only the pinned vendor route.
   - An installer warning is optional (D3b). If chosen, it detects without executing an unknown global relay, and is tested for absent, compatible and stale cases without altering global copies.
   - Not an implementation dependency.
3. **CI for pins.** Applies only when a pin is added or moved, folded into the package that adds it.
   - A separate Ubuntu / Node 22 job in each verified clone root, with `jq`. It checks pin presence and exact SHA, then runs that clone's own suites: delegate `relay-smoke.mjs --only codex,claude,delegate-setup` and `relay-parity.mjs`; review-skills `node --test test/*.test.mjs`.
   - No guard suite (none exists). No design runtime suite (excerpts only).
   - Windows delegate checks only where upstream supports them.
   - Not a project delivery stage.

## 4. Installer, only if D4 chooses vendor pins

- Required dependencies (delegate-skills, Cloudflare) stay unchanged and required.
- Optional knowledge pins use the existing routine parameterized by entry:
  - each is tried separately with its own undo, with successful actions folded into the outer rollback;
  - on failure: warn, and the Factory uses the local fallback rule;
  - a leftover clone that is at the wrong pin, dirty or unverified is never used;
  - ownership and collision protection are kept.
- Full SHAs: `092f8a83cbb781bc35dc43e26fe69841d529b8c5` and `95a54f2e366aafa0c2fd5fb7ee7e9c18e6779bee`.
- No new agent links.
- Tests: exact installed HEADs; optional failure with no stale reuse; update and rollback; unchanged behaviour when a required dependency fails. All in throwaway homes.
- Update `THIRD_PARTY.md` and `docs/USAGE.md`.

## 5. Order (by dependency, no hard waves)

| Package | Can start | Waits for |
|---|---|---|
| WP1 | now | — (owns host files, `execute.md`) |
| WP2 | now, in parallel with WP1 | — (owns `routing.md`, `intake.md`, `USAGE.md` configuration) |
| WP5 | now, in parallel | — (owns `factory-hillclimb/`, `visual.md`) |
| WP6.1 investigation | now | — (no product edits) |
| WP3 | after WP1 merges (shares host files) and D4/D5/D7 | the WP2 merge if it touches `USAGE.md` dependency lines |
| WP4 | after WP3 merges, if pins (shares installer and notices); otherwise in parallel with WP3 | D8 for runner/WP/Woo |
| WP6.2/6.3 | with the first package that touches `cli.mjs` or adds a pin | — |

**Interface agreed between WP1 and WP2:**
- Host files interpret relay evidence and resume flags.
- `routing.md` decides suitability and fallback.
- `intake.md` records limits.
- Neither package edits the other's files.

**After each merge:** verify that the new text is the installed one before relying on it (`cli.mjs` link and status).

## 6. Decisions for the owner

A reply approves only what it names. Any decision left unanswered parks only the work that depends on it.

| | Question | Recommendation | Packages that depend on it |
|---|---|---|---|
| A | Approve the plan's scope and packages as revised | approve | all |
| D1 | Where model profiles live: your existing instruction files (no new file) or a new optional `models.md` | instruction files | WP2.1 |
| D2 | Count existing delegate-setup lanes (trusted, global or trusted-project) as model preferences within availability | yes | WP2.2 |
| D3 | Allow `discover.mjs` (probes every installed CLI and may contact their services; never `--usage`) | no by default; use host evidence | WP2.3 |
| D3b | Installer warning about stale global delegate copies | optional; document the pinned route regardless | WP6.2 |
| D4 | review-skills and guard-skills as optional vendor pins (needed for `sanitizeAgentConfig` and `threads.sh`), or quoted excerpts only (text reuse, no scripts) | pins for review-skills; excerpts for guard-skills | WP3.3–3.4, WP4, installer |
| D5 | Reviewer configuration isolation on a disposable copy for relay reviewers | yes | WP3.3 |
| D6 | Relay `--timeout` / lane timeout | not used (BR-055/BR-139) | WP1, WP2, WP5 |
| D7 | Read pull request reviewer threads before ready and before a Full Ship merge; never post | yes | WP3.4 |
| D8 | OD-03 clarification: the general quality capability may read per-runner and WordPress/WooCommerce method references on demand; no stack skills are written or mandated | yes | WP4.4 |
| D9 | Hillclimb keeps OD-10/11 autonomy; upstream owner pauses apply only when a task asks | yes | WP5 |
| D10 | Investigate Codex worker skill-loading, then propose | yes | WP6.1 |

## 7. Risks

- **Agents may not open or obey a pointer.** The local rule stays binding, so the worst case is today's behaviour. WP4 measures it.
- **Upstream conflicts may leak past the precedence line.** Mitigated by per-pointer exclusions and by probes that provoke them.
- **Optional pins could fail.** That is non-fatal by design; the run reports the missing capability.
- **Profiles could recreate fixed roles.** Built-ins stay candidates; profiles are preferences; independence applies to every candidate.
- **Destructive helper misuse.** It runs only on a verified owned copy and never on a checkout.
- **Live effectiveness is unmeasured.** Each pull request states what was and was not verified.

## 8. Debate resolution (all accepted; lead verified the starred claims in source)

| # | Point | Resolution |
|---|---|---|
| 1 | Do not infer approval from silence; two reviewers, not two vendors | §6 preamble; §3 reviewer rule |
| 2* | The relays differ: section names, resume flags, `readOnlyViolation` scope | WP1 route table and rules |
| 3* | `config.mjs` trust is not a filter; `discover.mjs` probes everything and may contact services | WP2.2–2.3; D3 default no |
| 4 | A table default is not proof of fitness | WP2.4 steps 2, 4 and 5 |
| 5 | Review-main lines import scope and filters | WP3.1 exclusions |
| 6 | Sanitizer lifetime, protection and isolation | WP3.3 procedure |
| 7 | `threads.sh` is a Bash stack; Windows | WP3.4: native reads default, helper optional |
| 8 | Installer is all-or-nothing; short SHAs | §4 |
| 9* | Council runtime always passes `--timeout` | WP5.2 excludes the runtime, uses the method |
| 10 | Fix controlling hillclimb rules | WP5.3 |
| 11 | Vendor suites are not portable to the matrix | WP6.3 |
| 12–17 | Coverage, profile location, examples not entry points, dependency-based order, verification layers, simpler tests | §§1, 2, 5; WP2.1, WP4, WP5.1, WP6 |
