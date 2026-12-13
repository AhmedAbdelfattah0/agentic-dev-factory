# Claude Code as lead

- Claude workers: the `Agent` tool with an explicit `model`, not a fork when independence matters.
- Long commands and relay runs: Bash with `run_in_background`; you are notified when they end.

## Codex relay

```bash
node ~/.factory/vendor/delegate-skills/skills/codex-delegate/scripts/relay.mjs \
  --brief <file> --cd <dir> [--read-only] [--network-access] [--effort <level>]
```

Read `--help` for the rest. Put the brief file outside the repository. Codex sees only the brief. The relay writes `result.json` (`status`, `finalMessage`, `threadId`); exit 127 or `codex_unavailable` means Codex is not there. `--network-access` cannot be combined with `--read-only`. Never use `danger-full-access`. Codex does not commit: you check its diff and commit.

## Independent reviewer

1. Codex, through the relay with `--read-only`, `--cd` the run's worktree.
2. If that gives no usable review (missing, login, quota, error, empty), a fresh `Agent` (general-purpose, strong model, never a fork) with the same brief. Record it as `same-provider review (Claude)` and why.
3. If neither works, the task is not reviewed: keep the work, open no pull request, report it.

The reviewer may be unable to run tests; give it your check results.
