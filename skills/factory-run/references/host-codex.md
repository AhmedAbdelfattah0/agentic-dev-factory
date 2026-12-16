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

Use Codex's native subagents for Codex work when available. Factory routing (`routing.md`) chooses Claude workers. Invoking `factory-run` authorises routed delegation to Claude through the `claude-delegate` relay script (`~/.factory/vendor/delegate-skills/skills/claude-delegate/scripts/relay.mjs`, see its `--help`), unless the owner limits providers (`intake.md`). It needs network access and permission to write its own session files. It does not commit: you check its diff and commit.

## Independent reviewer

1. Use the provider that did not implement the change, unless the owner or the record rules it out (`intake.md`). For Claude, use the `claude-delegate` relay in its read-only mode. That mode has no shell, so save the diff (`git diff <base>...<head>`) and your check results to files the reviewer can read, and name them in the brief. For Codex, use the `codex-delegate` relay with `--read-only`, `--cd` the run's worktree, or a new native subagent without this conversation.
2. If no such provider is available or allowed, or it gives no usable review (missing, login, quota, error, empty), give the same brief to the other provider in a fresh context. Record it as `same-provider review (<provider>)` and why.
3. When `factory-review` needs two reviewers, run both 1 and 2. If one gives no usable review, keep the valid review and ask the provider that gave it for the missing review in a fresh context. Record it as a same-provider review where applicable.
4. If neither works, the task is not reviewed: keep the work, open no pull request, report it.

Send a debate point or targeted re-review back to the session of the reviewer who raised the finding. Message the same native Codex subagent where the host allows it. For a relay reviewer, use that review's `result.json` and the same relay with `--read-only` and `--session <id>` (`sessionId` for `claude-delegate`, `threadId` for `codex-delegate`).

If you cannot reach that session, give a suitable independent reviewer in a fresh context the original finding, the review it came from, the fix (if any) and, for a debate point, the counter-evidence. Record the fallback and why.

## Stop check

Whether Codex runs the hook in this skill is not verified; assume it does not. Before ending a turn, apply `health.md` yourself.

Codex has no scheduled wake-up. While the run is active, stay in the foreground for what you can await. Use tool calls to refresh each wait (CI checks, the deploy record, a lock, another session's note) and retry unavailable models or providers. Act on changes and return waiting work as soon as its provider is back. Do not end the turn while you can keep checking.

If your turn must end anyway with the run still active, record what you are waiting for. Tell the owner plainly that a Codex lead does not wake by itself and how to resume (`continuity.md`, "Resume").

## Taking over from Claude

`../../scripts/handover.sh` (beside the skills folder of the Factory repository this skill links to) starts you as `codex exec` on a thread that holds the Claude lead's conversation; `<record>.handover/` names your thread, so you lead even though the record's `Lead:` line still names Claude. Resume as `continuity.md`, "Resume", says, and check `<record>.stop` before each step. Claude's provider has just failed, so expect Claude workers and the Claude reviewer to fail too; use the fallbacks above and record them.

Never rewrite the `Lead:` line: the `.handover/` directory names you. Your process ends with your turn. Set `State:` truthfully before your process ends. If you cannot go on, write why in the record; set `State: waiting for owner` only when what is missing is something only the owner can give, and leave it `active` for an external wait; only the owner returns the lead.
