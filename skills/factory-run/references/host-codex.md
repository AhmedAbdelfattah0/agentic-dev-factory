# Codex as lead

This path has not been proven end to end. Report what failed rather than working around a protection.

## Sandbox

Observed with Codex CLI 0.177.3, `codex sandbox -P :workspace` on macOS: writing `.factory/` worked; committing and writing `.git/info/exclude` were refused. Creating branches and worktrees writes to `.git` too.

So request the owner's approval (escalation) for the Git and network commands that need it, through the normal approval mechanism. Never use `danger-full-access` or turn approvals off. If approval cannot be given (for example a non-interactive run), save the work, say which step is blocked and set the run to waiting for owner.

## Workers

Use Codex's native subagents when available. Claude workers, if Claude is installed: `~/.factory/vendor/delegate-skills/skills/claude-delegate` (read its SKILL.md and `--help`). It needs network access and permission to write its own session files.

## Independent reviewer

1. Claude, through the `claude-delegate` relay in its read-only mode. That mode has no shell, so save the diff (`git diff <base>...<head>`) and your check results to files the reviewer can read, and name them in the brief.
2. If unavailable, a fresh Codex session: the `codex-delegate` relay with `--read-only`, or a new native subagent without this conversation. Record it as `same-provider review (Codex)` and why.
3. If neither works, the task is not reviewed: keep the work, open no pull request, report it.

## Stop check

Whether Codex runs the hook in this skill is not verified; assume it does not. Before ending a turn, apply `health.md` yourself.
