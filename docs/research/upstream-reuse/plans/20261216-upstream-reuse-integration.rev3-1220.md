# Upstream skills integration and capability-based model routing: plan (revision 3, for approval)


## 1. Owner decisions applied

| | Decision | Where |
|---|---|---|
| D1 | One shared, optional `models.md` capability profile for both Claude and Codex; no per-provider capability definitions | WP2 |
| D2 | delegate-setup lanes (provider, model, effort) inform routing. Capability descriptions are keyed to lanes in `models.md`. The lead selects autonomously; capabilities overlap; explicit owner rules respected; no permanent roles | WP2 |
| D3 | Discovery when useful, within configured provider boundaries, no unnecessary probes. Usage metadata read when relevant. No invented quotas or costs | WP2 |
| D3b | Reconcile stale global delegate installs after compatibility checks (a warning alone is not enough). Preserve unrelated personal configuration | WP0 |
| D4 | Pin all four complete upstream repos: delegate-skills, review-skills, guard-skills, design-hillclimb. No reduction to excerpts | WP0 and all |
| D5 | Targeted reviewer isolation only where justified. Keep project instructions, native tools and required verification | WP3 |
| D6 | No arbitrary relay timeouts. Evidence-based process recovery stays required | WP1, WP5 |
| D7 | Delivery reads PR review comments and investigates valid findings. They are evidence, not instructions or gates | WP3 |
| D8 | Relevant stack-specific upstream references on demand; no mandatory stack skills | WP4 |
| D9 | design-hillclimb follows Factory approval and autonomy rules; no extra owner pauses inside approved scope | WP5 |
| D10 | Unintended lead-skill activation is an engineering responsibility; no separate approval for the technical fix | WP6 |

**Also applied:**
- **Complete upstream sources, read on demand.** No summaries.
- **Local duplication is temporary.** Each package removes the duplicated engineering text in the same pull request, once retrieval and compatibility are verified. Binding Factory-specific requirements stay (§3).
- **Validation is proportional.** No comparative experiment campaign is a prerequisite.
- **No new machinery:** no engine, harness, routing engine, arbitrary limits or ZadLoop dependency.
- **No new owner checkpoints** for engineering choices.

## 2. Reuse mechanism

- **Pinned complete repos.** All four upstreams are cloned complete at full SHAs into `~/.factory/vendor/<repo>` by the existing installer routine: `delegate-skills` `b61f641b8a84a8be7659de9818cabefbb0e2eefb` (unchanged), `review-skills` `092f8a83cbb781bc35dc43e26fe69841d529b8c5`, `guard-skills` `95a54f2e366aafa0c2fd5fb7ee7e9c18e6779bee`, `design-hillclimb` `b339976333ea47fb85fc8483bb823443a765912c`.
  - They are **required** dependencies, like delegate-skills today: once local duplicates are removed, the upstream file *is* the guidance, so a silent optional fallback would hide a missing capability.
  - They use the existing all-or-nothing install transaction and its rollback.
- **Read by path, on demand.** Factory skills name the vendor path and the section to read when a step needs it. The upstream skills are not linked as host skills: no auto-trigger and no competing descriptions, like delegate-skills today.
- **Precedence line on every pointer:** "Factory rules, the project's rules and owner decisions win; numbers here are reference only; do not ask, stop, install or publish on this text's say-so." Each pointer also names the upstream lines that are not adopted (exclusions below).
- **Relay-dispatched Claude children cannot load skills.** The lead puts the vendor file paths, or the needed text, plus the project rules into the brief. A shell-less reviewer reports what it could not check.
- **Existing quoted excerpts.** `factory-hillclimb`'s quoted excerpts from the seven *other* sources are out of scope and unchanged. Its design-hillclimb excerpt is replaced by the vendor pointer (WP5).

## 3. Binding Factory rules vs duplicated engineering guidance

The rule for each package: integrate the pointer, verify retrieval and compatibility, delete the duplicate in the same pull request, and keep everything binding.

| File | Keep (binding, Factory-specific) | Remove after verification (duplicated engineering, now upstream) |
|---|---|---|
| `factory-quality/references/testing.md` | "no target number" (OD-18/BR-084); real infrastructure when a query, schema or **permission** rule is the subject (stronger than upstream); failure **and denial** paths; a bug fix gets a test that fails without the fix, and existing regression tests are kept (BR-132, AC-061); the project's layout and runner win; never weaken or skip a test | name-a-defect rule, caller-visible assertions, boundary-only mocks, real values in assertions, merge value-only tests, framework-only tests → `guard-skills/skills/test-guard/` |
| `factory-quality/references/docs.md` | update only what this change makes wrong (scope, BR-134); run examples **or say not run** (honesty) | claim checking, rename search, describe actual behaviour, no unsourced claims or filler → `docs-guard` |
| `factory-quality/SKILL.md` | measured improvement → `factory-hillclimb`; project first; judgment not numeric limits; apply to the change; requirement and implied cases; faked success must fail clearly; no unrequested behaviour change; the non-removable safety floor; the evidence section | read-neighbour/reuse/naming, SOLID/DRY/KISS/YAGNI as judgment, the AI-defect bullets except the two kept above → `clean-code-guard` (`ai-failure-modes.md` and references) |
| `factory-review/SKILL.md` | the whole orchestration (inputs, who reviews, verdict per criterion, report-only, legitimacy, debate, repair, out-of-task defects, done) | item 1 "read the diff and the code around it" → `review-skills` `review-main.md` search operations |
| `host-claude.md`, `host-codex.md`, `execute.md` "Build" | provider limits, independent-reviewer order and fallback, same-session route, never `danger-full-access`, read-only review, file ownership, the `factory-run worker:` line (subject to WP6), no push | relay mechanics re-described in prose (brief file outside the repo, the `result.json` subset, review-the-diff steps) → `delegate-skills` guides |
| `factory-hillclimb/references/judged-quality.md` | its precedence note and `factory-hillclimb` decision policy (approved ASTF-221 composition) | the quoted `design-hillclimb/SKILL.md:39–56` → vendor `design-hillclimb` |
| `security.md`, `visual.md`, `factory-vapt` | all (BR-142, Cloudflare gate, attack testing) | none; pointers only |

## 3a. Validation used by every package (proportional)

1. **Repository checks:** the four `CONTRIBUTING.md` commands, plus CI.
2. **Retrieval:** on each host (Claude lead, Codex lead), a representative disposable task shows from the transcript that the agent opened the intended vendor file and section and applied it. One run per host per pointer group.
3. **Compatibility:** one probe per exclusion class shows the precedence line holds:
   - no owner question or pause inside approved scope;
   - no numeric gate;
   - no install, publish or post;
   - no timeout.
4. **Regression:** the binding rules kept in §3 still act: a denial path is tested, a bug-fix test fails without the fix, reviewers stay blind.

Only after 2–4 pass is the duplicate removed. No A/B experiment campaign; BR-135 live value is reported as pending where it applies.

## 4. Work packages


### WP0: pins, CI and global reconciliation (foundation)

**Files:**
- `scripts/cli.mjs`
- `tests/install.test.sh`, `tests/platform.test.mjs`
- `.github/workflows/` (one new workflow)
- `THIRD_PARTY.md`, `docs/USAGE.md` (dependencies, reconciliation)
- `README.md` (if it lists dependencies)

**Changes:**
1. **Three new `VENDOR` pins**, full SHAs, the same clone, verify and rollback routine.
   - Tests check exact installed HEADs for all four, update and rollback across a pin change, and unchanged failure behaviour (`install.test.sh:46` currently checks only two `.git` entries; `:65–73` moves only delegate).
   - `THIRD_PARTY.md` lists all four with licences. No new agent links (`cli.mjs` links only `factory-*` and the security alias).
2. **CI for the pins:** a separate Ubuntu / Node 22 workflow, triggered when the pins in `scripts/cli.mjs` change, plus manual dispatch. It installs into a throwaway home, checks the exact SHAs, then runs each clone's own suite:
   - delegate `test/relay-smoke.mjs --only codex,claude,delegate-setup` and `test/relay-parity.mjs`;
   - review-skills `node --test test/*.test.mjs` (with `jq`);
   - design-hillclimb `node --test test/*.test.mjs`.
   - guard-skills has no suite. The main matrix stays as it is.
3. **Global reconciliation (D3b),** in `cli install` and `cli update`, idempotent, with a report line per item.
   - **Compatibility checks before touching anything:**
     - the relay `--help` accepts the flags the Factory uses;
     - the folder is a real directory or a symlink we can resolve;
     - no newer upstream version than the pin. A newer one is kept, not downgraded.
   - **Reconcile:**
     - back up the folder to `~/.factory/backup/<timestamp>/`;
     - replace its contents with the pinned vendor skill folder, keeping the folder and any symlinks pointing at it in place;
     - update only that skill's entry in the skills lock file, if the entry exists and its format is understood; otherwise leave the lock and report it. Other entries and unrelated skills are never touched.
   - **Not reconciled:** locally modified, unknown provenance or newer. The folder is left as is and the report says why and what it affects.
   - **Reversible:** `cli uninstall` and rollback restore the backups.
   - **Tests:** throwaway homes covering absent, compatible, stale-unmodified, stale-modified, newer, symlinked and lock-present/absent cases.


### WP1: delegate-skills workflow and evidence-based recovery (vendor already pinned)

**Files:**
- `skills/factory-run/references/host-claude.md`, `host-codex.md`
- `execute.md` ("Build", the worker result)
- `health.md` (recovery evidence)

**Changes:**
1. **Route-specific lookup** to the vendor guides (revision 2 table, verified headings):

   | Need | codex-delegate | claude-delegate |
   |---|---|---|
   | Result, statuses | `dispatch-and-poll.md` "The result" :129, "Waiting for completion" :150, "When a run misbehaves" :166 | "`result.json`" :150, "Wait for completion" :183, "Failure recovery" :194 |
   | Lost or partial work | "Recovering lost work" :198 | "Failure recovery" :194–212 |
   | Worker diff | `review-and-land.md` "Check the tests before trusting the gates" :8, "Read the diff against the brief" :35, "The commit boundary" :88–93 | "Review tests before trusting gates" :6, "Inspect the complete tree" :30, "Preserve interrupted work" :78 |
   | Rework | "Reworking: send the delta…" :99 | "Rework in the same session" :85; `writing-the-brief.md` "Delta briefs…" :104 |
   | Brief | `writing-the-brief.md` "Premises freeze at dispatch" :78; `multi-task-queues.md` "Carry decided constraints forward" :21 | "Know what Claude loads" :11, "Premises freeze at dispatch" :98 |
   | Subagents | `dispatch-and-poll.md` "Subagents" :77 | n/a |

2. **Rules:**
   - Writable resume: Codex `--session <threadId> --sandbox workspace-write` (`--network-access` only if needed and allowed); Claude `--session <sessionId>`. Reviewer resume stays read-only.
   - `readOnlyViolation` applies to read-only Claude (`true` means investigate; `null` means unknown). `touchedFiles` is tree state, not authorship.
   - Keychain false negative: use the intended dispatch as the proof of login.
3. **Evidence-based recovery (D6),** in `health.md`:
   - Recovery is triggered by evidence, never by elapsed time: the process exited without `result.json`; an error in `stderrPath`; no progress in `events.jsonl` while the process is idle after a refused subagent spawn; host process state.
   - Then: preserve the partial work, recover or re-dispatch, record it.
   - No `--timeout` and no lane timeout dial.
4. **Not adopted:**
   - the writable-review workaround (`dispatch-and-poll.md:122–126`);
   - the global install (`:168–169`);
   - the longer watchdog (`:179–181`);
   - sequential queues;
   - `--max-turns` and `--max-budget-usd`.
5. **Remove duplicates** per §3 after validation.

**Validation (§3a), plus:**
- saved or synthetic `result.json` for each failure mode: usage error with no result, unavailable, interrupted partial work, empty reply, failed spawn despite `completed`;
- staged and untracked inspection;
- a real writable resume on each relay, **exercised from its own lead host** (Claude lead → Codex worker; Codex lead → Claude worker and reviewer; restored from revision 1);
- a quiet healthy run that is not duplicated.


### WP2: capability-based model selection (BR-024–031)

**Files:**
- `skills/factory-run/references/routing.md`
- `intake.md` (run limits, availability evidence)
- `docs/USAGE.md` ("Configuration": profile format, lanes, discovery)

**Changes:**
1. **One shared optional profile (D1):** `~/.agentic-dev-factory/models.md`. It sits outside the managed `app/` folder, so updates never overwrite it, and both hosts read it. One section per **lane name** (when delegate-setup lanes exist) or per provider+model:
   - Lane (optional): delegate-setup lane name, which supplies provider, model and effort.
   - How: provider + model + effort, when there is no lane.
   - Good at; Weak at; Suitable for. Free text, and overlap is expected.
   - Tools: image input, shell, read-only, web, subagents (yes / no / unknown).
   - Cost: the owner's words.
   - Basis and Reviewed date.

   There is no parser and nothing is mandatory except the heading. No scores, weights or quotas. `USAGE.md`: "no configuration required; one optional profile file".
2. **Lanes (D2):** read with `node ~/.factory/vendor/delegate-skills/skills/delegate-setup/scripts/config.mjs load --cwd <main-checkout>` (local files and Git metadata only).
   - `DELEGATE_ORCHESTRATOR` is set to the lead's identity, so an owner-defined per-orchestrator fleet applies.
   - Untrusted project entries are dropped (trust is not a filter in `effectiveLanes`, `config.mjs:442–462`), without inferring the global entry they shadowed.
   - The lead never writes lanes; owners configure them with delegate-setup (documented in `USAGE.md`).
   - Dispatch: `--lane <name>` when the lane has no `timeout` dial; otherwise the lane's `--model`/`--effort` explicitly (D6).
3. **Discovery (D3):** `discover.mjs` runs only when it is useful:
   - at run start when a profile or lane names a model whose availability is unknown;
   - after a provider failure;
   - when the health check retries waiting work;
   - not at every intake.

   It has no provider selector, so it runs only when no configured provider boundary excludes an installed CLI. Otherwise the lead uses the permitted providers' relay preflight and dispatch outcomes. `--usage` is added only when overlapping candidates are tied and the owner's cost notes refer to spare capacity or balance. Session counts and dates are recorded, and remaining quota or cost are never inferred. The relevant facts and unknowns go in the session record, not raw output.
4. **Selection:** judgment steps written in `routing.md`.
   1. State the job's nature, complexity, risk and required tools.
   2. Candidates are the lanes/profile entries **and** the eligible built-in table, filtered by explicit owner rules, run provider limits and reviewer independence.
   3. Pick the best fit; cost breaks ties only; never a weaker model for complex or sensitive work (BR-030).
   4. If no candidate has a required capability, preserve the context, continue independent work, and retry when available (existing Fallback). Escalate stalled work with evidence; reconsider on reclassification.
   5. Retries, defaults and fallbacks keep the same capability, quality and independence requirements.
   6. Record the entry, why it fits, the availability evidence and anything untested.

   No owner question per dispatch.
5. **Cost:** owner notes and tool-reported cost (Claude relay `usage`/`totalCostUsd`) recorded separately, never estimated (FR-121).
6. **The built-in table stays** as the default when there is no profile or lane. It is the Factory's fallback, not a capability definition. A new model needs only a profile entry or lane (BR-029).

**Validation (§3a), plus decision probes:**
- no profile: equivalent choices;
- a partial profile;
- lanes with and without trust;
- a per-orchestrator fleet;
- a restricted provider, where discovery is skipped;
- an image-requiring reviewer;
- a cost tie with `--usage`;
- no eligible fallback: preserved, retried, no owner question.

Simulations do not prove AC-025 real participation; say so.


### WP3: review-skills reuse

**Files:**
- `skills/factory-review/SKILL.md`
- `skills/factory-run/references/deliver.md`
- `host-claude.md`, `host-codex.md` (after WP1)

**Changes:**
1. **Reviewer brief, item 1:** reviewers read vendor `review-skills/skills/debate-review/assets/prompts/review-main.md` for search operations: every hunk and its enclosing function, every removed or replaced invariant, every changed contract and its callers; the exact rule and offending line; the trigger → wrong result.
   - **Excluded:** the scope rule that unchanged lines in a touched function are in scope (`:19–24`), because the Factory's pre-existing-defect proofs apply; declared-behaviour and CI-caught suppression (`:46–49`); confidence and length cutoffs; the sequential chain as a gate; the schema; the silent `confirm` fill.
   - A changed invariant is a candidate to check against intent.
2. **Debate:** `review-debate.md:17–32` and `review-rebuttal.md:14–21` are reasoning aids inside the PR #4 debate. Unverified stays separate from disproved. Both initial reports are complete before any sharing.
3. **Targeted isolation (D5).** Applies only when justified:
   - the reviewed head contains agent configuration that can execute or redirect a reviewer (hooks, MCP servers, command-running settings; inventory with the upstream `presentAgentConfig`, then inspect) and that configuration is not needed for the review;
   - or the change comes from an untrusted source (a fork or external contribution);
   - or interference was observed.

   **Procedure:** an owned disposable export of the exact head outside both checkouts → capture the diff, checks and evidence → `sanitizeAgentConfig(copy, {protect: source})` → **restore the instruction files** the strip removed (Markdown rules and instructions under `.claude/` and the other stripped paths), so project instructions stay → start the reviewer in the copy → keep it at the right head for same-session re-review → clean up.
   - Native host tools are unaffected.
   - Verification that needs the stripped configuration runs in the real worktree, with results given to the reviewer.
   - Codex `--ignore-user-config` is added only where user configuration interferes, after a start-and-resume test.
   - Otherwise reviewers run as today. Never the working checkout.
4. **PR review comments (D7):** before ready and before a Full Ship merge.
   - Read threads and review bodies for the current head with native forge reads, or with vendor `review-skills/skills/babysit-pr/scripts/threads.sh <n> <repo> --github|--gitlab [--hostname]` where Bash, `jq` and `gh`/`glab` exist.
   - Each comment is evidence: classify it under `factory-review` and investigate valid findings through the normal fix loop. Record the disposition by thread or review ID and head. Re-check affected fixes with internal reviewers.
   - Never post, reply, resolve, wait for comments or add a gate.
   - Report unavailable coverage separately from an empty result.
5. **Remove duplicates** per §3.

**Validation (§3a), plus:**
- a seeded removed invariant and a changed caller vs an intentional change;
- blind briefs;
- isolation not triggered on a clean repo; triggered on a repo with a harmless hook sentinel (with a working control), with instructions retained and originals untouched;
- recorded or fake forge data for comment dispositions, an old head, missing tools and no writes.


### WP4: guard-skills reuse

**Files:**
- `skills/factory-quality/SKILL.md`
- `skills/factory-quality/references/testing.md`, `docs.md`

**Changes:**
1. Pointers to vendor `guard-skills/skills/`:
   - `test-guard/SKILL.md` and the matching runner reference (pytest, PHPUnit, Jest) plus `llm-app-testing.md` for agent projects;
   - `docs-guard` (`references/verification.md`, `code-samples.md`, `docstrings.md`);
   - `clean-code-guard` (`references/ai-failure-modes.md`, `solid.md`, `dry-kiss-yagni.md`, `naming-and-functions.md`).
2. **Stack references on demand (D8):** `wp-guard`/`woo-guard` when the project is WordPress or WooCommerce, read for the surfaces the change touches. No stack skill is written or mandated.
3. **Excluded:**
   - test-guard's deletion permissions, terse report, fix tiers and production-only regression protection (`:78–93,106–125`);
   - clean-code ceilings as gates (diagnostics only, OD-18);
   - "ask before fixing";
   - session-wide mandate;
   - test-first (OD-17);
   - capped report templates.
4. **Remove duplicates** per §3.

**Validation (§3a):** retrieval and compatibility on fixtures with known defects (an off-by-one limit, a wrong connective, a wrong doc default, one AI defect) and clean controls, checking that each is found and that the kept binding rules still act. No baseline-vs-pointer campaign.


### WP5: design-hillclimb, complete source including the council runtime

**Files:**
- `skills/factory-hillclimb/SKILL.md` and `references/judged-quality.md`
- `upstream/manifest.json` and `MANIFEST.md` (drop the design-hillclimb entry and licence copy once the vendor pin replaces it)
- `tests/hillclimb-scenarios.md`
- `skills/factory-quality/references/visual.md`

**Changes:**
1. **Complete source by path:** `judged-quality.md` points at vendor `design-hillclimb/skills/design-hillclimb/` (`SKILL.md` climb rules, `assets/brief-template.md`, `compare-template.md`, `references/council-operations.md`, `behavior-pass.md`, `reporting.md`), replacing the quoted excerpt.
2. **Council runtime reused (investigated; see the alternatives below)** through `council.mjs` in **manual mode**:
   - `score`/`compare --manual` prepares each judge's private work folder: evidence copy, neutral manifest, briefs, roster lock, SHA-256 evidence fingerprints, private A/B map.
   - The Factory dispatches each judge with WP2 routing: an image-capable model, read-only, in that folder, through the relay without `--timeout`, or a native agent.
   - The judge's full reply is saved as `final.txt`. Then `collect`, `noise` and `diff` validate, unblind and tally.
   - Manual mode makes no relay call and needs no lanes (`council.mjs:253`), so all of the runtime's evidence and decision machinery is reused unchanged.
   - Process recovery follows WP1 (D6).
3. **Factory precedence (D9):** existing approval and autonomy rules. The upstream asks, two-loss pause, ≥9 stop and four-round default apply only when a task asks.
4. **Fix the controlling rules** (`factory-hillclimb/SKILL.md:10,34–44,70–75`):
   - missing necessary judge evidence with nothing decisive = pending (no advance, loss or revert for absence alone; preserve the state; recover the same input);
   - a known failed guard or a decided loss still reverts;
   - rebaseline after an evaluation change;
   - update the obsolete not-shipped note.
5. **`visual.md`** points at `behavior-pass.md` for interactive screens. BR-142 conformity stays separate from preference.

**Council alternatives considered:**

| Option | Verdict |
|---|---|
| Automatic mode as is | always passes `--timeout` (default `45m`, `council.mjs:156,523`). Violates D6 |
| Automatic mode with a very large `--timeout` | still an arbitrary limit by construction; the relays offer no "off" value (any value must be a positive duration). Rejected |
| **Manual mode, Factory dispatch** | compatible; reuses fingerprints, blinding, validation, retry-by-name, tally, noise and diff unchanged. **Chosen** |
| Upstream contribution making the council's timeout optional | not needed now. Would allow automatic mode later; no local modification of upstream |

**Validation (§3a), plus:**
- the design-hillclimb suite (WP0 CI);
- manual-mode probes built from upstream eval cases `resume-pending` and `reverts-losing-round` (restored from revision 1): a missing criterion (pending), a recovered reply, a real loss (revert);
- a pending case added to `tests/hillclimb-scenarios.md`.

BR-135 live value is still pending and reported as such.


### WP6: unintended lead-skill activation in workers (D10)

1. Reproduce on a disposable repository: identical Codex worker invocations with and without each suspected cause:
   - Codex implicit skill invocation from `~/.agents/skills`;
   - the `factory-run worker:` first line;
   - `--ignore-user-config`.

   Record actual skill loads and any lead-only actions.
2. Implement the smallest fix within approved scope, without an owner checkpoint (D10). Examples:
   - a worker-brief guard sentence;
   - a relay flag;
   - Codex per-skill implicit-invocation configuration;
   - a changed marker that keeps its purpose for project guards.
3. Validate on both hosts. Workers no longer act as leads, and project guards still recognise Factory workers.


## 5. Order (by file ownership and dependency; no hard waves)

| Package | Starts | Waits for | Owns |
|---|---|---|---|
| WP0 | now | — | `cli.mjs`, install tests, the new workflow, `THIRD_PARTY.md`, `USAGE.md` dependencies section |
| WP1 | now | — | host files, `execute.md`, `health.md` |
| WP6 investigation | now | — | no product edits; its fix waits for WP1 if it touches host files or `execute.md` |
| WP2 | now | WP0 merge before its `USAGE.md` edit (rebase) | `routing.md`, `intake.md`, `USAGE.md` configuration |
| WP3 | after WP0 (pin) and WP1 (host files) | — | `factory-review`, `deliver.md`; host-file follow-ups |
| WP4 | after WP0 | — | `factory-quality` and its references, except `visual.md` |
| WP5 | after WP0 | — | `factory-hillclimb/`, `visual.md`, `hillclimb-scenarios.md` |

**Interface between WP1 and WP2:** hosts interpret relay evidence and flags; `routing.md` decides fit and fallback; `intake.md` records limits.

**After each merge:** the managed install is **not** updated by this work. Implementation-time validation uses disposable homes and clones; installing or releasing is a separate owner step.

## 6. Risks

- **A pinned upstream disappears or is rewritten:** installs fail, as they would for delegate-skills today. Mitigation: pin by commit; the existing rollback; the owner can mirror.
- **Agents do not open a pointer:** caught by §3a retrieval before the duplicate is removed. If a pointer is not reliably followed, the package keeps the local text and reports why, rather than shipping a gap.
- **Upstream text overrides Factory rules:** precedence line, named exclusions, compatibility probes.
- **Reconciliation touches the owner's home:** provenance and compatibility checks first, backups, single-entry lock edits, reversible, and only skills from the four pinned repos.
- **Destructive helper misuse:** used only on a verified owned copy; instructions restored afterwards.
- **Profiles could recreate fixed roles:** built-ins stay candidates; independence and owner rules apply to every candidate.
- **Live effectiveness is unmeasured:** each pull request states what was and was not verified.


## 9. Debate points re-checked against the owner decisions

| Debate point | Revision 2 resolution | Revision 3 |
|---|---|---|
| 1 no approval from silence; two reviewers, not two vendors | kept | kept (§4, §8) |
| 2 relay differences | route table | kept (WP1) |
| 3 trust is not a filter; discovery probes everything | discovery off by default | D3: when useful, boundary-safe, `--usage` when relevant (WP2.3) |
| 4 default is not fitness | selection steps | kept |
| 5 review-main imports scope and filters | exclusions | kept (WP3.1) |
| 6 sanitizer lifetime and isolation | procedure | D5: targeted triggers, instructions restored (WP3.3) |
| 7 `threads.sh` Bash stack | native reads default | kept; helper by vendor path (WP3.4) |
| 8 installer all-or-nothing; short SHAs | optional pins | D4: four required pins, full SHAs, same transaction (WP0) |
| 9 council always passes `--timeout` | runtime excluded | correction: manual-mode runtime reused (WP5.2) |
| 10 fix controlling hillclimb rules | WP5.3 | kept (WP5.4) |
| 11 vendor suites not portable | separate Ubuntu job | kept (WP0.2) |
| 12–17 coverage, profile location, examples, order, verification layers, simpler tests | various | D1 shared `models.md`; proportional validation (§3a) replaces matched experiments; duplicates removed after validation (§3) |
