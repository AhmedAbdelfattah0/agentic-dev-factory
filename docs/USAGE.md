# Usage

## Install, update, uninstall

```bash
scripts/install.sh              # link the skills and fetch the two pinned projects
git pull && scripts/install.sh  # update
scripts/install.sh --uninstall  # remove the links
scripts/install.sh --home DIR   # only to test the installer: at run time the skills look in your real home
```

Skills are symlinks into `~/.claude/skills` and `~/.agents/skills`, so keep this clone where it is. The installer changes nothing if a name is already taken. Pinned clones stay in `~/.factory/vendor` after uninstall; delete them yourself.

If an update changes a pinned commit, the installer stops and names the old clone. Delete that folder under `~/.factory/vendor` (after checking you have no changes in it) and run the installer again.

## Claude Code

```text
/factory-run <request>
```

After resuming a session, invoke `factory-run` again. The skill registers its own hooks: it denies the `EnterWorktree` tool (which would prompt you mid-run) and checks before a turn ends that the run is not being abandoned. The check uses a small model on your account. The end-of-turn check covers the turn that invoked the skill; later turns rely on a scheduled check the run creates.

The skill also registers the failure hook that can hand the run, with its conversation, to Codex (see the warning in the README).

Unattended background run, with the experimental hand-over to Codex also registered in settings. That it triggers on any turn has not been demonstrated:

```bash
claude --bg --settings /path/to/skills-first-factory/settings/factory-hooks.json '/factory-run <request>'
```

Hand-over needs the Codex CLI and the Codex plugin for Claude Code. See the limits in the README.

## Codex

Codex protects `.git` and has network off in its default sandbox, so start it with both handled while keeping the sandbox:

```bash
codex --approve-for-me -c sandbox_workspace_write.network_access=true
codex exec --approve-for-me -c sandbox_workspace_write.network_access=true '$factory-run <request>'
```

Do not use `danger-full-access`.

## Configuration

There is no configuration file. The Factory follows what it finds:

| To control | Say it in |
|---|---|
| Delivery mode, scope, concurrency, stop time | the request |
| Build, test and release commands, branch rules, what may deploy | your project's `CLAUDE.md` / `AGENTS.md`, CI and docs |
| Which models do what | your own or your project's rules; otherwise [routing.md](../skills/factory-run/references/routing.md) |
| Tracker and pull requests | whatever your agent already has: `gh`, an MCP server, or Markdown task files |

Production deployment happens only if your release policy allows it for an agent.

## What a run writes

In your project: branches, worktrees beside the checkout, pull requests, and `.factory/` (session records, claims, notes, reports), which it excludes from Git. `.factory/` can contain details of your work; do not publish it.

## Stopping

Tell any session on the run to stop. It writes a stop marker that other sessions and the hand-over respect.
