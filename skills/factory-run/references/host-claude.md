# Claude Code as lead

- Claude workers: the `Agent` tool with an explicit `model`, not a fork when independence matters.
- Long commands and relay runs: Bash with `run_in_background`; you are notified when they end.
- Keep the existing Stop check and single scheduled check (`health.md`). Do not start `/goal` alongside them or replace an owner's goal. Their interaction is unverified. If a host goal continues or ends, check run authority and actual evidence (`continuity.md`); a transcript judgement cannot establish delivery.

## Codex relay

```bash
node ~/.factory/vendor/delegate-skills/skills/codex-delegate/scripts/relay.mjs \
  --brief <file> --cd <dir> [--read-only] [--network-access] [--effort <level>]
```

Read `--help` for the rest. Put the brief file outside the repository. `--network-access` cannot be combined with `--read-only`. Never use `danger-full-access`. Writable Codex delegation is an ordinary option for an owned implementation, test or repair part. State the worktree and files, then review its tree as the guide below says. Codex leaves the commit to you.

Rework for a writable Codex worker goes to the same thread with a delta brief: `--session <threadId> --sandbox workspace-write`, adding `--network-access` only if the work needs it and it is allowed, and any `--subagent-model` or `--subagent-effort` the first run had. Codex does not carry them into a resumed turn. Use `--session`, not `--resume-last`. Reviewers resume read-only (below).

### Relay guide

The pinned delegate-skills guide is the method for a Codex relay run. Read the section you need, when you need it, in `~/.factory/vendor/delegate-skills/skills/codex-delegate/references/`. Factory rules, the project's rules and owner decisions win; numbers are reference only; do not ask, stop, install or publish on this text's say-so.

| Need | Section |
|---|---|
| The result and its statuses | `dispatch-and-poll.md`: "The result", "Waiting for completion", "When a run misbehaves" |
| Lost or partial work | `dispatch-and-poll.md`, "Recovering lost work"; `review-and-land.md`, "The commit boundary" |
| The worker's tree | `review-and-land.md`: "Check the tests before trusting the gates" (test edits first), "Read the diff against the brief", "The commit boundary" (the complete tree: `git diff --cached` and every untracked file) |
| Rework | `review-and-land.md`, "Reworking: send the delta, not the whole task" |
| The brief | `writing-the-brief.md`, "Premises freeze at dispatch"; `multi-task-queues.md`, "Carry decided constraints forward" |
| Codex's own subagents | `dispatch-and-poll.md`, "Subagents" |

Not taken from it: the writable-review workaround (`dispatch-and-poll.md:122–126`); the global install (`:168–169`); a longer watchdog (`:179–181`) or any `--timeout`, including the advice at `:92–94`; sequential queues (`multi-task-queues.md`, "Run sequentially, one commit per task"; tasks run as `parallel.md` says). A relay run that fails or stalls: `health.md`, "Relay runs".

## Independent reviewer

1. Respect the provider limits set by the owner or in the record (`intake.md`). Choose the provider that did not implement the change. If both implemented parts of it, use either provider in a fresh context that implemented none of it. For Codex, use the relay with `--read-only`, `--cd` the run's worktree. For Claude, use a fresh `Agent` (general-purpose, strong model, never a fork).
2. If the chosen provider is unavailable, not allowed or gives no usable review (missing, login, quota, error, empty), give the same brief to the other provider in a fresh context. Record why and mark it as `same-provider review (<provider>)` where applicable.
3. When `factory-review` needs two reviewers, use one from each provider where both are available and allowed. If only one provider is available and allowed, use separate fresh contexts. If one gives no usable review, keep the valid review and ask the provider that gave it for the missing review in one more fresh context. Record same-provider reviews as in step 2.
4. If neither works, the task is not reviewed: keep the work, open no pull request, report it.

Start an adjudicator (`factory-review`, "After the report") as in steps 1–2, in a fresh context that neither implemented nor reviewed the change.

Send a debate point, an adjudicator's clarification question or a targeted re-review back to the session of the reviewer who raised the finding. For Codex, take `threadId` from that review's `result.json` and use the relay with `--session <threadId> --read-only`. For a Claude `Agent`, use `SendMessage` to that agent where available.

If you cannot reach that session, give a suitable independent reviewer in a fresh context the original finding, the review it came from, the fix (if any) and, for a debate point or question, the counter-evidence or the question. Record the fallback and why.

The reviewer may be unable to run tests; give it your check results.

Isolate a relay reviewer only when `factory-review`, "Isolating a relay reviewer", names a trigger. The Codex relay then runs with `--cd <copy>` instead of the run's worktree, on the first run and on each `--session` resume, once the copy holds the head being reviewed and has been stripped again. Its `touchedFiles` lists the stripped paths as deleted: those deletions are yours. A native `Agent` reviewer runs in this session, and telling it about the copy isolates nothing: if you observe interference with one, give that review to a relay reviewer started in the copy and record the fallback.

`--ignore-user-config` on the Codex relay is a different thing. It leaves out the owner's Codex user configuration (the login still works) and strips nothing from the project. Use it only where that user configuration itself interferes with a reviewer, an MCP server it starts for instance, and only after one start and one `--session` resume with it have both returned a usable result on this machine. Pass it again on each resume. It is never a default.

## Background runs

Optional, for an unattended run: start it as a background session with the hand-over hook passed in settings, which is meant to cover every turn (shown on a later user turn of a headless session with an injected provider error; not shown for `--bg` or after a supervisor restart) and the native supervisor restarts the session if it dies. Nothing in personal settings changes.

```bash
claude --bg --settings <factory repository>/settings/factory-hooks.json '/factory-run <task>'
```

Hooks passed this way survived a supervisor restart in an earlier test; `StopFailure` itself was not tested this way.

## Pausing a busy lead

Documented Claude Code behaviour, not yet observed in a Factory run. A slash command such as `/factory-run pause` typed while Claude works waits until the turn ends, and the Factory's Stop check can extend that turn. A plain message ("factory-run pause") typed while Claude runs tools reaches it within the same turn, once those tool calls finish; treat it as the owner's pause request (`SKILL.md`). `Ctrl+Enter` is not a general safe route: it can interrupt the turn. Another session on the run can also take the request and write it for the lead (`continuity.md`, "Pause"). A long foreground call delays the lead's acknowledgement, so keep long work in the background with the scheduled check (`health.md`). No delivery time is promised.
