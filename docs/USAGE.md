# Usage

## Release vs. development

The latest published release is `v0.1.0-beta.7`. `main` can contain unreleased changes. The managed one-line and npx installations use release tags; an existing pinned install does not follow `main`. A clone linked directly to your Skills folders uses its current checkout instead.

Keep an active run on its existing version: update only when no run is active or draining and nothing still running depends on the installation, then start a new session. A run stopped under `v0.1.0-beta.6` may need a fresh, verified Stop before it can resume. Do not roll back to `v0.1.0-beta.6` while any run is unfinished, including paused or stopped. Merge changes to the repository separately from releasing, updating or reinstalling Skills.

## Install, update, uninstall

The three install methods are in the [README](../README.md#install). `cli` below means `node ~/.agentic-dev-factory/app/scripts/cli.mjs` for a one-line or npx install, and `node scripts/cli.mjs` in your own clone.

| Command | Does |
|---|---|
| `cli install [--agent claude\|codex\|both]` | link the skills; safe to run again |
| `cli status` | version, source, links, dependencies, available update |
| `cli list` | skills and where they are installed |
| `cli check` | one line when a newer release exists, at most one lookup a day |
| `cli update` | move to the newest release and relink |
| `cli update --version v0.1.0-beta.4` | go to, or back to, a given release |
| `cli uninstall [--agent ...]` | remove the installer’s links; on final removal, restore unchanged delegates as described below |

- **Notifications:** `factory-run` runs `cli check` when a run starts and mentions a newer release in its report. Nothing is ever updated automatically.
- **When to update:** only when no run on the installation is active or draining (pausing), and no local process or resource that depends on the installation could be affected: relay or worker processes, a handed-over Codex, services or tools started from the skills or `~/.factory/vendor`, the hooks of a live session. A safely paused run is not active; its "Paused safely" message says whether the installation is ready and what blocks it. Skills are linked, so an update changes what running sessions read next. Going back to a release that predates pause support is not supported; the stop marker only keeps such a release from acting on the run.
- **Your own clone:** `update` does a fast-forward pull and refuses if you have local changes; choose versions with git.
- **Rerunning** an installer keeps the installed version and agents; only `update` or `--version` changes the version.
- **A failed update** attempts to put the previous version back. Check any reported recovery paths before trying again.
- **Dependencies:** five required clones in `~/.factory/vendor/`: `delegate-skills`, `security-audit-skill`, `review-skills`, `guard-skills` and `design-hillclimb`. Only the security skill gets an agent link (`factory-security-audit`). Uninstall keeps the clones. A pin change requires a clean clone made by the installer.
- **Global delegates:** install and update can refresh existing `claude-delegate` and `codex-delegate` folders under `.agents/skills`, `.claude/skills` or `.codex/skills` in the selected home. The whole folder must match an older upstream snapshot. Only after finding a match in the pin’s local history does reconciliation fetch to check for newer or divergent versions. If the fetch fails, the folder stays unchanged. The installer keeps aliases and checks version-3 provenance in `.agents/.skill-lock.json` even when the formatting differs. It updates existing entries only if the file round-trips byte for byte in the skills manager’s format. On Windows, restoration covers contents but not file attributes such as read-only; a read-only lock may prevent replacement.
- **One installer per home:** `install`, `update` (including rollback) and `uninstall` reserve `~/.agentic-dev-factory/install.lock` through handover. The one-line installer fetches a temporary CLI even for an existing install. It reserves the home before cloning `app` or starting its CLI, including older versions that do not reserve the home themselves. Only the creator releases the reservation. A second command exits with status 1 and reports the lock path, host, start time and PIDs when available.
- **After a crash or interruption:** Factory never takes over a lock. The listed PIDs cannot tell you whether all writers have stopped: Git can outlive the installer. Wait for all Factory, install and update commands in every terminal on every host sharing this home to finish. If in doubt, restart the affected machines. Only then delete the reported `install.lock`, not the skills lock. During recovery Factory removes and reports unreferenced `.stage-` directories with six alphanumeric suffix characters under `~/.factory/reconcile/`.
- **Avoid concurrent skills updates.** If an edit anywhere in `.agents/.skill-lock.json` prevents publication during a swap, Factory attempts to reverse just that swap, keeps the backup and reports the conflict. On Windows, replacing this file requires temporary hard-link support to detect edits during the rename. If publication is uncertain, inspect the reported paths before retrying. External writers do not share the reservation: a write after the last check or a simultaneous atomic rename can still be missed or overwrite an edit. Wait for the installer to finish before running `npx skills update`, which still owns later freshness.
- **Restore:** repeat installs and partial uninstall keep backups in `~/.factory/reconcile/`. Final uninstall restores the original folders and affected lock entries if the folder, aliases and entries still match. For rollback, run `cli update --version <tag>` through the **installed managed CLI**. It restores a recorded earlier snapshot for that pin, or the original before handing over to a release predating reconciliation. Checking out an old version in your own clone or running an old npx package restores nothing. Drift is preserved for manual review.
- **Legacy rollback:** the departing installer commits the delegate restoration before starting the older installer. If the older installer fails, the originals stay in place. The next install with a reconciliation-capable release can refresh them again.
- **Interrupted rollback or final uninstall:** first check the installer lock as above. A rollback can leave `app` at an older release that ignores pending restores. Do not rely on its CLI. Use a reconciliation-capable package CLI and select a reconciliation-capable release with `install --version <tag>` to recover the installation. To finish an interrupted final uninstall, run `uninstall` with a reconciliation-capable CLI even if the manifest is gone.
- **Manual recovery:** for other interruptions rerun install after checking the installer lock above. If recovery conflicts, save your current folder and skills lock elsewhere. Compare the reported `-old` directory (possibly incomplete) and the pending record’s `before` image. For the original installation use the first `before` in `~/.factory/reconcile/<name>.json`. Rebuild `before.files` in a separate directory: each row gives a relative path, numeric mode and, for files, base64 bytes to decode. Apply directory modes last on POSIX. After comparing edits, copy the recovered contents into the real folder without replacing its aliases. Restore only the named skill’s `before.entry` under `skills` in the lock if non-null. Move resolved records aside after verifying the result.
- **Files:** `~/.agentic-dev-factory/install.json` records the links. `--home DIR` is for testing `scripts/cli.mjs` only (with `install.sh`, set `HOME`): at run time the skills look in your real home.

On Windows use `npx` or a clone; `install.sh` is for macOS, Linux and WSL. In PowerShell, `cli` is `node "$HOME/.agentic-dev-factory/app/scripts/cli.mjs"` after an npx install, and `node scripts/cli.mjs` in your clone. The first release for Windows is `v0.1.0-beta.2`.

## Claude Code

```text
/factory-run <request>
```

After resuming a session, invoke `/factory-run` again to reload the skill and its hooks. Follow [Pausing, stopping and resuming](#pausing-stopping-and-resuming) for a paused or stopped run. The skill denies the `EnterWorktree` tool (which would prompt you mid-run) and checks before a turn ends that the run is not being abandoned. The check uses a small model on your account. The skill's hooks cover the invoking turn and later turns of the same session (measured headless), but not a resumed session until you invoke the skill again. The Stop check does not wake an idle session.

The skill also registers the failure hook that can hand the run, with its conversation, to Codex (see the warning in the README).

Unattended background run, with the experimental hand-over to Codex also registered in settings. It fired on a later turn of a headless session in a test with an injected provider error; `--bg` and a real quota failure have not been shown:

```bash
claude --bg --settings /path/to/agentic-dev-factory/settings/factory-hooks.json '/factory-run <request>'
```

Hand-over needs the Codex CLI and the Codex plugin for Claude Code, and macOS or Linux. If the handed-over Codex exits with the run unfinished, the originating session may report a verified exit if it has coverage; it never takes over automatically. To return the lead, verify the named Codex process is no longer running (stop it if necessary), delete `.factory/sessions/<run>.handover/`, then reopen your Claude session and invoke `/factory-run` again. This does not lift a [Stop or Pause](#pausing-stopping-and-resuming). A run you ruled Codex out of is never handed over.

## Codex

Codex protects `.git` and has network off in its default sandbox, so start it with both handled while keeping the sandbox:

```bash
codex --approve-for-me -c sandbox_workspace_write.network_access=true
codex exec --approve-for-me -c sandbox_workspace_write.network_access=true '$factory-run <request>'
```

Do not use `danger-full-access`.

A Codex-led run has no automatic hand-over.

## Progress and unattended waits

When an owner-facing conversation is available, the lead posts short, grouped updates without being asked: at meaningful changes, before long waits and at intervals suited to extended work, even without a new result. Detached Codex hand-over writes to a log, not your conversation. The Factory records that gap and any unanswered decisions for the first available owner-facing route; it does not assume the log reached you.

The Factory uses the host program's reliable completion features first. A specific operation may need a backstop in the same session, only with a host-enforced bound and permission. There is no recurring run-wide check. If the host requires you to ask for the backstop explicitly, the lead asks once (only at the opening in Night Mode). Without that coverage the lead uses bounded checks when useful and tells you what is uncovered. It accounts for outstanding waits at the final check or next authorised return if a check or notice was missed. Don't rely on a reminder to interrupt work, wake a frozen lead or resume stopped work.

## What you approve

On either host, the Factory checks prior decisions and, when it can reach you, asks unresolved business questions together, separately from status. If it cannot, it records them and parks dependent work; Night Mode parks rather than asking. When approval is needed, the Factory presents the whole saved strategy in chat before asking: goal, scope and exclusions, behaviour and answers, material consequences for users, operators and platform or support teams, acceptance, material risks, decisions and commitments reserved to you (including risk acceptance or architecture where applicable), dependencies, initial delivery path and parked work. Approve that strategy once, not each technical plan or pull request.

Explicit Night Mode delegation replaces only routine strategy approval within already approved requirements, scope and architecture. It grants no new business authority. Very simple low-risk implementation needs no plan. Complex or sensitive work still gets independent critique, even for engineering-only plans that need no approval. Request just an engineering plan to receive it in full in chat without execution. Conditions you add at approval change acceptance and the affected critique before implementation. Full Ship never overrides narrower ticket limits.

## Hillclimb

Available from `v0.1.0-beta.6`. You can request a measured improvement as part of a normal Factory task, or use `factory-hillclimb` on its own on a host that has that version installed.

Examples of requests (replace the numbers with targets that make sense for the project):

```text
/factory-run Reduce local CI from 8 minutes to 5 minutes without removing checks. Hillclimb. Manual Merge.
/factory-hillclimb Reduce CI elapsed time without reducing verification coverage.
$factory-hillclimb Reduce CI elapsed time without reducing verification coverage.
```

The slash commands are for Claude Code; the dollar-prefixed skill is for Codex. These examples describe the intended workflow, not measured results.

1. Agree on a numerical goal, the smallest worthwhile gain, editable scope, frozen evaluation, guards, budget and stop conditions. Standalone use asks once; in a Factory run, the plan approval covers this.
2. Measure the baseline and its variability. When there are enough cases, separate development, validation and untouched confirmation evidence, keeping validation and confirmation material away from the proposer.
3. Try a change on the run's own branch, measure against the incumbent and keep it only if the decision policy and guards pass; otherwise revert. Log failed attempts too.
4. Confirm the total worthwhile gain on untouched evidence. Stop at the verified goal, a plateau, the budget or a broken evaluation. Report an inconclusive result honestly.

The budget includes delegated work, reviews, failed attempts and judging. Report cached input separately where available; a budget that the host cannot enforce is soft, not a guaranteed cap. A run does not need to climb if the goal is already met or a deterministic fix is sufficient.

The skill combines [seven quoted upstream sources](../skills/factory-hillclimb/upstream/MANIFEST.md) with the pinned `design-hillclimb` specialist for visual judgement. Their guidance does not override Factory rules or owner decisions. Live before/after value remains unverified; see [acceptance status](ACCEPTANCE.md).

## Configuration

No configuration is required. There is one optional profile file, described below. The Factory follows what it finds:

| To control | Say it in |
|---|---|
| Delivery mode, scope, concurrency, stop time | the request |
| Build, test and release commands, branch rules, what may deploy | your project's `CLAUDE.md` / `AGENTS.md`, CI and docs |
| Which models do what | your own or your project's rules, and the optional model profile and lanes below; otherwise [routing.md](../skills/factory-run/references/routing.md) |
| Tracker and pull requests | whatever your agent already has: `gh`, an MCP server, or Markdown task files |

Production deployment requires both your authorisation and release policy permission for an agent. A Full Ship approval applied only after the deployment is triggered does not block an otherwise authorised merge. When only external approval remains, the task keeps its claim and open ticket but frees its slot. Notify the waiting run when approval is granted. It checks which changes are live before closing each ticket. After Night Mode ends, authorise follow-up in a normal run instead.

### Model profile (optional)

`~/.agentic-dev-factory/models.md` describes your models in your own words. Claude and Codex leads read the same file. The Factory never writes it, and `cli` install, update and uninstall leave it alone.

Write one section per lane name, or per provider and model. Only the heading is required: add the fields you know and leave out the rest. Nothing parses the file, so plain words are enough. It has no scores, weights or quotas.

```markdown
## claude opus
- How: Claude, model `opus`
- Good at: design, hard root causes, security review
- Weak at: nothing I have seen yet
- Suitable for: planning, implementation, review, repair
- Tools: image input yes; shell yes; read-only yes; web unknown; subagents unknown
- Cost: on my subscription, use freely
- Basis: my own runs on this project
- Reviewed: 2026-12-16

## tests
- Lane: tests
- Good at: unit and integration tests
- Cost: metered, keep it for work that needs it
```

The values above are examples, not facts about those models.

| Field | Meaning |
|---|---|
| `Lane` or `How` | the delegate-setup lane this section describes, or how to start the model (provider, model, effort) |
| `Good at`, `Weak at`, `Suitable for` | free text; several entries may suit the same work, and that is expected |
| `Tools` | image input, shell, read-only, web, subagents: each `yes`, `no` or `unknown` |
| `Cost` | your words; the Factory never estimates a price, quota or balance |
| `Basis` | where the description comes from: your experience, a measured run, vendor docs, an opinion |
| `Reviewed` | when you last checked the entry |

For each worker the lead picks the entry that fits the job best. Cost only breaks a tie, and complex or sensitive work never goes to a weaker model, for cost or for any other reason. An entry is a candidate, not a fixed role: both providers stay candidates when they are available and allowed, and the built-in table in `routing.md` stays the default, with its rows as candidates beside your entries. A field you leave out says nothing either way. A tool you mark `no` or `unknown` is not assumed: the lead takes an entry where it is known to work, or checks it on that route first. A `yes` describes the model, not every route to it: where a route is known to lack a tool (a read-only Claude relay has no shell), the route's limit wins, and image input through a relay is checked on that route during the run whatever the profile says. Adding a model later needs only a new section here or a new lane.

### Lanes (optional)

If you use [delegate-skills](https://github.com/amElnagdy/delegate-skills) lanes, the Factory reads them. A lane's model and effort are your choice of model for when that lane is chosen: a preference among candidates, not a standing assignment of that work. The Factory never writes them: configure lanes with the `delegate-setup` skill. The Factory keeps a pinned copy of it at `~/.factory/vendor/delegate-skills/skills/delegate-setup/` without installing it as a skill, so install it yourself (`npx skills add amElnagdy/delegate-skills --skill delegate-setup`) or ask your agent to follow that folder's `SKILL.md`.

- A section in `models.md` with the same name as a lane describes that lane as it resolves for the run's lead and checkout. With fleets or project lanes one name can mean different models, so give the section a `How` (provider, model, effort): where it does not match, or the section has none and the name resolves in more than one way, the lead treats the section's claims as unknown.
- A project's `.delegate/config.json` counts only after you have approved it through delegate-setup, in that checkout. Once approved, its lanes are candidates whichever fleet applies.
- With per-orchestrator fleets, a Claude lead uses a fleet named `claude` and a Codex lead one named `codex`, when you have it; otherwise the shared lanes, leaving out a shared lane that a fleet also defines. Set `DELEGATE_ORCHESTRATOR` to choose yourself. A selector that names no fleet is reported and no lanes are used.
- A lane's `timeout` is not applied: the Factory sets no time limit on a worker. A `sandbox` of `danger-full-access` is never applied either. Such a lane is not used as configured; its model and effort may still be.
- A lane for a CLI other than Claude or Codex is noted and not used.

## What a run writes

In your project: branches, worktrees beside the checkout, pull requests, and `.factory/` (session records, claims, notes, reports and Hillclimb logs in `.factory/hillclimb/`), which it excludes from Git. `.factory/` can contain details of your work; do not publish it.

## Pausing, stopping and resuming

**Pause** brings the run to a verified safe point and stops it there, keeping what is needed to resume:

```text
/factory-run pause      # Claude Code
$factory-run pause      # Codex
```

The answer is one of three, each only when true:

- **Pause requested:** recorded; the lead has not acknowledged it yet.
- **Pausing:** the lead has acknowledged it and is waiting for a named operation to reach a safe point (a worker stopping, a merge already in a queue, a protected deployment step). Nothing new starts meanwhile.
- **Paused safely:** the run is stopped with a checkpoint in its session record. The message also says whether the installation is ready for a Factory update, and what blocks it if not.

A busy lead may not see a command until its turn ends. To reach it sooner, send the same words as a plain message (`factory-run pause`): in Claude Code it arrives once the running tool calls finish; in Codex press `Enter`, since `Tab` waits for the next turn. Avoid `Ctrl+Enter` in Claude Code: it can interrupt the turn. A `codex exec` run or a Codex that took over from Claude has no input box: ask another session on the project to pause the run, and it passes the request on. Only if no session can reach the lead, create an empty `.factory/sessions/<run>.pause` yourself. These delivery routes are documented host behaviour not yet observed with the Factory, and no delivery time is promised.

A pause keeps claims, worktrees, branches and pull requests, changes no ticket, does not stop an active product experiment's exposure, and neither stops nor extends a Night Mode window. It survives hand-over, compaction and crash recovery, and nothing resumes the run but you.

**Resume** only after the Factory confirms a Stop or safe Pause. Send a fresh `/factory-run resume` (Claude Code), `$factory-run resume` (Codex) or plain `factory-run resume` in the same or a new conversation. If any Stop, Pause or Resume request is ambiguous, the Factory asks which run you mean rather than picking the latest.

No code is needed, even for a verified older stop without one. You can append the current four-character code, for example `/factory-run resume K7Q4`. A malformed, wrong or stale code rejects the request; the Factory never fills one in. Send a new request without it or with the correct code.

Requests received during stopping or draining, or known to have been queued before confirmation, are discarded. Opening a conversation, invoking the skill alone, “continue”, recovery, hand-over and notifications never lift a stop. A bare invocation or “continue” reports the verified stop and how to resume, or what is pending. Before lifting the stop the Factory restores the saved execution state, checks live work and verifies skill compatibility even for older records. Repeating a successful Resume does not repeat work.

If Pause interrupts Resume, the run stays stopped. Once the lead verifies that work has ceased, it acknowledges the Pause without starting work. Send a fresh Resume after confirmation.

**Stop** takes precedence over Pause and Resume. Tell any session on the run to stop. On receipt it ceases dispatch and starts stopping work it controls, including monitors. Another session may already be sending work. “Stop requested” or a marker is not confirmation. The controlling lead preserves your work, reports external effects it cannot stop and verifies all controllers have ceased dispatch and controlled work has stopped. Only then does it confirm and give a fresh optional code. Until then it reports what remains pending with `Factory run: active`.

If an unreachable lead is verified dead and there is no hand-over, including during recovery of an interrupted Resume, tell the chosen session: “Finish Stop only for run <id>.” This authorises verification and Stop bookkeeping only. Send a separate fresh Resume after confirmation. Returning the lead from a handed-over Codex is a separate step: see [Claude Code](#claude-code).
