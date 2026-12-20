# delegate-skills reuse assessment (16 Dec 2026)

This is a read-only assessment of whether the Agentic Dev Factory ("F") reuses the whole workflow of `amElnagdy/delegate-skills` ("U") or only its relays. F is assessed at `origin/main` = `d3c6e57` (see §1, "Factory baseline"). Every F `file:line` below was read with `git show d3c6e57:<path>`, without a checkout. Nothing in F, the vendor clone, `~/.agents`, `~/.claude` or the upstream clone was changed.

**Evidence labels**
- **V**: I verified it in source or by running it.
- **R**: taken from prior research or an earlier audit and not re-verified.
- **P**: inference.

**Path shorthands**
- `C/` = `U/skills/codex-delegate/`
- `A/` = `U/skills/claude-delegate/`
- `S/` = `U/skills/delegate-setup/`
- `wtb` = writing-the-brief.md
- `d&p` = dispatch-and-poll.md
- `r&l` = review-and-land.md
- `mtq` = multi-task-queues.md
- `FR-ref/` = `F/skills/factory-run/references/`



---

## 1. Versions

| Copy | Commit | Date | Notes |
|---|---|---|---|
| Upstream latest | `b61f641b8a84a8be7659de9818cabefbb0e2eefb` | 2026-12-09 (merge of PR #199) | `git ls-remote https://github.com/amElnagdy/delegate-skills HEAD` on 16 Dec returned `b61f641`, and `git fetch --dry-run` in the clone fetched nothing. **No newer upstream commit.** The clone has 504 commits. Unmerged side branches exist (`codex/agy-delegate`, `codex/fix-grok-auth-probe-flap`, …) and were not inspected. (V) |
| Pinned by F | `b61f641` | — | `scripts/cli.mjs:17` and `THIRD_PARTY.md:7`. (V) |

**Factory baseline** (V)
- Local `main` (`bd8f3e9`, 2026-12-14) is stale.
- The current Factory is `origin/main` = `d3c6e5706ed175186930d14a719118df7fc5d2a8` (2026-12-15, merge of PR #3).
- It is **15** commits ahead by `git rev-list --count bd8f3e9..d3c6e57`. The review said 16; my count is 15.
- It contains merged PRs:
  - #1 `0bfbe06`: ASTF-222 beta.5 stabilisation
  - #2 `ce668bb`: ASTF-221 `skills/factory-hillclimb/`
  - #3 `d3c6e57`: docs
- Effect on this report: `git diff bd8f3e9 d3c6e57 -- skills/factory-review skills/factory-run skills/factory-quality THIRD_PARTY.md docs scripts tests`.
  - Every change to a file this report cites is a one-line in-place replacement, so **no cited line number moves**. Checked per file with `diff`.
  - The cited lines whose *content* changed:
    - `FR-ref/execute.md:15`: worker context now includes ticket comments, linked tickets and recorded decisions.
    - `FR-ref/execute.md:19`: `factory-hillclimb`.
    - `FR-ref/intake.md:16`: search before asking.
    - `FR-ref/plan.md:19`: the debater gets the same context.
    - `factory-run/SKILL.md:44`: engineering decisions are the lead's.
    - `factory-review/SKILL.md:46`: classify findings yourself.
    - `FR-ref/parallel.md:11`: merged tasks keep their slot.
    - `FR-ref/deliver.md:21,25,28,30`.
  - None changes a status in §3.
  - Unchanged: `host-claude.md`, `host-codex.md`, `routing.md`, `health.md`, `continuity.md`, `night.md`, `scripts/cli.mjs`, `scripts/handover.sh` and `settings/factory-hooks.json`.
  - `THIRD_PARTY.md` gained a quoted-excerpt notice (`:3`, `:12-14`); line 7 (the delegate-skills pin) is unchanged.
  - New: `tests/upstream.test.mjs` and `skills/factory-hillclimb/**`, assessed in §4.3.
  - `.github/workflows/test.yml:26-33 (relay `--help` at `:31-32`)` (unchanged since `bd8f3e9`) installs the vendor clones and runs both relays' `--help`. This corrects row 50.


---

## 2. Verdict

**F reuses the relays. It does not reuse the delegate-skills workflow.**
- The only upstream artefacts F's tracked files reference are the two `relay.mjs` paths: `FR-ref/host-claude.md:8-11` (codex) and `FR-ref/host-codex.md:24` (claude).
- A Codex lead is also told to "read its SKILL.md and `--help`".
- A grep of F's tracked `*.md|*.mjs|*.sh|*.json` finds no reference to any of these: `writing-the-brief`, `dispatch-and-poll`, `review-and-land`, `multi-task-queues`, `delegate-setup`, `--lane`, `readOnlyViolation`, `touchedFiles`, `--timeout`, `--session`, `--resume-last`, `--ignore-user-config` or `--no-project-doc`. (V)

**Where the workflow pieces live instead.** F re-authors each one in its own words:
- the brief: `FR-ref/execute.md:15`, `factory-review/SKILL.md:12-40`
- wait and result: `FR-ref/host-claude.md:4,13`, `FR-ref/health.md:3-7`
- review and land: `FR-ref/execute.md:15,21,27`, `factory-quality/SKILL.md:20-31`
- rework with the same session: absent on main; being added **[astf-244]**
- queues: `FR-ref/parallel.md`, `FR-ref/continuity.md`
- failure handling: `FR-ref/routing.md:17-19`, `FR-ref/health.md`

**Where F is stronger than U** (V):
- independent blind reviewers on the committed head
- a legitimacy check on findings
- approvals, claims, the session record, hand-over and delivery modes

**Where F is thinner than U** (V):
- tests-first review of the implementer's diff
- staged and untracked inspection
- premises freeze
- re-passing `--network-access`/`--sandbox` on resume
- full status handling in `result.json`
- `readOnlyViolation`
- recovery from `events.jsonl`
- the Keychain false negative


**Routing (§7)** does not change the verdict.
- `delegate-setup` offers:
  - a fleet config, where each lane is one implementer plus dials, approved by the owner;
  - discovery: installed, auth, models;
  - Basis labels;
  - economics guidance.
- It offers **no** task matching, fallback, dispatch-time availability or cost signal.
- F uses none of `delegate-setup`. Its routing (`FR-ref/routing.md`) is its own native instruction.
- Small, read-only reuse is available. See rows 45–47 and 52–56, and §7.4.

**Baseline note.** Moving the baseline from `bd8f3e9` to `d3c6e57` changes no verdict or status, except row 50 (now Partially reused, because CI runs the relays' `--help`). The quoted-excerpt mechanism on `origin/main` is a second reuse route (§4.3).

---

## 3. Capability table

Column "Status" uses one of seven labels: Reused directly, Partially reused, Duplicated, Overridden, Weakened, Restricted, Not used. Column "Rec." is the recommendation: Direct reuse, Integrate, Replace custom text, or Justified exclusion.

| # | Capability | Upstream source (`b61f641`) | Factory implementation | Status | Differences & practical implications | Rec. | Ev. | BR/OD |
|---|---|---|---|---|---|---|---|---|
| 1 | The five-step loop as a skill (brief → dispatch → wait → review → land) | `C/SKILL.md:43-120`; `A/SKILL.md:46-115`; README.md:184-191, 221-224 ("a loop, not a forwarder") | `factory-run/SKILL.md:48-54` with `execute.md` and `factory-review` | Duplicated | F writes its own loop and never loads U's skill on a Claude lead. A Codex lead reads `A/SKILL.md`. F's loop adds independent review and delivery (keep those). The delegation mechanics are rewritten. | Replace custom text (mechanics only) | V | OD-04, OD-23, BR-006, BR-106 |
| 3 | Binary, version and auth prerequisites; a stale binary shadowing a current one | `C/SKILL.md:34-41`; `C/d&p:8-19`; `A/SKILL.md:33-44` | `cli.mjs:359-360` (PATH warning only); `FR-ref/routing.md:19` | Partially reused | The relay's own preflight records the version and gives exit 127. F never checks auth before dispatch; it relies on failure followed by fallback. | Replace custom text (cite U prerequisites) | V | BR-028 |
| 5 | Self-contained brief: no chat history | `C/wtb:3-8`; `A/wtb:3-9` | `FR-ref/host-claude.md:13`; `FR-ref/execute.md:15` | Duplicated | Equivalent. | Replace custom text | V | BR-031 |
| 6 | Block brief template (`task`, `verification_loop`, `action_safety`, `structured_output_contract`) plus profile blocks (`completeness_contract`, `missing_context_gating`, `grounding_rules`, `research_mode`) | `C/wtb:10-55`; `A/wtb:29-74` | `FR-ref/execute.md:15` (prose list; at `d3c6e57` it also lists ticket comments, linked tickets and decisions); `factory-review/SKILL.md:30-40` (reviewer brief) | Duplicated | U's template is not used; its content is rewritten in prose. Implementation workers get no four-part report contract. F's reviewer brief is F-specific and stronger: a verdict per criterion and no length limit. Keep it. | Integrate (worker briefs cite U template; keep F's first line and reviewer brief) | V | BR-031, BR-071 |
| 7 | Discover the real gates; Claude does not auto-load `AGENTS.md`, so restate its rules | `C/wtb:57-70`; `A/SKILL.md:53-56`; `A/wtb:11-27` | `FR-ref/execute.md:15` ("project rules, commands"); `FR-ref/intake.md:22` | Partially reused | F does not mention the CLAUDE.md/AGENTS.md asymmetry. A Claude worker under a Codex lead in an AGENTS.md-only repo may miss rules (P). | Replace custom text | V/P | BR-031 |
| 8 | One task per brief and per commit; fresh session for unrelated work | `C/wtb:72-76`; `A/wtb:90-96` | `FR-ref/execute.md:15` (writers own files); `FR-ref/parallel.md:17` | Partially reused | F allows concurrent writers on disjoint files in one worktree. `touchedFiles` is whole-tree porcelain, not attribution (`A/r&l:32-33`), so the lead must attribute changes by owned files. | Integrate (one clause) | V/P | BR-043, BR-044 |
| 9 | Premises freeze at dispatch: stop, inspect partial edits, re-dispatch | `C/wtb:78-85`; `A/wtb:98-102` | absent | Not used | No procedure for a premise that proves wrong mid-run. | Integrate (by path) | V | BR-093, BR-094 |
| 10 | Environment preamble in the reply; delimit the report | `C/wtb:87-93` | absent | Not used | Minor. | Direct reuse (by path) | V | — |
| 11 | Brief delivery: file outside repo, stdin not argv, 10 MB cap | `A/wtb:119-124`; `C/d&p:35,55-56` | `FR-ref/host-claude.md:13` ("Put the brief file outside the repository") | Duplicated | Equivalent. | Replace custom text | V | — |
| 12 | Dispatch command and relay location | `C/SKILL.md:55-80` (`<skill-dir>`) | `FR-ref/host-claude.md:8-11`; `FR-ref/host-codex.md:24` (absolute vendor path) | Reused directly | The hard-coded vendor path avoids the stale global copies (see §4, I1). | Direct reuse (keep) | V | OD-04 |
| 13 | Completion contract: process exited and `result.json` exists; exit 2 means no file; 127 means the file is written | `C/SKILL.md:82-97`; `C/d&p:150-164`; `A/d&p:183-192` | `FR-ref/host-claude.md:4,13`; `FR-ref/health.md:3-5` | Partially reused | F names only 127 / `codex_unavailable`. There is no exit-2 handling and no `claude_unavailable`. | Replace custom text | V | BR-139, OD-32 |
| 14 | `result.json` contract | `C/d&p:129-148`; `A/d&p:150-181`; `C/scripts/relay.mjs:528-554`; `A/scripts/relay.mjs:941-985` | `FR-ref/host-claude.md:13` (`status`, `finalMessage`, `threadId`) | Partially reused | F leaves out `timeout`/`aborted`/`failed` semantics, `touchedFiles` (null vs []), `stderrTail`, `resultSubtype`, `codexVersion`/`claudeVersion`, and Claude `sessionId` (which **[astf-244]** adds). F's "empty" in "no usable review" (`FR-ref/host-claude.md:18`) matches U's "empty `finalMessage` = failed" (`C/d&p:195`). | Integrate (point at the "The result" section) | V | BR-083, BR-099 |
| 15 | Failure playbook: preflight, failed, timeout, aborted, SIGKILL/OOM, failed subagent spawn, empty message | `C/d&p:166-196`; `A/d&p:194-212` | `FR-ref/routing.md:17-19`; `FR-ref/health.md:5-7` | Duplicated (generic) | U's specifics change the fallback decision. For example, `SIGKILL` means the host killed the run, not an implementer error. A `completed` run can still hide a failed subagent spawn. | Replace custom text (by path) | V | BR-028, BR-093, BR-100, BR-139 |
| 16 | Preserve the implementer's tree: never checkout/reset/clean before inspecting; `events.jsonl` maps what was lost | `C/r&l:88-97`; `C/d&p:198-206`; `A/r&l:78-83`; `A/d&p:211-212` | `FR-ref/execute.md:29`; `factory-run/SKILL.md:64`; `FR-ref/continuity.md:40` | Partially reused | F protects the user's checkout and processes. It does not say that the implementer's uncommitted tree is the only copy, and it never mentions `events.jsonl`. | Integrate (by path) | V | BR-099, BR-100, BR-053 |
| 18 | `--subagent-model` / `--subagent-effort` | `C/d&p:77-94`; `C/scripts/relay.mjs:220-221` | absent | Not used | A Codex worker's own subagents start on defaults. U records a 50-minute idle after a refused spawn (`C/d&p:92-94`). | Integrate (mention, and say to read `stderrPath`) | V | BR-024, OD-07, BR-139 |
| 19 | `--web-search` | `C/d&p:96-110` | absent | Not used | A read-only reviewer may still search under Codex's configured mode. Treat results as untrusted. | Justified exclusion (note the risk) | V | BR-006 |
| 20 | `--network-access`, and the rule to re-pass it **and name the sandbox** on every resume | `C/d&p:43,112-127,217-218` | `FR-ref/host-claude.md:10,13` | Partially reused | F has no resume rule. A resumed writable Codex worker without `--sandbox workspace-write --network-access` runs under Codex's config, possibly read-only and offline. The **[astf-244]** re-review resumes with `--read-only`, which is correct. | Replace custom text (by path) | V | BR-025, BR-099 |
| 21 | `--sandbox` modes; `danger-full-access` | `C/scripts/relay.mjs:224-225` | `FR-ref/host-claude.md:13` ("Never use `danger-full-access`") | Restricted | Justified safety restriction. | Justified exclusion | V | — |
| 22 | `--clean-env` / `--keep-env` | `C/d&p:48-49,58-64` | absent | Not used | Changes only environment variables, not files. Low value. | Justified exclusion | V | — |
| 24 | `--skip-git-repo-check` | `C/scripts/relay.mjs:232` | absent | Not used | F always runs in a git worktree. | Justified exclusion | V | — |
| 26 | `--timeout` watchdog with process-tree kill | `C/d&p:52`; `test/relay/timeout-tree.mjs:39-56`; `C/scripts/relay.mjs:671-683` | absent; `FR-ref/health.md:5` ("A quiet or slow operation is not a failed one"); `FR-ref/night.md:24` | Not used | U advises it for runs that spawn subagents. F's no-artificial-stop rule argues against it. A hung relay is detectable only by inspecting the process. | Justified exclusion (owner question: §4, I9) | V | BR-055, BR-139, OD-32, AC-139-07 |
| 27 | Abort forwarding, orphan-stdio settling and process-group cleanup (automatic, no flag) | `test/relay/abort.mjs:9-41`; `test/relay/orphan-stdio.mjs:13-66`; `C/scripts/relay.mjs:694-739`; `A/scripts/relay.mjs:1089-1136` | implicit: `FR-ref/continuity.md:44` ("stop your workers and background jobs") | Reused directly | Implicit. Stopping a relay job forwards termination to the whole Codex/Claude tree and writes `aborted` (V for U). That the host's job kill sends a catchable signal is P. | Direct reuse (already) | V/P | BR-100, BR-101 |
| 28 | Claude write profile: `acceptEdits`, fixed tool surface, shell sandbox, no MCP/skills/Agent, deny `git commit`/`push`/nested `claude` | `A/SKILL.md:117-138`; `A/d&p:49-110`; `A/scripts/relay.mjs:527-536,588-591` | `FR-ref/host-codex.md:24` | Reused directly | Unacknowledged in F's text. A Claude child **cannot invoke skills** (`--disable-slash-commands`), so `factory-review/SKILL.md:36` "Use `factory-quality`" works only if the brief gives the file path. Gates that need network may fail under the shell sandbox (`A/wtb:82-86`). | Integrate (one clause each) | V/P | BR-025, BR-071 |
| 29 | Claude read-only plan mode and the three-valued `readOnlyViolation` tripwire | `A/SKILL.md:140-146`; `A/r&l:46-49`; `A/scripts/relay.mjs:893-903,979-985`; `test/relay/read-only-tripwire.mjs` | `FR-ref/host-codex.md:28` (no shell, so save the diff to files) | Partially reused | F never reads `readOnlyViolation`. `true` should be a hard warning and `null` unknown. Recommended by `g5.md:70` (R). | Integrate (one clause) | V | BR-071, BR-086 |
| 30 | `--dangerously-skip-permissions` | `A/SKILL.md:148-151` | absent | Restricted | Needs the human's acceptance. | Justified exclusion | V | — |
| 31 | `--max-turns`, `--max-budget-usd`, `--autocompact` | `A/SKILL.md:67-68`; `A/d&p:37-39` | absent | Not used | Turn and budget caps are artificial stops. `--autocompact` is unproven in U (README.md:298). | Justified exclusion | V | BR-055, BR-030 |
| 32 | Review existing-test edits **before** trusting gates; an unbriefed test edit is a contract change | `C/r&l:8-19`; `A/r&l:6-15` | `factory-quality/SKILL.md:31` ("A test is never weakened or skipped") | Weakened | F states the rule but not the order or the contract-change classification. | Replace custom text (by path) | V | BR-060 (R), BR-071 |
| 33 | Re-run gates yourself; the self-report is a claim | `C/r&l:21-26`; `C/SKILL.md:99-106` | `FR-ref/execute.md:15` ("its report is not evidence") | Duplicated | Equivalent and short. | Justified (keep) | V | BR-071 |
| 34 | Change-type verification: migration round-trip, dangling references, regenerated output, stateful behaviour | `C/r&l:28-33`; `A/r&l:23-28` | `FR-ref/execute.md:25` (start entry points) | Partially reused | No migration round-trip or regeneration check. | Integrate (by path) | V | — |
| 35 | Inspect the complete tree: `git diff --cached` and untracked files | `A/r&l:30-44`; `C/r&l:89-94` | `FR-ref/execute.md:15` ("Read its diff"). **[astf-244]** compares the main checkout's `git status` | Partially reused | Plain `git diff` misses staged changes and untracked contents. | Integrate (by path) | V | BR-053 |
| 36 | Hold the diff against the brief: scope creep, shortfall, quiet judgement calls | `C/r&l:35-45`; `A/r&l:51-58` | `factory-quality/SKILL.md:29`; `FR-ref/execute.md:21` | Duplicated | — | Replace custom text | V | — |
| 37 | Implementer sweep for generated-code defects | `C/r&l:47-78`; `A/r&l:60-76` | `factory-quality/SKILL.md:20-31` | Duplicated | Near-identical. U also covers tests that assert internals, near-duplicate tests, and hidden network or filesystem assumptions. `factory-quality` also serves reviewers outside delegation, so keep it standalone. | Justified (keep; optionally cite U) | V | BR-060 (R) |
| 38 | Commit boundary: the orchestrator commits | `C/r&l:80-86`; `A/r&l:102-105`; `C/d&p:231-235` | `FR-ref/host-claude.md:13`; `FR-ref/execute.md:21,27` | Duplicated | Consistent. F adds an independent review **after** the commit, on the committed head. | Justified (keep) | V | BR-071, BR-086 |
| 39 | Surface, don't absorb; stop for scope changes | `C/r&l:115-126`; `C/SKILL.md:132-139` | `factory-run/SKILL.md:44,68`; `FR-ref/plan.md:27-31`; `factory-review/SKILL.md:46` | Overridden | F asks the owner only about decisions only the owner can make, and proceeds on engineering. This is compatible. | Justified (F orchestration) | V | BR-007, OD-23 |
| 40 | Read-only adversarial second opinion: agreed points, contested points with both positions, "defend or concede" | `C/SKILL.md:122-130` | `FR-ref/plan.md:19`; `factory-review/SKILL.md:56` (**[astf-244]** expands the debate) | Duplicated | U's format suits F's evidence debate. | Integrate (cite the format) | V | BR-036, BR-078, OD-09 |
| 42 | Carry decided constraints into later briefs | `C/mtq:21-27` | absent (the record holds decisions) | Not used | Relevant when a task builds on an unmerged branch (`FR-ref/parallel.md:9`). | Integrate (by path) | V | BR-031 |
| 43 | Progress file with a "Needs your eyes" section | `C/mtq:29-43`; `A/mtq:35` | `FR-ref/continuity.md:7-31`; `FR-ref/night.md:36-42` | Duplicated | F's record is richer. | Justified (F) | V | BR-100, BR-102 |
| 44 | End-of-queue coherence check | `C/mtq:45-54`; `A/mtq:47` | per-task PR and CI (`FR-ref/deliver.md:7-13`); rebase onto the new base (`FR-ref/parallel.md:11`) | Overridden | There is no wave-level combined check after several merges (P). | Justified exclusion (owner question if waves share a release) | V/P | BR-043 |
| 45 | `delegate-setup` discovery of CLIs, versions, auth, models and usage | `S/SKILL.md:21,55`; `S/scripts/discover.mjs` | `cli.mjs:359-360` | Not used | Could give BR-028 fallback evidence about which providers are authenticated. I ran it on 16 Dec (§7.2). It reports installed, auth and models, not fit, quota or cost. | Integrate (optional read-only snapshot at intake, §7.4 iii) | V | BR-028, BR-029, BR-024 |
| 46 | Lanes and fleet config: global or project file, project trust hash, per-orchestrator `agents` fleets via `DELEGATE_ORCHESTRATOR`; no fallback | `S/references/schema.md:8-99`; `S/scripts/lane.mjs:90-95`; `S/SKILL.md:131-153,215-226`; `test/relay/delegate-setup.mjs` (smoke green) | `FR-ref/routing.md:5-11` (own table plus "owner's model rules") | Not used | Lanes are static maps that the user approves before they are written. F routes per role at run time. An owner's lane config could be read as "owner's model rules" (P). A wrong implementer fails loudly, with no remap. | Integrate as optional owner input only (`config.mjs load`, §7.4 i); never write lanes; owner Q1 and Q3 in §7.5 | V | BR-024, BR-025, BR-029, OD-07, OD-04, OD-23 |
| 47 | Delegation economics: bounded work to cheap CLIs, sensitive work to strong ones | `S/SKILL.md:131-153` | `FR-ref/routing.md:11,15` | Not used | Compatible with F's routing. It is a wording source for the cost policy in §7.4 (iv–v). | Replace custom text (cite the section) | V | BR-030 |
| 48 | Multi-agent breadth: 21 implementers, one `delegate-relay.result.v1` contract | `S/scripts/implementers.mjs:48-473`; README.md:73-95 | `THIRD_PARTY.md:7` (Codex and Claude only) | Restricted | This is the ready path for adding an agent without rebuilding the cycle. | Justified exclusion now | V | BR-005, BR-029, OD-08 |
| 49 | openai-codex plugin as an optional backend | `C/SKILL.md:141-156`; `C/d&p:221-229` | `scripts/handover.sh:79-89` (`codex-companion.mjs transfer`) | Not used | U does not use transcript `transfer` at all. | Justified | V | BR-028, OD-43 |
| 50 | Relay contract tests (smoke, parity, timeout, abort, orphan, tripwire, preflight) | `U/test/relay/*.mjs`; `U/test/relay-parity.mjs`; CONTRIBUTING.md:73-87 | `tests/install.test.sh:46,66-73` (pin and rollback only); `.github/workflows/test.yml:26-33 (relay `--help` at `:31-32`)` (installs the vendor clones, runs both relays' `--help`, and runs the security-audit skill's own tests) | Partially reused | CI proves the relays start, and nothing else. F re-runs none of U's relay contracts when the pin moves, although CI already runs the other vendor's own tests (`test.yml:33`). I ran `node test/relay-parity.mjs` (exit 0) and `node test/relay-smoke.mjs --only codex,claude,delegate-setup` ("relay smoke: all green"). | Integrate (run U smoke in the vendor clone on a pin change) | V | OD-31, BR-136 |
| 51 | Pin by tag | README.md:170-171 | `cli.mjs:16-18,188-232` (pin by commit, atomic move, refuses a dirty clone) | Overridden | Pinning by commit is stricter. | Justified | V | — |
| 52 | Per-implementer capability registry: dials, whether read-only exists, sandbox modes, auth/model/usage probes | `S/scripts/implementers.mjs:17-47` (shape), `:48-473`; README.md:73-95 (read-only strength per CLI) | `FR-ref/routing.md:5-9`; `FR-ref/host-codex.md:28` | Not used | Mechanical capabilities only. No strengths, no image input, web or subagents: Codex web and subagents are relay flags (`C/scripts/relay.mjs:220-222`), not registry entries. The Codex relay has no image-input flag (`:215-234`). | Integrate (as input to a profile's "Tools", §7.4 ii) | V | BR-024, BR-029 |
| 53 | Mandatory per-lane **Basis** label: `your answer` / `usage data` / `repo` / `my opinion` / `schema requirement`, split when parts differ | `S/SKILL.md:169-174`; `S/references/setup-dialogue.md:72-88` | `FR-ref/routing.md:23` (records job, provider, model; no reason) | Not used | F records *what* was chosen, not *why*. A basis makes a choice auditable and keeps opinion apart from evidence. | Integrate (a basis in the record and in profiles, §7.4 ii, v) | V | BR-024, BR-121 |
| 54 | Usage scan (`--usage`): session counts and last-used time, directory metadata only | `S/scripts/discover.mjs:406-445`; `setup-dialogue.md:47-70` | absent | Not used | Activity is not quota or fit (`setup-dialogue.md:55-63`). It reveals usage patterns. | Justified exclusion (only with owner consent) | V | BR-030, BR-121 |
| 55 | "Discovery reports capability, never task fit"; never invent model ids; an unanswered question shrinks the map | `S/SKILL.md:42,86,118-120` | `FR-ref/routing.md:11` (owner rules); `docs/USAGE.md:95` | Not used | Directly useful wording for profiles: unknown capabilities stay unknown rather than filled from priors. | Replace custom text (cite by path or quote) | V | BR-024, BR-032 |
| 56 | Responsibility matching, availability at dispatch, fallback, cost signals | **absent in U**: no matching (`S/SKILL.md:215-217`), fail-closed and no fallback (`S/scripts/lane.mjs:74-95`), cost not visible (`S/SKILL.md:137-138`) | `FR-ref/routing.md:3,13-21` (judgment, escalate, fallback) | Not used | U lacks them, so F must own them as native instructions. | Justified (F, §7.4 v) | V | BR-024, BR-028, BR-030 |

---

## 4. Findings

### 4.1 What the 14 Dec assessment overlooked

**Agree**

**Disagree**

**Overlooked, and now covered here:**
- the four references as a whole (rows 5–16, 25, 32–44)
- the Keychain false negative (row 4)
- re-passing network and sandbox on resume (row 20)
- subagent flags and the idle hang (row 18)
- `events.jsonl` recovery (row 16)
- tests-first review (row 32)
- staged and untracked inspection (row 35)
- premises freeze (row 9)
- the Claude child having no skills (row 28)
- U's contract tests (row 50)


### 4.2 Interference findings

- **Upstream asymmetry.** The Claude relay prevents the equivalent with `--disable-slash-commands` (`A/scripts/relay.mjs:591`). The Codex relay has no flag that disables skills. Whether `--ignore-user-config` would stop it is unverified.
- **Risk** (P): a worker or reviewer applies lead rules (claims, record, delivery).
- **Action:** owner question. Do not change the marker unasked: it is BR/guard-related, per `FR-ref/execute.md:15`.

**I3. The Claude child has no skills, no Agent tool and no MCP; read-only also has no shell**

- `factory-review/SKILL.md:36` ("Use `factory-quality`") and `:38` ("read with `git show` and `git diff`") cannot be followed as written by a `claude-delegate` reviewer.
- `FR-ref/host-codex.md:28` covers the diff, but not `factory-quality`. The brief must name the `factory-quality` file path. (V/P)

**I4. The opt-in trigger.** See row 2; already resolved on **[astf-244]**.

**I5. The Keychain false negative.** See row 4.

**I6. Rework**
- On main there is no exact-session rework (row 25), so a re-review risks a fresh reviewer that lacks the first reviewer's context.
- **[astf-244]** fixes this for reviewers. Writable worker rework through `--session` remains unstated; it must re-pass `--sandbox workspace-write --network-access` (row 20).

**I7. Commit order is not interference.** U says review, then commit. F says the lead checks the worker diff, commits, and then an independent review runs on the committed head (`FR-ref/execute.md:15,27`). These are compatible.

**I8. Concurrent writers in one worktree** blur `touchedFiles` (row 8). (P)

**I9. Timeout**
- F never sets `--timeout`, which is consistent with BR-055 and AC-139-07.
- U documents a 50-minute silent idle after a failed subagent spawn (`C/d&p:92-94`). F's health check can only inspect processes, and silence proves nothing to it.
- **Owner question:** is a relay watchdog an artificial stop (BR-055), or process recovery (BR-100, which keeps subprocess recovery automatic)?


### 4.3 Replace-by-path opportunities

These keep F's own constraints; cite **sections**, not whole files.

- **`FR-ref/host-claude.md:13`:** replace the relay notes with `~/.factory/vendor/delegate-skills/skills/codex-delegate/references/dispatch-and-poll.md`, sections "The result", "Waiting for completion", "When a run misbehaves", "Network access" (resume rule) and "Recovering lost work". Keep "never `danger-full-access`" and "name the files it owns".
- **`FR-ref/host-codex.md:24,28`:** cite `claude-delegate/SKILL.md` "Prerequisites" (Keychain), `references/writing-the-brief.md` "Know what Claude loads" and `references/review-and-land.md` "Inspect the complete tree" (the `readOnlyViolation` semantics).
- **`FR-ref/execute.md:15`, worker brief and worker-diff review:** cite `writing-the-brief.md` "The shape that works" and "Premises freeze at dispatch", and `review-and-land.md` "Check the tests before trusting the gates", "The commit boundary" (inspect staged and untracked first) and "Reworking". Keep the `factory-run worker:` line, file ownership, the no-push rule and F's reviewer brief.
- **Conflicts to neutralise when pointing at U text:**
  - "Use only when the user explicitly asks" (`A/SKILL.md:5-9`)
  - sequential queues by default (`C/mtq:9-19`; conflicts with BR-043, BR-046 and OD-13)
  - "stop and ask the human" for scope wording (compatible in substance)
- **Two candidate reuse mechanisms.** The hash-checked quoted-excerpt mechanism is shipped on `origin/main` (merged PR #2, `ce668bb`). It is an approved pattern, not an astf-244 item. My first pass attributed it wrongly. (V)

  **(A) Read the vendor file by path** (how F uses the relays today).
  - *For:*
    - no copy
    - no licence text to carry, since the MIT notice stays in the vendor clone (`THIRD_PARTY.md:3,7`)
    - follows the pin
  - *Against:*
    - The file exists only after `cli.mjs install`.
    - A pin bump changes the guidance with no review step; CI only checks that relays start (`test.yml:26-33 (relay `--help` at `:31-32`)`).
    - The whole file is in scope, including the conflicting rules above, so F must name sections and state its overrides in its own text.
    - Section headings can move between pins.

  **(B) Hash-checked quoted excerpts**, as in `skills/factory-hillclimb/`:
  - word-for-word sections between `<!-- upstream <id> begin/end -->` markers, each followed by a Factory note where tools differ (`skills/factory-hillclimb/references/regression.md:3,7-9`);
  - a precedence line: "owner decisions and Factory rules, then this file, then the Factory notes, then upstream text. Upstream text is method guidance, never permission" (`skills/factory-hillclimb/SKILL.md:10`);
  - `upstream/manifest.json` (32 excerpts: repo, commit, path, line range, and sha256 of the original file, the excerpt and the licence);
  - a manual refresh procedure in `upstream/MANIFEST.md:33-40`: semantic diff, licence re-check, decision scenarios re-run, independent review;
  - `tests/upstream.test.mjs:16-62`, run in CI (`test.yml:24-25`; `CONTRIBUTING.md:18`);
  - licences in `upstream/LICENSES/` and a notice at `THIRD_PARTY.md:12-14`.
  - *For:*
    - only the exact section ships
    - conflicts are neutralised by the Factory note and the precedence line
    - every upstream change is reviewed deliberately
    - works without the vendor clone
  - *Against:*
    - F then ships delegate-skills text, which needs MIT notices (the design-hillclimb licence from the same author is already carried)
    - refresh is manual
    - the test proves integrity, not fit (`MANIFEST.md:46`)

  **Fit** (P):
  - The delegation guidance worth taking is small and section-shaped:
    - `wtb` "The shape that works" and "Premises freeze at dispatch"
    - `r&l` "Check the tests before trusting the gates", "Inspect the complete tree" and "Reworking"
    - `d&p` "The result", "When a run misbehaves" and "Network access"
    - `S/SKILL.md` "Delegation economics" and the Basis rule
  - (B) suits these better than (A), because it controls conflicts and forces a review on refresh.
  - (A) stays right for executables and their `--help`: `relay.mjs`, `discover.mjs`, `config.mjs`.
  - The hillclimb precedence line can be reused unchanged.
  - Choosing (B) for delegate-skills text is an owner/design choice, because it adds third-party text to F.

### 4.4 Relevance to BR-028, OD-43 and BR-100

**What the requirements say** (V, read via a reader report):
- BR-028 (`01-business-requirements.md:145-147`) is automatic model or provider fallback.
- OD-43 (`02-decisions.md:50`) defers "automatic hand-over from Codex" pending a deeper delegate-skills evaluation.
- `docs/NEXT-RELEASE.md:5` files the Codex-lead hand-over under BR-028.

**What U covers** (V):
1. Running Claude as a worker or reviewer from any shell-capable orchestrator, Codex explicitly included. `A/SKILL.md:18-23,36-40` names Codex's sandbox.
2. Continuing a Claude session (`--session` → `claude --resume`) and a Codex thread (`--session` → `codex exec resume`).
3. Process lifecycle: an outcome file for every status, abort and timeout tree kill, the orphan-stdio fix.
4. Distinct `*_unavailable` / `failed` / `timeout` / `aborted` statuses that worker-level fallback (BR-028 within a run, `FR-ref/routing.md:19`) can branch on.

**What U does not cover** (V):
1. Orchestrator failover, or detecting a failure of the lead's own provider (U has no hooks).
2. Moving a Codex conversation into Claude. U has no counterpart to `codex-companion transfer`, which `scripts/handover.sh:88` uses in the Claude→Codex direction.
3. Ownership locks or a single-lead guarantee (`docs/NEXT-RELEASE.md:6`).
4. Any fallback or retry (`S/scripts/lane.mjs:90-95`).
5. Proof that Codex works as an orchestrator. README.md:484-485 and `C/SKILL.md:25-26` say "designed-for but unproven".

**The Claude relay cannot host a Claude lead** (V for the profile, P for the consequence). The child:
- has skills and slash commands disabled, so `/factory-run` cannot run;
- has no Agent tool, so it has no workers;
- has no MCP;
- is denied `git commit`, `git push` and nested `claude` (`A/scripts/relay.mjs:527-536,588-591`; `A/SKILL.md:117-132`);
- is never run with `--bg` (`A/d&p:70-71`).

So a Codex→Claude lead hand-over would need a raw `claude` launch outside the relay.

**`handover.sh` duplicates nothing in U** (V):
- Its transfer, `mkdir` ownership, StopFailure trigger and stop checks are F-specific.
- Its launch, `codex exec --approve-for-me -c … resume` (`scripts/handover.sh:105-106`), overlaps conceptually with `codex-delegate --session <thread> --sandbox workspace-write --network-access`. That would add `result.json`, tree kill and stderr capture.
- But the relay has no approval passthrough: its flags are at `C/scripts/relay.mjs:215-234,470-475`. `--approve-for-me` is required for `.git` writes (`FR-ref/host-codex.md:16`), and the relay blocks while handover must detach. Keeping the script is justified.

**BR-100** (`01-business-requirements.md:443-445`) keeps recovery of subagents and processes automatic. U's lifecycle handling (row 27) already serves that at the worker level. U offers nothing for lead recovery, which OD-40 and OD-44 leave manual.

### 4.5 Keep vs duplicated

**F orchestration to keep** (U does not provide it, by design: "a loop, not an engine"; the relay "never commits"):
- classification (`FR-ref/intake.md:24-33`)
- plan approval and delegation (`FR-ref/plan.md:21-31`)
- the session record, lead, stop and resume (`FR-ref/continuity.md`)
- claims (`FR-ref/parallel.md:15`)
- hand-over ownership (`scripts/handover.sh`)
- delivery modes (`FR-ref/deliver.md`)
- blind independent review with a legitimacy check (`factory-review`)
- the health cron (`FR-ref/health.md:10-18`)
- Night Mode

**Duplicated delegation capability:**
- the brief discipline
- waiting for and reading results
- review of the worker diff
- the commit boundary
- the defect sweep
- rework
- queue bookkeeping

These are the candidates for the replace-by-path list in 4.3. No recommendation here changes a BR or OD. Where U conflicts with one, it is marked as an owner question:
- I9: the watchdog
- row 23: `--no-project-doc`
- row 44: wave coherence
- row 46: honouring lanes

---


---

## 6. What I did not read or verify

**Upstream:**
- I did not read the bodies of `relay.mjs` line by line. I read the help text, flag parsing, lane, result, read-only and deny-rule sections, and spot-checked line numbers.
- In the second pass I read **all of `delegate-setup` myself**: `SKILL.md`, `references/schema.md`, `references/setup-dialogue.md`, and `scripts/config.mjs`, `discover.mjs`, `implementers.mjs` and `lane.mjs`.
- `test/relay/{read-only-tripwire,preflight,timeout-*,orphan-stdio,abort}.mjs` and `test/relay/delegate-setup.mjs` were read by a reader agent. I spot-checked lines and ran the smoke and parity tests (green).
- `test/relay/codex.mjs` and `claude.mjs` were skimmed by the reader only.
- `A/mtq` was read at heading level only; the line refs are headings.
- README.md: I read lines 40-99, 280-319 and 470-494 myself; the rest via the reader.
- AGENTS.md, CONTRIBUTING.md and `docs/plans/relay-core-dedup.md`: via the reader only.
- The other 19 relays were characterised by the reader only.
- Upstream side branches were not inspected.

**Factory:**
- I read every file named in the brief except these:
  - `factory-quality/references/*`
  - `factory-vapt`
  - `docs/*.md`, which were checked through the reader and grep
  - `tests/platform.test.mjs` and `tests/handover.test.sh`, which were grep-only for delegate/relay
- **Second pass:**
  - I read these myself: BR-005–007, BR-022–032, BR-073, BR-100, BR-121 and BR-139; FR-024–028, FR-073, FR-100, FR-121 and FR-139; AC-024–031, AC-073, AC-100 and AC-139; and all of `02-decisions.md`.
  - From `d3c6e57`: `docs/USAGE.md:87-95`, `docs/DESIGN-DECISIONS.md`, `.github/workflows/test.yml:22-33`, and `skills/factory-hillclimb/{SKILL.md:10, upstream/MANIFEST.md, upstream/manifest.json (structure), references/regression.md:1-9}`.
  - `tests/upstream.test.mjs`.
  - The astf-244 committed `routing.md`, `intake.md` and `health.md`.
  - I did not read the `factory-hillclimb` references in full; that is another worker's report (`hillclimb.md`).


**Not tested:**
- No live relay dispatch except the one read-only Codex cross-check.
- No Windows checks.

---

## 7. Capability-based model routing (owner request)

**Scope.** ZadLoop's fleet is used only to illustrate the target behaviour:
- lanes, each a provider + model + effort with a free-text responsibility;
- responsibilities that overlap;
- a ready/unavailable state per lane;
- an optional default;
- a new model is just a new lane.

Nothing below reads, imports or depends on ZadLoop. This serves **existing approved routing requirements**. It is not a new objective.

**Hard constraints applied throughout:**
- no routing engine or scoring code;
- no fixed provider or model assignment;
- no quotas;
- no timeouts or turn caps;
- no per-dispatch owner question;
- owner model rules and run provider limits win;
- BR-073 reviewer independence is kept.

### 7.1 Requirements each capability serves (V, read myself)

| Capability | Approved requirements served |
|---|---|
| (a) configurable capability profiles | **BR-024** "اختيار الموديل لكل Agent أو Subagent حسب مسؤوليته **وقدراته** والتصنيف" (`01-business-requirements.md:129-131`; FR-024 `03-…:88-91`; AC-024 `04-…:35`). The approved text already names *capabilities*. Also BR-029 (`:149-151`) and BR-031 (`:157-159`). |
| (b) best available model per task by nature, complexity, risk and required capability | BR-024; BR-022 (`:121-123`); BR-026 (`:137-139`, reclassification updates models); BR-027 (`:141-143`); OD-07 (`02-decisions.md:14`) |
| (c) weigh availability and cost without lowering quality | **BR-030** (governing, `:153-155`); BR-028 (`:145-147`); BR-121 / FR-121 "عرض … الموديلات إذا توافرت بسهولة" and "لا يخترع قياسات غير متاحة ولا يفرض نظام تتبع خاص" (`03-…:438-441`); OD-34 "Token Analytics" row (`02-decisions.md:67`) |
| (d) overlapping capabilities, no permanent roles | **BR-025** "دون أدوار دائمة أو نسب مفروضة" (`:133-135`; AC-025 `04-…:36`); OD-08 (`02-…:15`); BR-073 (`:333-335`); BR-005 (`:49-51`) |
| (e) adapt to new models without editing the workflow | **BR-029** (`:149-151`; AC-029 `04-…:40`: "دورة التنفيذ الأساسية لا تحتاج إعادة تصميم"); BR-005; OD-04 (`02-…:11`) |
| (f) select and fall back autonomously | **BR-028** / FR-028 (`03-…:108-111`) / AC-028 (`04-…:39`); BR-020 (`:111-113`); OD-11 (`02-…:18`); BR-100 and OD-40 (`02-…:47`): provider fallback stays automatic; BR-139 (`:605-607`) |

**Limits from the same documents:**
- OD-23 and BR-007: no engine.
- BR-006 and OD-04: native-first.
- OD-18 and BR-032: no arbitrary numeric limits.
- BR-139: "لا … Watchdog مفروض".
- `02-decisions.md:72`: the requirements do not impose "جدول أسماء موديلات", so the current table is a design choice.
- `docs/USAGE.md:89` (at `d3c6e57`): "There is no configuration file", and `:95` "Which models do what: your own or your project's rules; otherwise routing.md".

### 7.2 What upstream already provides (V; all of `delegate-setup` read in this pass)

| | Status | Evidence and gaps |
|---|---|---|
| (a) profiles | **Partly** | **Provided:** the registry records mechanical capabilities per implementer: supported dials, whether a read-only mode exists, sandbox modes, and auth, model and usage probes (`S/scripts/implementers.mjs:17-47` shape; e.g. claude `:49-67`, codex `:82-112`). README.md:73-95 tabulates read-only strength per CLI.<br>**Missing:** strengths and weaknesses, suitability, image input, web search, subagents. Codex `--web-search` and `--subagent-*` are relay flags, not registry capabilities (`C/scripts/relay.mjs:220-222`).<br>**By design:** "Discovery reports capability, never task fit" (`S/SKILL.md:86`).<br>**A lane cannot carry a responsibility:** a lane is only `implementer` + allowed dials, and any other field fails validation (`S/scripts/config.mjs:193-201`; `schema.md:32-33`). A lane's *name* is the only semantic hook ("Name them after the work", `S/SKILL.md:158-159`; `setup-dialogue.md:17`). The mandatory Basis (`S/SKILL.md:169-174`) is shown at setup but not stored. |
| (b) pick per task | **Not provided** | The orchestrator reads the lane's implementer and loads that skill (`S/SKILL.md:215-217`). There is no matching of a task to a lane. |
| (c) availability and cost | **Partly, at setup time only** | `discover.mjs` reports installed, version, auth (`true`/`false`/`null`) and models (`:461-489`). `--usage` adds session counts and last use from directory metadata only (`:406-445`). There is delegation-economics guidance (`S/SKILL.md:131-153`) and a burn/spare interview question (`setup-dialogue.md:18`).<br>**Explicitly unobservable:** "Discovery cannot see plans, limits, or per-run cost" (`S/SKILL.md:137-138`). At dispatch, only the relay's version preflight and the outcome exist. |
| (d) overlap, no permanent roles | **Conflicts in shape** | Each lane binds exactly one implementer (`schema.md:32`; `S/SKILL.md:37`), and a mismatch fails with no remap (`lane.mjs:90-95`). Per-seat `agents` fleets (`schema.md:35-92`) map work by orchestrator. Used as the *only* routing source, lanes would be standing role assignments, which BR-025 rules out. |
| (e) new models | **Partly** | A new model in a known implementer only needs an edited `model` dial, written after explicit approval (`S/SKILL.md:40`). A new implementer needs a new relay and registry entry upstream; relays still hard-code their key (`implementers.mjs:5` "Relays will share this in Phase 2"). |
| (f) autonomous select and fallback | **Not provided** | No fallback or retry anywhere. A missing lane, untrusted project lane, wrong implementer or unknown selector all exit 2 (`lane.mjs:74-95`; `config.mjs:519-541`). The approval before a write is a *setup-time* step, not per dispatch, so it is compatible with (f). The relay skills' opt-in trigger (`A/SKILL.md:5-9`) is already overridden on astf-244 (row 2). |


The cursor result shows a small upstream defect: model output from a non-shared probe is parsed without `stripAnsi` (`discover.mjs:373-375`). Treat model lists as hints.

**Missing upstream:**
- responsibility matching
- fallback
- availability checks at dispatch
- cost signals
- strengths and weaknesses
- tool capabilities

**Conflicts with F:**
- The user approves before lanes are written.
- A lane binds one implementer.
- The relay skills are opt-in.
- The lane `timeout` dial is a relay watchdog.

### 7.3 Factory today

At `origin/main` = `d3c6e57`, `routing.md` is unchanged since `bd8f3e9`. The astf-244 committed state is head `efc48c3`, and `routing.md` there comes from `7b64bc9`.

| | Status | Evidence |
|---|---|---|
| (a) | **Partly** | `FR-ref/routing.md:5-9`: Light/Standard/Strong, Claude `haiku/sonnet/opus`, Codex "configured model" at low/medium/high effort. Capability facts sit in host files: `host-codex.md:28` (Claude read-only has no shell) and `host-claude.md:3` (Agent with explicit model). Owner profiles are only "owner's model rules" (`routing.md:11`), which USAGE.md:95 places in the owner's or project's own rules. No tool capabilities, although visual review needs a model that compares images (`factory-quality/references/visual.md:7-8`; `factory-review/SKILL.md:18`). |
| (b) | **Partly** | Per worker, by responsibility and classification (`routing.md:3`). Classification is `intake.md:24-33`; reclassification adjusts model choice (`:33`). "By fit" (`routing.md:11`); astf-244 `routing.md:13` says "by fit, context and capability". No required-capability matching. |
| (c) | **Partly** | "Never save tokens by dropping coverage, security or quality" (`routing.md:15`). Tokens are reported where measured (`deliver.md:59`). No availability check before dispatch: a failure is the signal (`routing.md:19`). |
| (d) | **Partly on main; provided in text on astf-244** | Main `routing.md:11`: "Both providers can plan, implement, test, review and fix … no quotas". astf-244 `routing.md:11-13`: owner rules apply "within each provider" and "Leading a run gives neither provider a standing role". Within a provider, the table still pins one model per role. |
| (e) | **Partly** | Claude aliases follow new versions, and Codex "configured model" follows Codex's config. Owner rules can name any model (USAGE.md:95). A new *provider* needs edits to `routing.md`, the host files and a relay integration. |
| (f) | **Mostly** | Fallback is autonomous (`routing.md:17-19`). astf-244 `routing.md:21` retries at each health check and returns waiting work. Escalation is `routing.md:15`. Engineering choices belong to the lead (`factory-run/SKILL.md:44` at `d3c6e57`). No per-dispatch owner question exists. Reviewer: the other provider where possible, with same-provider fallback recorded (`factory-review/SKILL.md:26`). |

### 7.4 Recommended approach

The lead keeps choosing by judgment, as now. Only *what it reads* changes:
- an optional owner-maintained model description;
- the owner's delegate-skills fleet, if one exists;
- a discovery snapshot.

Everything else stays in `routing.md`.

**(i) The owner's delegate-setup fleet as owner input (Integrate, read-only).**
- When this command reports `globalPresent`, or `projectPresent` with `projectTrusted: true`, read the `claude` and `codex` lanes as owner's model rules:

  ```
  node ~/.factory/vendor/delegate-skills/skills/delegate-setup/scripts/config.mjs load --cwd <main-checkout>
  ```
  - Lane name = kind of work.
  - `model`/`effort` = the owner's choice for it.
  - `readOnly` lanes = a reviewer preference.
- Ignore:
  - untrusted project lanes, which follow U's own fail-closed rule (`lane.mjs:85-89`);
  - lanes for implementers F does not integrate (say so);
  - the `timeout` dial, unless the owner confirms it (Q3).
- Honour a lane as a *preference within availability*, never as an exclusive role (BR-025; astf-244 `routing.md:11`).
- Keep dispatching with explicit `--model`/`--effort`, which win over lanes anyway (`C/d&p:37`). `--lane` adds nothing F needs.
- Cost: one read-only command and no F file.
- Limit: lanes cannot express strengths, tools, overlap or cost.

**(ii) An optional owner profile.** Two options:

**(ii-a) No new file.**
- The owner writes profiles in their own instruction files, which F already obeys (USAGE.md:95). There is zero new surface.
- But it is per host: Codex does not read `~/.claude/CLAUDE.md`.

**(ii-b) One optional Markdown file that both hosts read.**
- Location:
  - user level: `~/.agentic-dev-factory/models.md`, beside `install.json`, which intake already reads (`intake.md:3`);
  - optional local override: `<main-checkout>/.factory/models.md`, which is git-excluded and per checkout.
- Markdown, not JSON: the model reads it, nothing parses it, and there is no validator (OD-23). JSON would only be justified if a script consumed it, and none should.
- It contradicts USAGE.md:89 "There is no configuration file", so it is an owner decision (Q2).

**Recommendation:** (ii-b) only if the owner wants profiles at all; otherwise (ii-a).

**Schema outline.** One section per entry. Everything is optional except the heading and `How`. There are no numeric scores, weights or quotas (OD-18):

```markdown
- How: provider + invocation path (Claude Agent `model` alias | codex relay `--model/--effort` | native subagent)
- Good at: free text; overlap with other entries is expected
- Avoid / weak at: free text
- Tools: image input, shell in worker, read-only mode, web search, subagents (yes / no / unknown, per invocation path)
- Cost: owner's words (e.g. "subscription, use freely" / "metered, keep for strong work")
- Basis: owner experience | measured run <date> | vendor docs | opinion   ·   Reviewed: <date>

Default: <entry> | "routing.md table"
```

- The `Basis` field reuses `S/SKILL.md:169-174`.
- The "unknown stays unknown" rule reuses `S/SKILL.md:86,118-120`.

**A tool fact worth recording now:**
- The Codex relay has no image-input flag (`C/scripts/relay.mjs:215-234`), so a relay-dispatched Codex reviewer cannot be handed screenshots *as images*. Whether its own tools can view image files is unverified.
- The Claude relay read-only profile exposes `Read` (`A/SKILL.md:140`), which in Claude Code can read images (P).

**(iii) A discovery snapshot (Integrate, optional).**
- At intake, run the vendor `discover.mjs` once, without `--usage`. Write the installed, auth and model facts into the session record.
- Re-run it when a provider fails, and at the health check that retries a waiting provider (astf-244 `routing.md:21`).
- Caveats:
  - `authenticated: null` means unknown.
  - Claude reports a false `false` inside Codex's sandbox (`setup-dialogue.md:96-99`; `A/SKILL.md:36-40`).
  - Model lists show what exists, not fit or quota.
  - Probes may contact the CLI's service (`discover.mjs:15`).
  - The cursor parsing defect above.
- It informs availability; it decides nothing.

**(iv) Availability and cost: honest signals only.**

| When | What is observable |
|---|---|
| Before dispatch | installed binary and version; auth state, with the caveats; model catalogue (codex cache, claude aliases); the owner's declared cost class |
| After a run | relay `status`, `exitCode`, `stderrTail` (rate limit, auth and model errors show here); Claude relay `usage`, `totalCostUsd` and `numTurns` (`A/d&p:166`); for the lead itself, the StopFailure classes `rate_limit\|billing_error\|…` (`factory-run/SKILL.md:36`) |
| Never | remaining quota, plan limits, per-model price, future availability (`S/SKILL.md:137-138`; `setup-dialogue.md:18`) |

- Codex relay `result.json` has no token or cost field (`C/d&p:131-146`). Its event stream may have one; unverified.
- So:
  - cost = the owner-declared class;
  - availability = the snapshot plus failure;
  - report tokens or cost only where a tool reported them (FR-121).
- `--usage` is not needed: activity is not quota (`setup-dialogue.md:55-63`), and it exposes usage patterns. Run it only with consent (Q4).

**(v) Choosing and falling back autonomously.** Wording intent for `routing.md`; this is judgment written down, not code.
1. For each worker, state the job's nature, complexity, risk and required tools, from the classification (`intake.md:24-33`).
2. The candidates are the available entries from owner rules, the profile or the fleet, within this run's provider limits (`intake.md:10`). With no profile, the built-in table is the candidate list.
3. Pick an entry whose stated strengths and tools cover the job. Among equals, prefer the one the owner's cost note says to use first. Never pick a weaker one for complex or sensitive work (BR-030). For review, prefer an entry from the provider that did not implement (`factory-review` "Who reviews"; BR-073).
4. If nothing covers the job and there is no default, use the built-in table. Do not ask the owner (BR-020, OD-11).
5. On failure, try the next covering entry, then the other provider, then the table. If nothing is suitable, apply the existing Fallback: save, continue, retry at the health check.
6. Record per worker: the job; the entry chosen; the **basis** (which profile line, owner rule, lane or table); the availability evidence; any escalation or fallback. This extends `routing.md:23`.

**(vi) What stays in `routing.md` as native instructions:**
- the per-worker principle
- the built-in Light/Standard/Strong table, as the default when no profile exists
- owner rules and provider limits win
- no standing roles (astf-244)
- Escalate, Fallback and Record

Add one paragraph that names where profiles and a fleet may come from, plus the six steps above. Host files keep the invocation mechanics; a profile's `How` points to them.

**Upstream reused** (by path or quoted, §4.3):
- `discover.mjs`
- `config.mjs load`
- the Basis rule
- "capability, never task fit"
- the delegation-economics wording

**Not reused:**
- lane writes
- `--lane` dispatch
- `agents` fleets and `DELEGATE_ORCHESTRATOR`
- the usage scan

### 7.5 Owner questions and risks

**Questions:**

**Q1.** Should an existing delegate-skills lane count as "owner's model rules"? A lane binds a kind of work to one implementer, so honouring it strictly could recreate standing roles (BR-025). Proposed: honour it as a preference within availability.

**Q2.** A new optional `models.md`, or keep profiles in the owner's instruction files? The new file changes a documented design (`docs/USAGE.md:89`).

**Q3.** A lane's `timeout` dial: honour it (the owner set it) or ignore it (BR-139 "no watchdog imposed"; BR-055)? This is the same question as I9.

**Q4.** May the usage scan run? It reads metadata only, but reveals usage patterns.

**Risks:**
- **Self-declared strengths are claims.** Require `Basis` and `Reviewed`. When outcomes contradict a profile, the lead reports it and never edits the owner's file.
- **Stale profiles.** An id missing from the discovery snapshot, or a failed dispatch, triggers fallback and a report. Aliases age better than pinned ids.
- **Privacy.** Profiles and snapshots stay in user config or the git-excluded `.factory/`. No `--usage` by default.
- **Cost data is unavailable.** Cost stays owner-declared and is never estimated (FR-121).
- **The Claude auth false negative under Codex's sandbox** can mark Claude unavailable by mistake. Confirm by dispatching, or check outside the sandbox.
- **ZadLoop** is illustration only. Nothing reads its configuration, and none of its model names appear in F.
