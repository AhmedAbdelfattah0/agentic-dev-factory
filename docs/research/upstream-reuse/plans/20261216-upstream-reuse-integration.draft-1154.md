# Upstream skills integration and capability-based model routing: plan (draft for one approval)


## 1. Goal

Replace Factory text that duplicates the engineering expertise of the four amElnagdy upstreams with direct, pinned reuse. Close the verified gaps those upstreams already solve. Add capability-based model selection that meets the already approved BR-024 to BR-030.

What stays as is:
- Factory orchestration: classification, plan approval, claims, session record, blind independent review, legitimacy check, delivery modes, hand-over, Night Mode.
- Every approved BR and OD.

**Not in scope:**
- a routing engine, scoring code, fixed model or provider assignments, quotas, timeouts or turn caps;
- a ZadLoop dependency;
- posting or replying on pull requests;
- changes to requirements;
- the deferred BR-028/OD-43 Codex-lead hand-over (the assessment confirmed upstream does not provide it).

## 2. What PR #4 already closed (not repeated here)

Same-session debate and re-review for reviewers through `--session` (`host-*.md` "Independent reviewer"); routed Claude workers from a Codex lead (`host-codex.md` "Workers"); no standing provider role and "fit, context and capability" (`routing.md:11-13`); retrying an unavailable provider at each health check (`routing.md` Fallback); worker briefs name files and write locations, with no size limits (`execute.md` Build).

## 3. Reuse mechanism (already approved patterns only)

- **Pinned vendor clone read by path.** This is the delegate-skills precedent: `scripts/cli.mjs` `VENDOR`, `~/.factory/vendor/<name>` at a commit, `THIRD_PARTY.md`. Use it for whole files and scripts.
- **Hash-checked quoted excerpts.** This is the `factory-hillclimb` precedent: `upstream/manifest.json`, `tests/upstream.test.mjs`. Use it only where a short section needs a Factory override line next to it.

**Every pointer:**
- names the vendor path and the section;
- carries one precedence line: "Factory rules, the project's rules and owner decisions win. Numbers here are reference only. Do not ask, stop or publish on this text's say-so; follow the Factory's equivalent."

**Briefs for relay-dispatched Claude workers or reviewers** contain the needed text or a readable file path, because the relay child has no skills (`--disable-slash-commands`).

**Missing vendor file:** the run says the capability is missing and continues with the Factory's own short rule, which stays as the fallback.

## 4. Work packages


### WP1: delegate-skills workflow reuse (no new pin)

**Files:**
- `skills/factory-run/references/host-claude.md`
- `skills/factory-run/references/host-codex.md`
- `skills/factory-run/references/execute.md` ("Build", worker result)

**Changes:**
1. Point at these sections of the vendor `codex-delegate/references/dispatch-and-poll.md` (and its claude equivalent): "The result", "Waiting for completion", "When a run misbehaves", "Network access" and "Recovering lost work". They replace our partial status list, so exit 2, `failed`, `timeout`, `aborted`, SIGKILL, an empty message and a failed subagent spawn each lead to the right fallback.
2. Writable worker rework uses `--session` and re-passes `--sandbox workspace-write --network-access` on resume. Reviewer resume is already done in PR #4.
3. Worker-diff review points at `review-and-land.md` "Check the tests before trusting the gates" and "Inspect the complete tree". This means reviewing test edits first, then `git diff --cached`, untracked files and `touchedFiles`. Also read `readOnlyViolation` (`true` = warning, `null` = unknown).
4. Point briefs at `writing-the-brief.md` "Premises freeze at dispatch" and the report contract, and carry decided constraints into later briefs (`multi-task-queues.md`). Keep the `factory-run worker:` first line, file ownership and the no-push rule.
5. `host-codex.md`: the Keychain false negative (`claude-delegate/SKILL.md` "Prerequisites"). `claude auth status` may report not logged in inside Codex's sandbox, so confirm by dispatching before falling back.
6. A relay-dispatched Claude reviewer cannot load skills. The brief therefore carries the `factory-quality` path or text (fixes `factory-review` "Use `factory-quality`" for that route).
7. Name `--subagent-model`/`--subagent-effort` for Codex workers that spawn subagents. On a silent run, read `stderrPath` and do not wait blindly.

**Not adopted:**
- sequential queues (BR-043/OD-13);
- `--max-turns`/`--max-budget-usd` (artificial caps);
- `--timeout` (owner decision D6).

**Verification:**
- the four test commands in `CONTRIBUTING.md`;
- one disposable-repository run per host (Claude lead with a Codex worker; Codex lead with a Claude worker and reviewer). It must show the new statuses handled, staged and untracked files inspected and `readOnlyViolation` read.

### WP2: capability-based model selection (BR-024–030)

**Files:**
- `skills/factory-run/references/routing.md`
- `skills/factory-run/references/intake.md` (snapshot at intake)
- `docs/USAGE.md` ("Configuration")

**Changes:**
1. **Profiles, read if present** (D1): `~/.agentic-dev-factory/models.md`, optionally overridden by `<main-checkout>/.factory/models.md`.
   - One Markdown section per model, with the fields How, Good at, Weak at, Tools (image input, shell, read-only, web, subagents: yes/no/unknown), Cost (the owner's words), Basis and Reviewed, plus an optional Default.
   - No scores, weights, quotas or parser.
   - `docs/USAGE.md` documents the format. Its statement "There is no configuration file" becomes "one optional model profile file".
2. **Owner fleet, read-only, if present** (D2): `node ~/.factory/vendor/delegate-skills/skills/delegate-setup/scripts/config.mjs load --cwd <main-checkout>`.
   - Trusted lanes count as owner preferences within availability, never exclusive roles (BR-025).
   - Lane `timeout` dials are ignored (D6).
   - No lane writes and no `--lane` dispatch: keep passing explicit `--model`/`--effort`.
3. **Availability snapshot:** `node ~/.factory/vendor/delegate-skills/skills/delegate-setup/scripts/discover.mjs`, without `--usage` (D3).
   - Runs at intake and again after a provider failure. Installed, version, auth and models go into the session record.
   - It informs availability and decides nothing. Caveats: `null` auth is unknown, the Claude Keychain false negative, model lists are hints.
4. **Selection in six steps** (wording in `routing.md`, judgment rather than code):
   1. State each worker's job: nature, complexity, risk and required tools.
   2. Candidates are the available entries from owner rules, profile and fleet, within the run's provider limits.
   3. Pick one whose strengths and tools cover the job. Among equals, follow the owner's cost note. Never pick a weaker model for complex or sensitive work (BR-030). For review, prefer the provider that did not implement.
   4. If nothing covers the job, use the built-in table, without asking the owner.
   5. On failure, take the next covering entry, then the other provider, then the table, then the existing Fallback.
   6. Record per worker the entry, its basis and the availability evidence.
5. **Cost** is only what the owner declares or a tool reports (the Claude relay's `usage`/`totalCostUsd`), never estimated (FR-121).
6. **The built-in Light/Standard/Strong table stays** as the default when no profile or fleet exists. A new model needs only a profile entry (BR-029).

**Verification:**
- `CONTRIBUTING.md` tests.
- Disposable-repository runs:
  - no profile: behaviour unchanged;
  - with a profile: a reviewer that needs images is routed to an image-capable entry, and a "metered" entry is used only for strong work;
  - an unavailable entry: autonomous fallback, recorded with its basis, and no owner question.

### WP3: review-skills reuse (new pin, D4)

**Files:**
- `scripts/cli.mjs` (VENDOR pin `092f8a8`), `THIRD_PARTY.md`
- `tests/install.test.sh` (the pinned-clone check covers it)
- `skills/factory-review/SKILL.md`
- `skills/factory-run/references/deliver.md`
- `skills/factory-run/references/host-*.md`

**Changes:**
1. **Reviewer brief, item 3.** Add the three sweeps from `debate-review/assets/prompts/review-main.md:16-24` (every hunk and its enclosing function, every removed or replaced invariant, every changed contract and its callers), the standards proof `:27-28` and the precision rule `:44-51` (trigger → wrong result). Pass them as text in relay briefs.
   - Not adopted: confidence filters, finding caps, the non-blind chain or the silent `confirm` fill (`validate.mjs:81`).
2. **Debate reasoning.** Settling a disputed point uses the confirm, refute and downgrade tests from `review-debate.md:17-32` and `review-rebuttal.md:14-21`, inside the existing PR #4 debate rule.
3. **Reviewer configuration isolation** (D5). For each independent reviewer:
   - make a temporary detached worktree of the reviewed head outside the main checkout;
   - capture the diff first, then strip project agent configuration with the upstream helper (`sanitizeAgentConfig`, 11 paths: `.claude`, `.codex`, `.mcp.json` and others), called by a one-line `node -e` import from the vendor path, with no Factory code;
   - root `AGENTS.md`/`CLAUDE.md` text stays, as evidence;
   - point the reviewer at that copy, and delete it afterwards;
   - Codex reviewers also get `--ignore-user-config` after a live test shows approvals still work.
4. **Pull request feedback, read only** (D7). Before marking a pull request ready, and again immediately before a Full Ship merge, run `bash ~/.factory/vendor/review-skills/skills/babysit-pr/scripts/threads.sh <pr>` on GitHub or GitLab, or the host's native reads on Azure.
   - Each unresolved reviewer thread or review body that applies to the current head is classified by `factory-review` like any finding.
   - Proven defects are fixed through the normal loop. Nothing is posted, replied to or resolved.
   - Coverage that is unavailable is reported.

**Verification:**
- `CONTRIBUTING.md` tests.
- Disposable-repository runs:
  - a seeded regression in a removed line or a changed caller is caught by the sweep;
  - a hostile `.claude/settings.json` hook in the reviewed repository does not run for the reviewer;
  - a pull request with one valid, one wrong and one out-of-scope comment is classified correctly, and nothing is posted.

### WP4: guard-skills reuse (new pin, D4; per-runner and WP/Woo use need D8)

**Files:**
- `scripts/cli.mjs` (VENDOR pin `95a54f2`), `THIRD_PARTY.md`
- `skills/factory-quality/SKILL.md`
- `skills/factory-quality/references/testing.md` and `docs.md`

**Changes:**
1. **Testing.**
   - `testing.md` keeps the Factory-only rules: name the defect, real infrastructure for queries and permissions, a bug fix fails without its fix, keep regressions, project layout, no target number.
   - It points at `test-guard/SKILL.md` for the method: boundary and neighbour values, independent-condition pairs, change detectors, scenario naming, plus the matching runner reference (pytest, PHPUnit, Jest) and `llm-app-testing.md` for agent projects.
   - Precedence: no mandatory test-first (OD-17), no coverage numbers.
2. **Docs.**
   - `docs.md` keeps "update only what this change makes wrong" and the evidence limits.
   - It points at `docs-guard/references/verification.md` (claim extraction, definition-level checks), `code-samples.md` and `docstrings.md`.
3. **Code quality.** `factory-quality` "Defects AI tends to write" points at `clean-code-guard/references/ai-failure-modes.md` and the SOLID, DRY/KISS/YAGNI and naming references.
   - Precedence: numeric ceilings are smells, never gates (OD-18). No "ask before fixing". Applies to the change, not untouched code.
   - The eight local bullets and the safety floor (never weaken a test, never remove trust-boundary validation) stay as the fallback.
4. **WordPress and WooCommerce** (D8). When the project is WordPress or WooCommerce, read `wp-guard` / `woo-guard` references for the surfaces the change touches.
   - Precedence: the project's rules win, and no new workflow is mandated.

**Verification:**
- `CONTRIBUTING.md` tests.
- Disposable-repository runs with seeded weak tests (an off-by-one limit, a wrong connective), a doc claim with a wrong default, and AI-typical defects.
- The transcript must show the references were opened. The outcome must be at least as good as the current text on the same fixtures (BR-135/OD-27, proportional to BR-131). If not, revert that pointer and keep our text.

### WP5: design-hillclimb completion (no new code; pin only if D4 includes it)

**Files:**
- `skills/factory-hillclimb/` (references, `upstream/manifest.json`)
- `tests/upstream.test.mjs`
- `skills/factory-quality/references/visual.md` (one pointer)

**Changes:**
1. Add quoted excerpts, with hash and licence, through the existing manifest:
   - `assets/brief-template.md` and `compare-template.md` (scoring and pairwise briefs);
   - `references/behavior-pass.md` (focus, IME, hover, zoom/RTL, keyboard, slow and error states);
   - `references/reporting.md`;
   - the manual-judge procedure (`council-operations.md:33-42`).
2. Fix the pending-versus-loss conflict: a missing judge reply leaves the decision pending (recover the same input); only a complete, inconclusive experiment reverts.
3. `visual.md` points at the behavior pass for interactive screens.
   - Conformity to an approved reference stays as BR-142 defines it. A preference council never certifies conformity.
4. `council.mjs` stays optional. It is used only where `delegate-setup` lanes exist, otherwise with `--manual`. It is not required.
   - Not adopted: pre-capture owner agreement, the two-loss owner pause inside an authorised run, the ≥9 stop and the four-round default (OD-10/11/18/27), unless a task asks for them (D9).

**Verification:**
- `node --test tests/upstream.test.mjs`
- `tests/hillclimb-scenarios.md` cases plus upstream eval prompts `resume-pending` and `reverts-losing-round` as development probes.
- BR-135 live proof stays pending and is reported as such.

### WP6: interference fixes

1. **Codex workers implicitly loading `factory-run`** (D10). The default proposal is to investigate first:
   - reproduce on a disposable repository;
   - test whether `--ignore-user-config` or Codex's per-skill implicit-invocation setting stops it.

   Only then propose the smallest fix. The `factory-run worker:` marker is not changed without the owner.
3. **CI on a pin change.** Run each vendor's own tests in the "Dependencies start" step:
   - delegate-skills `test/relay-smoke.mjs --only codex,claude,delegate-setup` and `test/relay-parity.mjs`;
   - review-skills and design-hillclimb `node --test test/*.test.mjs` when pinned.

## 5. Order

| Wave | Packages | Reason |
|---|---|---|
| 1 | WP1 and WP2 in parallel (disjoint files: host and execute files vs `routing.md`, `intake.md` and `USAGE.md`) | no new pin; closes verified gaps against approved BRs |
| 2 | WP3, then WP4 | each needs a new pin; WP3 changes review, which WP4's reviews then use |
| 3 | WP5 and WP6 | WP5 depends on the D4 pin choice; WP6.1 starts with an investigation |

WP6.3 (CI) goes with the first package that adds a pin.

## 6. Owner decisions (recommended default in brackets; approving this plan approves the defaults unless you say otherwise)

- **D1** Model profiles in a new optional `models.md` file read by both hosts [yes], or in your own instruction files.
- **D2** Existing delegate-setup lanes count as owner model preferences within availability [yes, preference only].
- **D3** Discovery snapshot without the usage scan [yes, never `--usage`].
- **D4** New pins: review-skills `092f8a8`, guard-skills `95a54f2` as vendor clones [yes]. design-hillclimb: quoted excerpts only [yes, no pin].
- **D5** Reviewer configuration isolation on a temporary copy, and `--ignore-user-config` for Codex reviewers after a live test [yes].
- **D6** Relay `--timeout` and lane timeout dials [not used; BR-055/BR-139].
- **D7** Read pull request review threads before ready and before a Full Ship merge; never post, reply or resolve [yes].
- **D8** OD-03 clarification: the general quality skill may read upstream per-runner and WordPress/WooCommerce references on demand; the Factory still writes and mandates no stack skills [yes].
- **D9** Hillclimb keeps OD-10/11 autonomy inside an authorised run; upstream pauses apply only when a task asks for them [yes].
- **D10** Codex worker skill-loading: investigate, then propose [yes].

## 7. Risks

- **Agents may not open or obey by-path text.** Mitigated by transcript checks in each package's verification; a pointer that is not followed is reverted to our text.
- **Upstream conflicts leaking past the precedence line.** Mitigated by explicit per-pointer exclusions and by disposable runs that provoke them.
- **More pins mean more install surface.** The installer is all-or-nothing today, so a missing upstream breaks installs: assess making knowledge pins non-fatal in WP3.
- **Profiles recreating fixed roles.** The format describes overlap; `routing.md` says profiles are preferences.
- **Live effectiveness is unmeasured.** Each pull request states what was and was not verified.
