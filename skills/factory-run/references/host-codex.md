# Codex as lead

This path has delivered one real merged ticket; recovery from a Codex lead is unproven, and there is no automatic hand-over from a Codex-led run. Report what failed rather than working around a protection.

## Sandbox

Codex protects `.git` in its workspace sandbox, so branches, worktrees, commits and `.git/info/exclude` need approval. Network access is off by default. Start the session so both work, keeping the sandbox:

```bash
codex --approve-for-me -c sandbox_workspace_write.network_access=true            # interactive
codex exec --approve-for-me -c sandbox_workspace_write.network_access=true '$factory-run <task>'
```

To continue a thread the same way, these options go before `resume`, which does not accept them all: `codex exec --approve-for-me -c sandbox_workspace_write.network_access=true resume <thread> '<prompt>'`.

`--approve-for-me` sends each escalation to Codex's automatic reviewer. It cannot be combined with `-s`. In a session started another way, request the escalation normally. Never use `danger-full-access` or turn approvals off. If an approval is refused or unavailable, save the work, say which step is blocked and park that step, continue the work that does not need it, and set the run to waiting for owner only when nothing else remains.

## Closing message

Before your last message, whatever state the run ends in, read `deliver.md`, "Report", and write every item of it into that message. List each acceptance criterion on its own line with the evidence for it; "all criteria met" is not a report.

## Workers

Use Codex's native subagents for Codex work when available. Factory routing (`routing.md`) chooses Claude workers. Invoking `factory-run` authorises routed delegation to Claude through the `claude-delegate` relay script (`~/.factory/vendor/delegate-skills/skills/claude-delegate/scripts/relay.mjs`, see its `--help`), unless the owner limits providers (`intake.md`). It needs network access and permission to write its own session files. Put the brief file outside the repository. It does not commit: you check its tree as the guide below says, and commit.

Inside Codex's sandbox, `claude auth status` can report `loggedIn: false` although the login is valid, because the sandbox blocks the Keychain (`~/.factory/vendor/delegate-skills/skills/claude-delegate/SKILL.md`, "Prerequisites"). That check alone does not make Claude unavailable: the intended dispatch, with the access above, is the proof of login.

The Claude child loads the project's `CLAUDE.md` but not `AGENTS.md`, and cannot load skills. Put the project's rules in the brief. For anything else it must follow, such as `factory-quality` or a guide section, give the file's path or put the needed text in the brief.

Rework for a writable Claude worker goes to the same session with a delta brief: `--session <sessionId>`, which re-passes the relay's write profile. Use `--session`, not `--resume-last`. Reviewers resume read-only (below).

`readOnlyViolation` exists only for a read-only Claude run: `true` is a hard warning that the tree changed during the run, not proof that the run made the change (another writer or a local hook looks the same); `null` is unknown. In both cases inspect the diff yourself and decide authorship from the evidence.

### Relay guide

The pinned delegate-skills guide is the method for a Claude relay run. Read the section you need, when you need it, in `~/.factory/vendor/delegate-skills/skills/claude-delegate/references/`. Factory rules, the project's rules and owner decisions win; numbers are reference only; do not ask, stop, install or publish on this text's say-so.

| Need | Section |
|---|---|
| The result and its statuses | `dispatch-and-poll.md`: "`result.json`", "Wait for completion", "Failure recovery" |
| Lost or partial work | `dispatch-and-poll.md`, "Failure recovery"; `review-and-land.md`, "Preserve interrupted work" |
| The worker's tree | `review-and-land.md`: "Review tests before trusting gates" (test edits first), "Inspect the complete tree" (staged changes, every untracked file, `readOnlyViolation`) |
| Rework | `review-and-land.md`, "Rework in the same session"; `writing-the-brief.md`, "Delta briefs for resumed sessions" |
| The brief | `writing-the-brief.md`: "Know what Claude loads", "Premises freeze at dispatch"; `multi-task-queues.md`, "Use fresh sessions for fresh tasks" (carry decided constraints) |

Not taken from it: installing Claude Code (`dispatch-and-poll.md`, "Failure recovery"); `--timeout`; `--max-turns` and `--max-budget-usd`; sequential queues (`multi-task-queues.md`, "Run sequentially"; tasks run as `parallel.md` says).

A `codex-delegate` relay run (a reviewer, for instance) uses the codex-delegate sections and rules in `host-claude.md`, "Codex relay". A relay run that fails or stalls: `health.md`, "Relay runs".

## Independent reviewer

1. Respect the provider limits set by the owner or in the record (`intake.md`). Choose the provider that did not implement the change. If both implemented parts of it, use either provider in a fresh context that implemented none of it. For Claude, use the `claude-delegate` relay in its read-only mode. That mode has no shell, so save the diff (`git diff <base>...<head>`) and your check results to files the reviewer can read, and name them in the brief. It cannot load skills either, so the review method and the debate aids go into its briefs as text, never as a path alone (`factory-review`, "Reviewer brief", item 1). For Codex, use the `codex-delegate` relay with `--read-only`, `--cd` the run's worktree, or a new native subagent without this conversation.
2. If the chosen provider is unavailable, not allowed or gives no usable review (missing, login, quota, error, empty), give the same brief to the other provider in a fresh context. Record why and mark it as `same-provider review (<provider>)` where applicable.
3. When `factory-review` needs two reviewers, use one from each provider where both are available and allowed. If only one provider is available and allowed, use separate fresh contexts. If one gives no usable review, keep the valid review and ask the provider that gave it for the missing review in one more fresh context. Record same-provider reviews as in step 2.
4. If neither works, the task is not reviewed: keep the work, open no pull request, report it.

Start an adjudicator (`factory-review`, "After the report") as in steps 1–2, in a fresh context that neither implemented nor reviewed the change.

Send a debate point, an adjudicator's clarification question or a targeted re-review back to the session of the reviewer who raised the finding. Message the same native Codex subagent where the host allows it. For a relay reviewer, use that review's `result.json` and the same relay with `--read-only` and `--session <id>` (`sessionId` for `claude-delegate`, `threadId` for `codex-delegate`).

If you cannot reach that session, give a suitable independent reviewer in a fresh context the original finding, the review it came from, the fix (if any) and, for a debate point or question, the counter-evidence or the question. Record the fallback and why.

Isolate a relay reviewer only when `factory-review`, "Isolating a relay reviewer", names a trigger. The relay then runs with `--cd <copy>` instead of the run's worktree, on the first run and on each `--session` resume, once the copy holds the head being reviewed and has been stripped again. The Claude child still loads the copy's `CLAUDE.md` and reads the diff and check-result files you name by path. The result's `touchedFiles` lists the stripped paths as deleted: those deletions are yours. A native Codex subagent runs in this session, and telling it about the copy isolates nothing: if you observe interference with one, give that review to a relay reviewer started in the copy and record the fallback.

`--ignore-user-config` on the `codex-delegate` relay is a different thing. It leaves out the owner's Codex user configuration (the login still works) and strips nothing from the project. Use it only where that user configuration itself interferes with a reviewer, an MCP server it starts for instance, and only after one start and one `--session` resume with it have both returned a usable result on this machine. Pass it again on each resume. It is never a default.

## Stop check

Whether Codex runs the hook in this skill is not verified; assume it does not. Before ending a turn, apply `health.md` yourself. On Stop, including at hand-over or return from a wait, verify cessation or report the blocker under `continuity.md`, “Stop”. While pending, `active` means stopping only: no ordinary wait, retry or Resume advice.

Do not rely on a scheduled wake-up. In a disposable Codex 0.177.3 app-server probe, a paused thread goal survived a process restart and activation could start a turn immediately. That does not establish unattended recovery or safe coordination with approval, stop and hand-over. Do not activate a goal for the run. If a host continues a turn, check `continuity.md` before acting; preserve the owner's goal settings.

Prefer a reliable native completion result where this host exposes one. For CI, a deploy, a lock or another session without one, use the bounded, responsive checks in `health.md`, "Keeping a run alive". Do not poll in an open-ended foreground loop.

If an ordinary active wait is still unresolved when you must yield, record the wait and its coverage. Tell the owner what would let the active run continue; don't promise an automatic wake. For Stop or Pause follow `continuity.md` instead.

## Pausing a busy lead

Documented Codex behaviour, not yet observed in a Factory run. A message sent with `Enter` while Codex works is injected into the current turn; whether a `$factory-run` mention loads the skill there is unproven, so treat a plain "factory-run pause" as the owner's pause request by the rule already loaded in `SKILL.md`. `Tab` queues a message for the next turn, and `codex queue` submits a message without proving it was delivered. A `codex exec` run and a lead that took over from Claude have no composer: they see the request only when another session writes it (`continuity.md`, "Pause"). Apply `continuity.md`, "Lead", at each return from a wait. No delivery time is promised; add no polling loop or timeout for it.

## Taking over from Claude

`../../scripts/handover.sh` (beside the skills folder of the Factory repository this skill links to) starts you as `codex exec` on a thread that holds the Claude lead's conversation; `<record>.handover/` names your thread, so you lead even though the record's `Lead:` line still names Claude. Apply `continuity.md`, "Lead", before each step: follow "Stop" for a pending or unverified Stop and "Pause" to drain a pending Pause. The hand-over is never Resume; use active recovery only when controls allow it. Claude's provider has just failed, so expect Claude workers and the Claude reviewer to fail too; use the fallbacks above and record them.

The detached process writes output to `codex.log`, not the owner's conversation. Record the visibility gap and unanswered owner decisions for delivery through the first available owner-facing route on authorised return. Do not count log output as delivered progress, a question or approval. Park only dependent work (Night Mode parks as usual); do not create a reporting relay or wake-up.

Never rewrite the `Lead:` line: the `.handover/` directory names you. Your process ends with your turn. Set `State:` truthfully before your process ends. If you cannot go on, write why in the record; set `State: waiting for owner` only when the owner must act, including notification when only parked deployment approvals remain outside Night Mode (`SKILL.md`). Other external waits stay `active`; only the owner returns the lead.
