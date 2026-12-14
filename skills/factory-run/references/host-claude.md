# Claude Code as lead

- Claude workers: the `Agent` tool with an explicit `model`, not a fork when independence matters.
- Long commands and relay runs: Bash with `run_in_background`; you are notified when they end.

## Codex relay

```bash
node ~/.factory/vendor/delegate-skills/skills/codex-delegate/scripts/relay.mjs \
  --brief <file> --cd <dir> [--read-only] [--network-access] [--effort <level>]
```

Read `--help` for the rest. Put the brief file outside the repository. Codex gets the brief, not this conversation, and can read the working directory. The relay writes `result.json` (`status`, `finalMessage`, `threadId`); exit 127 or `codex_unavailable` means Codex is not there. `--network-access` cannot be combined with `--read-only`. Never use `danger-full-access`. Without `--read-only` Codex implements: name the files it owns. It does not commit: you check its diff and commit.

## Independent reviewer

1. Codex, unless the owner or the record rules it out, through the relay with `--read-only`, `--cd` the run's worktree.
2. If that gives no usable review (missing, login, quota, error, empty), a fresh `Agent` (general-purpose, strong model, never a fork) with the same brief. Record it as `same-provider review (Claude)` and why.
3. When `factory-review` needs two reviewers, run both 1 and 2; if one of them gives no usable review, run the other twice in separate fresh contexts.
4. If neither works, the task is not reviewed: keep the work, open no pull request, report it.

The reviewer may be unable to run tests; give it your check results.

## Background runs

Optional, for an unattended run: start it as a background session with the hand-over hook passed in settings, which is meant to cover every turn (shown on a later user turn of a headless session with an injected provider error; not shown for `--bg` or after a supervisor restart) and the native supervisor restarts the session if it dies. Nothing in personal settings changes.

```bash
claude --bg --settings <factory repository>/settings/factory-hooks.json '/factory-run <task>'
```

Hooks passed this way survived a supervisor restart in an earlier test; `StopFailure` itself was not tested this way.
