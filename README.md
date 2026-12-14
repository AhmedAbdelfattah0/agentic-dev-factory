# Factory

Skills that take software work to delivery, from Claude Code or Codex: a task, a wave or a sprint. You choose Manual Merge (a reviewed pull request with green CI, you merge) or Full Ship (merged, delivered as the project's release policy allows, ticket closed).

## Install

Needs Git, Node, Claude Code and/or Codex (logged in), and your project's own tools (for example `gh`).

```bash
scripts/install.sh              # link the skills; fetch the two pinned repositories
scripts/install.sh --uninstall  # remove the links
```

The links point into this repository and into `~/.factory/vendor`, so keep both in place. `--home DIR` installs somewhere else.

Pinned: [delegate-skills](https://github.com/amElnagdy/delegate-skills) and Cloudflare's [security-audit-skill](https://github.com/cloudflare/security-audit-skill), linked as `factory-security-audit`.

## Use

In a session inside your project:

```text
Claude Code:  /factory-run <prompt | ticket | task file>
Codex:        $factory-run <prompt | ticket | task file>
```

After resuming a session, invoke `factory-run` again. `factory-review`, `factory-quality`, `factory-vapt` and `factory-security-audit` can also be used on their own.

## Night Mode

```text
/factory-run --night [scope/priorities] [until <time or condition>] [Full Ship|Manual Merge]
```

For unattended work, started only by you. Inside the scope you give, the Factory goes ahead on engineering plans without waiting, picks the next tickets by priority, parks what only you can decide, and leaves one report. The delegation ends with that run; all quality, security, review and delivery rules still apply. Rules: `skills/factory-run/references/night.md`. Written, not yet proven.

## Current limits

Hand-over of the lead to Codex is proven once with a simulated trigger; it is not proven to fire after the first turn of an ordinary session, and there is none from a Codex lead. A crashed interactive lead is resumed by you. Recovery cases, a real sprint and visual verification are not yet accepted.

Acceptance status: `tests/ACCEPTANCE-MATRIX.md` and `tests/scenarios.md`.
