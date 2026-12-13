# Codex as lead

This path has not been proven end to end. Report what failed rather than working around a protection.

## Sandbox

Codex protects `.git` in its workspace sandbox, so branches, worktrees, commits and `.git/info/exclude` need approval. Network access is off by default. Start the session so both work, keeping the sandbox:

```bash
codex --approve-for-me -c sandbox_workspace_write.network_access=true            # interactive
codex exec --approve-for-me -c sandbox_workspace_write.network_access=true '$factory-run <task>'
```

`--approve-for-me` sends each escalation to Codex's automatic reviewer. It cannot be combined with `-s`. In a session started another way, request the escalation normally. Never use `danger-full-access` or turn approvals off. If an approval is refused or unavailable, save the work, say which step is blocked and set the run to waiting for owner.

## Workers

Use Codex's native subagents when available. Claude workers, if Claude is installed: `~/.factory/vendor/delegate-skills/skills/claude-delegate` (read its SKILL.md and `--help`). It needs network access and permission to write its own session files.

## Independent reviewer

1. Claude, through the `claude-delegate` relay in its read-only mode. That mode has no shell, so save the diff (`git diff <base>...<head>`) and your check results to files the reviewer can read, and name them in the brief.
2. If unavailable, a fresh Codex session: the `codex-delegate` relay with `--read-only`, or a new native subagent without this conversation. Record it as `same-provider review (Codex)` and why.
3. When `factory-review` needs two reviewers, run both 1 and 2; if one of them gives no usable review, run the other twice in separate fresh contexts.
4. If neither works, the task is not reviewed: keep the work, open no pull request, report it.

## Stop check

Whether Codex runs the hook in this skill is not verified; assume it does not. Before ending a turn, apply `health.md` yourself.
