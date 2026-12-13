# Factory

Skills that take one software task to a reviewed pull request with green CI, from Claude Code or Codex. You merge.

## Install

Needs Git, Node, Claude Code and/or Codex (logged in), and your project's own tools (for example `gh`).

```bash
scripts/install.sh              # link the skills; fetch delegate-skills at a pinned commit
scripts/install.sh --uninstall  # remove the links
```

The links point into this repository, so keep it in place. `--home DIR` installs somewhere else.

## Use

In a session inside your project:

```text
Claude Code:  /factory-run <prompt | ticket | task file>
Codex:        $factory-run <prompt | ticket | task file>
```

After resuming a session, invoke `factory-run` again. `factory-review` and `factory-quality` can also be used on their own.

## Current limits

One task at a time, Manual Merge only, one reviewer. No Full Ship, security-audit integration, parallel sprint runs or provider hand-over yet. Codex as lead is not proven: its sandbox blocks Git writes without your approval.

Acceptance status: `tests/scenarios.md`.
