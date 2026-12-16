# Claude Code as lead

- Claude workers: the `Agent` tool with an explicit `model`, not a fork when independence matters.
- Long commands and relay runs: Bash with `run_in_background`; you are notified when they end.

## Codex relay

```bash
node ~/.factory/vendor/delegate-skills/skills/codex-delegate/scripts/relay.mjs \
  --brief <file> --cd <dir> [--read-only] [--network-access] [--effort <level>]
```

Read `--help` for the rest. Put the brief file outside the repository. Codex gets the brief, not this conversation, and can read the working directory. The relay writes `result.json` (`status`, `finalMessage`, `threadId`); exit 127 or `codex_unavailable` means Codex is not there. `--network-access` cannot be combined with `--read-only`. Never use `danger-full-access`. Writable Codex delegation is an ordinary option for an owned implementation, test or repair part. State the worktree and files, then verify the diff. Codex leaves the commit to you.

## Independent reviewer

1. Respect the provider limits set by the owner or in the record (`intake.md`). Choose the provider that did not implement the change. If both implemented parts of it, use either provider in a fresh context that implemented none of it. For Codex, use the relay with `--read-only`, `--cd` the run's worktree. For Claude, use a fresh `Agent` (general-purpose, strong model, never a fork).
2. If the chosen provider is unavailable, not allowed or gives no usable review (missing, login, quota, error, empty), give the same brief to the other provider in a fresh context. Record why and mark it as `same-provider review (<provider>)` where applicable.
3. When `factory-review` needs two reviewers, use one from each provider where both are available and allowed. If only one provider is available and allowed, use separate fresh contexts. If one gives no usable review, keep the valid review and ask the provider that gave it for the missing review in one more fresh context. Record same-provider reviews as in step 2.
4. If neither works, the task is not reviewed: keep the work, open no pull request, report it.

Send a debate point or targeted re-review back to the session of the reviewer who raised the finding. For Codex, take `threadId` from that review's `result.json` and use the relay with `--session <threadId> --read-only`. For a Claude `Agent`, use `SendMessage` to that agent where available.

If you cannot reach that session, give a suitable independent reviewer in a fresh context the original finding, the review it came from, the fix (if any) and, for a debate point, the counter-evidence. Record the fallback and why.

The reviewer may be unable to run tests; give it your check results.

## Background runs

Optional, for an unattended run: start it as a background session with the hand-over hook passed in settings, which is meant to cover every turn (shown on a later user turn of a headless session with an injected provider error; not shown for `--bg` or after a supervisor restart) and the native supervisor restarts the session if it dies. Nothing in personal settings changes.

```bash
claude --bg --settings <factory repository>/settings/factory-hooks.json '/factory-run <task>'
```

Hooks passed this way survived a supervisor restart in an earlier test; `StopFailure` itself was not tested this way.
