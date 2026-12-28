# Agentic Dev Factory

**Hand your coding agent a ticket. Get back a reviewed pull request, or a shipped change.**

Agentic Dev Factory is a small set of Skills for [Claude Code](https://docs.claude.com/en/docs/claude-code) and [Codex CLI](https://github.com/openai/codex) that takes software work from request to delivery: one task, a wave of tasks or a sprint. It is built skills-first: no engine, server or workflow language, only instructions your agent loads, one installer and one small hand-over script.

> **Beta.** The latest published release is [v0.1.0-beta.9](https://github.com/AhmedAbdelfattah0/agentic-dev-factory/releases/tag/v0.1.0-beta.9), a pre-release: it is not v1 acceptance. Merging to `main` does not update a managed installation. Read [current limits](#current-limits) first: the Factory edits code, pushes branches and, in Full Ship, merges and deploys.

## Quick start

```bash
curl -fsSL https://raw.githubusercontent.com/AhmedAbdelfattah0/agentic-dev-factory/main/install.sh | bash
```

Then, in a session inside your project:

```text
Claude Code:  /factory-run <prompt | ticket | task file>
Codex:        $factory-run <prompt | ticket | task file>
```

```text
/factory-run Add a --json flag to the export command. Manual Merge.
/factory-run #128 Full Ship
/factory-run tasks/T1.md tasks/T2.md, at most two at a time
/factory-run --night the open bugs labelled "ready", until 07:00, Manual Merge
```

> **Your project material can reach both providers.** With Claude Code and Codex both installed, planning, implementation and review send tickets, project instructions, code, diffs and screenshots to the other provider as normal operation. In addition, `factory-run` registers a failure hook: with the Codex plugin for Claude Code installed, a provider or account error during an active run transfers the whole Claude conversation to Codex (OpenAI). Removing that plugin, or telling the run not to use Codex, stops the transfer; only removing it is enforced outside the run, and neither stops normal sharing if you allow it. Do not use the Factory on work that must stay with one provider unless the other one is not installed, or its use is prohibited and reliably enforced.

## What a run does

```mermaid
flowchart LR
  A[Request] --> B[Understand and classify]
  B --> C[Plan, only if needed]
  C --> D[Implement in a worktree]
  D --> E[Project checks]
  E --> F[Independent review]
  F --> G[Pull request and CI]
  G --> H[Deliver and report]
```

- **Reads your project.** Commands, rules, CI and release policy come from the repository, not from a Factory config file.
- **Asks only what it must.** It checks recorded decisions first. It asks for one strategic approval when needed, never engineering sign-off. Unresolved choices hold up only dependent work.
- **Reviews independently.** Across providers when both are installed; two reviewers for sensitive or complex work, their findings settled by a separate adjudicator; each finding is checked before anything is changed. After a second review round, further repair needs a root cause analysis of the process and covers blockers only; valid non-blockers become linked follow-ups. These two review rules, new in v0.1.0-beta.7, have not yet been shown on a real run.
- **Checks security** when a change has security impact, including attacks on a disposable instance.
- **Runs tasks in parallel** in separate worktrees, with sessions coordinating through plain files. In Full Ship, a merged task still occupies a slot until delivery, unless parked.
- **Improves measured outcomes when useful.** The optional Hillclimb skill compares changes against a baseline, checks for regressions and keeps only verified gains.
- **Reports honestly** what was verified and what was not.

## Modes

| Mode | Result |
|---|---|
| **Manual Merge** | a reviewed pull request with its CI passing; you merge |
| **Full Ship** | merged, delivered as your release policy allows, ticket closed only when delivery and every acceptance criterion are verified |
| **Night Mode** (`--night`) | unattended within your scope; your decisions are parked. Delegation replaces only routine strategy approval within already approved requirements, scope and architecture. |

## Install

Needs Git, Node.js 18 or later, at least one of Claude Code or Codex signed in with your own account (usage is billed by the provider), and your project's own tools, for example `gh`.

**One line**, macOS and Linux (installs the latest release into `~/.agentic-dev-factory`). On Windows use `npx` or a clone:

```bash
curl -fsSL https://raw.githubusercontent.com/AhmedAbdelfattah0/agentic-dev-factory/main/install.sh | bash
curl -fsSL https://raw.githubusercontent.com/AhmedAbdelfattah0/agentic-dev-factory/main/install.sh | bash -s -- --agent claude   # or codex
```

**npx**, from GitHub (uses a managed release checkout):

```bash
npx github:AhmedAbdelfattah0/agentic-dev-factory list
npx github:AhmedAbdelfattah0/agentic-dev-factory install
```

**Git clone**, linked to your working copy, so your edits apply immediately. Unlike a managed release install, a clone of `main` includes unreleased changes:

```bash
git clone https://github.com/AhmedAbdelfattah0/agentic-dev-factory.git
cd agentic-dev-factory
node scripts/cli.mjs install
```

The installer links Factory skills (directory junctions on Windows) without taking over existing names. Install and update can also back up and refresh verified older copies of `claude-delegate` and `codex-delegate` and their skills lock entries. Nothing updates by itself. Updating, rollback and restoration: [docs/USAGE.md](docs/USAGE.md).

## Supported agents and platforms

| Agent | |
|---|---|
| Claude Code | lead, worker and reviewer |
| Codex CLI | lead (less proven), worker and reviewer |
| One provider only | works; review is then same-provider |

| Platform | Installer and supporting scripts | A full Factory run |
|---|---|---|
| macOS | tested | used for the pilot runs |
| Linux | supported, tested in CI | not tried |
| Windows (native) | supported, tested in CI (Windows Server 2025) | not tried |
| WSL | supported, tested inside WSL2 (Ubuntu 24.04) | not tried |

On Windows:

- Install with `npx` or a clone. The skill folders are linked with directory junctions, so no administrator rights or Developer Mode are needed.
- Install [Git for Windows](https://git-scm.com/download/win). Agents run many commands in Git Bash, and the delegate relays' examples assume it.
- Automatic hand-over of the lead to Codex is **not** supported. Everything else does not depend on it. After a provider error Claude Code may show a harmless hook error for it.
- `v0.1.0-beta.2` is the first version that runs on Windows; you cannot roll back below it there.
- Claude Code's shell sandbox is not available natively, as the delegate relay documents.
- In WSL, install inside WSL: it has its own home and skill folders, separate from the Windows profile.

## Skills

| Skill | Does |
|---|---|
| `factory-run` | the whole run |
| `factory-review` | independent review against requirements |
| `factory-quality` | code, test, documentation, security and visual-verification guidance |
| `factory-vapt` | attacks a disposable running instance to prove security behaviour |
| `factory-hillclimb` | measured, iterative improvement that keeps only proven gains, built from quoted open-source methods |
| `factory-security-audit` | Cloudflare's audit skill (third party); some hosts show its own name, `security-audit` |

All except `factory-run` can be used on their own. `factory-hillclimb` is first published in v0.1.0-beta.6.

### Hillclimb

Use it when an improvement can be measured, such as faster CI or reduced token use. It is not a mandatory step for ordinary bug fixes or a goal already met. Agree on the metric, smallest worthwhile gain, baseline, budget and guards before experimenting. The skill measures each candidate, reverts unproven changes and reports the confirmed result or why it stopped.

See [Hillclimb usage](docs/USAGE.md#hillclimb) and the [upstream methods and licences](skills/factory-hillclimb/upstream/MANIFEST.md).

## Current limits

- Hand-over of a failed Claude lead to Codex was shown once, with a simulated trigger. The hand-over hook also fired on a later turn of a headless session with an injected provider error.
- The skill's hooks persist across later turns of the same session (measured headless), but not after a resume until the skill is invoked again; interactive and `--bg` sessions are untested.
- If a handed-over Codex exits with the run unfinished, the originating session may report a verified exit if it has coverage. To return the lead, verify the named Codex process is no longer running (stop it if necessary), remove the run's `.handover` directory, then reopen the Claude session and invoke `/factory-run` again. This does not lift a Stop or Pause. See [Claude Code usage](docs/USAGE.md#claude-code).
- A Codex-led run has no automatic hand-over.
- Hand-over can choose an older installed Codex plugin once a version number reaches two digits (for example 1.0.9 over 1.0.10).
- A crashed interactive lead is resumed by you.
- Visual verification of UI changes has passed in toy runs, and been seen once on a pilot ticket.
- One real sprint has been run (on v0.1.0-beta.4). It delivered or accounted for every ticket but broke several written rules; v0.1.0-beta.5 corrects the wording and has not yet completed a real sprint.
- After the v0.1.0-beta.5 release candidate, the instructions were corrected for root cause analysis (RCA), planning debate, review debate and targeted re-review, multi-provider work, removal of quantitative restrictions, checking before asking the owner, periodic status, Night-Mode-only plan pre-authorisation, active refresh and provider return, workspace protection, project discovery, parallel workers and existing-defect tracking. None of these corrections has yet been shown on a real run.
- v0.1.0-beta.6 adds the v1 instructions: quality, contracts and data, actual verification, reliability, experimentation and measurement (A–E); independent delivery, cleanup at last use and verified tracker state; evidence of mandatory skill work with recovery scoped to the actual blocker; and adaptive delivery units. They were checked with local tests, independent reviews and synthetic or toy runs only. The [real-world acceptance plan](docs/requirements/06-real-world-acceptance.md) has not been run.
- v0.1.0-beta.7 changes the instructions for review, planning, delivery, owner updates, Pause and Stop, routing, session-record lookup and security evidence, and the hand-over script's Stop handling. They were checked with local tests, independent reviews and synthetic or toy runs only. In those checks a Claude lead still edited without retrieving the applicable design guidance, and the owner-update fix has not been shown on a real run.
- v0.1.0-beta.8 keeps the owner's decisions apart from the lead's technical detail, and keeps an approved criterion's wording when the owner accepts an exception. It was checked with independent reviews and synthetic runs only. The lead can still record a technical item as the owner's exception and, on Codex, ask about a technical choice it should make itself.
- v0.1.0-beta.9 requires an independent review before a code conflict resolution is pushed, even when you tell the lead to carry on alone. It was checked with independent reviews and synthetic runs with small conflicts and a simulated forge only.
- Instructions are larger than in v0.1.0-beta.6 and use more of the agent's context; no speed, token or cost saving is claimed.
- v0.1.0-beta.7 adds [safe Pause and explicit Resume](docs/USAGE.md#pausing-stopping-and-resuming). After confirmation the code is optional; if supplied it must match the current stop. Earlier Claude Code trials accepted code-free Resume in the same and a new conversation, but [cross-session safeguards remain unverified](docs/ACCEPTANCE.md).
- Hillclimb has source-parity tests, test-install evidence and decision-scenario checks. A live optimisation has not yet demonstrated an improvement (BR-135 remains pending).
- Azure Boards and GitHub Issues intake, recovery and Night Mode were shown on small projects only.
- Platform support means installation and supporting scripts; no agent run has been tried on Windows, Linux or WSL. Automatic hand-over is not supported on Windows.
- No full run has been verified on a machine without the author's own agent rules and plugins.

Status by scenario: [docs/ACCEPTANCE.md](docs/ACCEPTANCE.md). `v1.0.0` is reserved for final acceptance.

## Documentation

[Real-world acceptance plan](docs/requirements/06-real-world-acceptance.md) — evaluator only, not results.

[Usage](docs/USAGE.md) · [Architecture](docs/ARCHITECTURE.md) · [Design decisions](docs/DESIGN-DECISIONS.md) · [Acceptance](docs/ACCEPTANCE.md) · [Requirements](docs/requirements/README.md) · [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Third-party](THIRD_PARTY.md)

## License

[MIT](LICENSE).
