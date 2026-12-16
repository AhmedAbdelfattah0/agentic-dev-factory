# Usage

## Release vs. development

The latest published release is `v0.1.0-beta.4`. `main` contains unreleased beta.5 changes, including `factory-hillclimb`. The managed one-line and npx installations use release tags; an existing pinned install does not follow `main`. A clone linked directly to your Skills folders uses its current checkout instead.

Keep an active run on its existing version. Merge changes to the repository separately from releasing, updating or reinstalling Skills.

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
| `cli uninstall [--agent ...]` | remove only the links the installer made |

- **Notifications:** `factory-run` runs `cli check` when a run starts and mentions a newer release in its report. Nothing is ever updated automatically.
- **When to update:** while no run is active. Skills are linked, so an update changes what running sessions read next.
- **Your own clone:** `update` does a fast-forward pull and refuses if you have local changes; choose versions with git.
- **Rerunning** an installer keeps the installed version and agents; only `update` or `--version` changes the version.
- **A failed update** puts the previous version back.
- **Dependencies:** pinned clones in `~/.factory/vendor`, kept on uninstall. The installer moves a clone it made to a new pin, and stops if you changed it or it made none.
- **Files:** `~/.agentic-dev-factory/install.json` records the links. `--home DIR` is for testing `scripts/cli.mjs` only (with `install.sh`, set `HOME`): at run time the skills look in your real home.

On Windows use `npx` or a clone; `install.sh` is for macOS, Linux and WSL. In PowerShell, `cli` is `node "$HOME/.agentic-dev-factory/app/scripts/cli.mjs"` after an npx install, and `node scripts/cli.mjs` in your clone. The first release for Windows is `v0.1.0-beta.2`.

## Claude Code

```text
/factory-run <request>
```

After resuming a session, invoke `factory-run` again. The skill registers its own hooks: it denies the `EnterWorktree` tool (which would prompt you mid-run) and checks before a turn ends that the run is not being abandoned. The check uses a small model on your account. The skill's hooks cover the invoking turn and later turns of the same session (measured headless), but not a resumed session until you invoke the skill again; an idle run is woken by a scheduled check the run creates.

The skill also registers the failure hook that can hand the run, with its conversation, to Codex (see the warning in the README).

Unattended background run, with the experimental hand-over to Codex also registered in settings. It fired on a later turn of a headless session in a test with an injected provider error; `--bg` and a real quota failure have not been shown:

```bash
claude --bg --settings /path/to/agentic-dev-factory/settings/factory-hooks.json '/factory-run <request>'
```

Hand-over needs the Codex CLI and the Codex plugin for Claude Code, and macOS or Linux. If the handed-over Codex dies with the run unfinished, return the lead by hand: stop its process, delete `.factory/sessions/<run>.handover/`, then resume your Claude session and invoke `factory-run` again. A run you ruled Codex out of is never handed over.

## Codex

Codex protects `.git` and has network off in its default sandbox, so start it with both handled while keeping the sandbox:

```bash
codex --approve-for-me -c sandbox_workspace_write.network_access=true
codex exec --approve-for-me -c sandbox_workspace_write.network_access=true '$factory-run <request>'
```

Do not use `danger-full-access`.

A Codex-led run has no automatic hand-over.

## Hillclimb (unreleased)

Available on the beta.5 development branch (`main`), not in beta.4. You can request a measured improvement as part of a normal Factory task, or use `factory-hillclimb` on its own on a host that has that version installed.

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

The skill is composed from [eight pinned upstream sources](../skills/factory-hillclimb/upstream/MANIFEST.md). Their guidance does not override Factory rules or owner decisions. Live before/after value remains unverified; see [acceptance status](ACCEPTANCE.md).

## Configuration

No configuration is required. There is one optional profile file, described below. The Factory follows what it finds:

| To control | Say it in |
|---|---|
| Delivery mode, scope, concurrency, stop time | the request |
| Build, test and release commands, branch rules, what may deploy | your project's `CLAUDE.md` / `AGENTS.md`, CI and docs |
| Which models do what | your own or your project's rules, and the optional model profile and lanes below; otherwise [routing.md](../skills/factory-run/references/routing.md) |
| Tracker and pull requests | whatever your agent already has: `gh`, an MCP server, or Markdown task files |

Production deployment happens only if your release policy allows it for an agent.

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

In your project: branches, worktrees beside the checkout, pull requests, and `.factory/` (session records, claims, notes, reports and, on `main`, Hillclimb logs in `.factory/hillclimb/`), which it excludes from Git. `.factory/` can contain details of your work; do not publish it.

## Stopping

Tell any session on the run to stop. It writes a stop marker that other sessions and the hand-over respect.
