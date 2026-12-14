# Skills-first Factory

Skills that take software work from a request to delivery, using Claude Code, Codex or both: one task, a wave of tasks or a sprint. It reads the project's own rules, plans when the work needs it, implements in separate worktrees, runs the project's checks, gets an independent review, opens a pull request where the project has them, gets required CI passing where configured, delivers in the mode you chose and reports what it did and did not verify.

No engine, server or workflow language: a few Skills, one installer and one small hand-over script.

> **Work in progress.** Not yet at v1.0.0. It has delivered real changes, but several behaviours are not accepted yet. Read [current limits](#current-limits) before trusting it with anything that matters. It edits code, pushes branches and, in Full Ship, merges and deploys.

## Delivery modes

- **Manual Merge:** a reviewed pull request with its CI passing. You merge.
- **Full Ship:** merged, delivered as your project's release policy allows, ticket closed once delivery is verified.

## Requirements

- macOS (the only system tested), Git 2.31 or later, Node.js, Bash
- [Claude Code](https://docs.claude.com/en/docs/claude-code) and/or [Codex CLI](https://github.com/openai/codex), signed in with your own account. Usage is billed by those providers. One is enough; with both, review can cross providers.
- Node.js 18 or later for the delegate relay
- your project's own tools, for example `gh` for GitHub

## Install

```bash
git clone https://github.com/a-abdelfatah/skills-first-factory.git
cd skills-first-factory
scripts/install.sh
```

> **Your project material can reach both providers.** With Claude Code and Codex both installed, planning, implementation and review send tickets, project instructions, code, diffs and screenshots to the other provider as normal operation. In addition, `factory-run` registers a failure hook: with the Codex plugin for Claude Code installed, a provider or account error during an active run transfers the whole Claude conversation to Codex (OpenAI). Removing that plugin stops the transfer only, not the normal sharing. Do not use the Factory on work that must stay with one provider unless the other one is not installed, or its use is prohibited and reliably enforced.

Then, in a session inside your project:

```text
Claude Code:  /factory-run <prompt | ticket | task file>
Codex:        $factory-run <prompt | ticket | task file>
```

## Examples

```text
/factory-run Add a --json flag to the export command. Manual Merge.
/factory-run #128 Full Ship
/factory-run tasks/T1.md tasks/T2.md, at most two at a time
/factory-run --night the open bugs labelled "ready", until 07:00, Manual Merge
```

More in [docs/USAGE.md](docs/USAGE.md): updating, uninstalling, configuration, Codex setup and unattended runs.

## Skills

| Skill | Does |
|---|---|
| `factory-run` | the whole run |
| `factory-review` | independent review against requirements, with each finding checked before anything is fixed |
| `factory-quality` | code, test, documentation, security and visual-verification guidance |
| `factory-vapt` | attacks a disposable running instance to prove security behaviour |
| `factory-security-audit` | Cloudflare's audit skill (third party); installed under this name, some hosts show its own name, `security-audit` |

All except `factory-run` can be used on their own.

## Current limits

- Hand-over of a failed Claude lead to Codex was shown once, with a simulated trigger. It is not shown to fire after the first turn of an ordinary session, and there is none from a Codex lead.
- A crashed interactive lead is resumed by you.
- Not yet accepted: recovery scenarios, a full real sprint, unattended Night Mode over several waves, visual verification of UI changes, Azure Boards and GitHub Issues intake.
- Linux is untested; Windows is not supported.

Status by scenario: [docs/ACCEPTANCE.md](docs/ACCEPTANCE.md).

## Documentation

- [Usage](docs/USAGE.md) · [Architecture](docs/ARCHITECTURE.md) · [Design decisions](docs/DESIGN-DECISIONS.md) · [Acceptance](docs/ACCEPTANCE.md) · [Requirements](docs/requirements/README.md)
- [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Third-party](THIRD_PARTY.md)

## License

[MIT](LICENSE).
