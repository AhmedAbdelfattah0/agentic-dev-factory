# Routing

Choose a model for each worker by its responsibility, what the job needs it to be able to do and the task's classification, not one model for the whole task.

Judge each job on its own complexity and severity. A distinct mechanical job inside a complex or sensitive task (a search, a listing, a status, a mechanical check) may take a light route. A responsibility that is itself complex or sensitive (design, the sensitive change, review, adjudication, root cause) never does, and the task's planning, checks, review and gates stay as classified (`intake.md`, "Classify").

| Role | For | Claude | Codex |
|---|---|---|---|
| Light | searches, listing, status, mechanical checks | `haiku` | configured model, low effort |
| Standard | implementation, tests, docs, routine fixes | `sonnet` | configured model, medium effort |
| Strong | hard or sensitive design, implementation or review, root cause | `opus` | configured model, high effort |

This table is the default, and its rows stay candidates when a profile or lanes exist (below). The owner's model rules override this table. Apply the owner's model rules within each provider. They do not tie planning, building, testing, review or repair to one provider. Respect explicit provider limits for this run (`intake.md`).

For planning, implementation, testing, review and repair, consider both available providers by fit, context and capability. Leading a run gives neither provider a standing role. Apply the independent-review preference when choosing the reviewer (`factory-review`, "Who reviews"). Share the work with no quotas. Keep small jobs with yourself.

## What the owner may have set up

Two optional sources describe the owner's models. Claude and Codex leads read the same ones, when the run starts and again when a lead resumes it or takes it over (`intake.md`). Never write or edit either. A new model needs only a profile entry or a lane; nothing in the Factory changes for it.

### Profile

`~/.agentic-dev-factory/models.md`, if it exists. It has one section per lane name, or per provider and model. Only the heading is required. A section may give:

- `Lane` or `How`: the lane it describes, or how to start the model;
- `Good at`, `Weak at`, `Suitable for`: free text. Entries overlap on purpose;
- `Tools`: image input, shell, read-only, web, subagents, each yes, no or unknown;
- `Cost`: the owner's words;
- `Basis` and `Reviewed`: where the description comes from and when the owner last checked it.

Read it as written. Nothing parses it, and it has no scores, weights or quotas: do not turn it into any. A field it leaves out says nothing: read neither a yes nor a no into it. `unknown` means the owner does not know. If results in this run contradict an entry, say so in the report.

A section named after a lane applies only when what it says about the lane (its `How`, or the fleet or checkout it names) matches the lane as resolved for this lead and this checkout: a fleet, a project overlay or a worktree can give the same name another implementer or model ("Lanes"). When they differ, or the section says neither and the name resolves in more than one way, treat its capability claims as unknown for that route.

### Lanes

The owner may have configured delegate-setup lanes. A lane is a name for a kind of work, bound to one implementer (`claude`, `codex` or another CLI) with optional `model`, `effort`, `sandbox`, `readOnly` and `timeout`. Read them with:

```bash
node ~/.factory/vendor/delegate-skills/skills/delegate-setup/scripts/config.mjs load --cwd <main-checkout>
```

It prints `lanes` (each with a `source`, `global` or `project`), `projectTrusted`, `agent`, `agentFleets`, `agentLaneOwners` and `chosenBy`. An empty `lanes` is normal: the owner has configured none.

- **Which fleet.** Take the first case that applies:
  - `chosenBy` is `DELEGATE_ORCHESTRATOR`: the owner selected a fleet. Use the lanes printed.
  - The command fails because of that selector: it names no configured fleet. Use no lanes, and record and report the error. Do not unset or change the selector to reach the shared lanes, even where the error message suggests it; a relay started without `--lane` does not read the selector.
  - No selector is set and `agentFleets` has your own name as lead (`claude` or `codex`): run the command again with `--agent <that name>` and use those lanes.
  - Otherwise use the lanes just printed, but leave out a lane whose `source` is `global` and whose name is in `agentLaneOwners`: it differs by orchestrator. A lane whose `source` is `project` stays a candidate even when its name is listed there, under "Trust" below.
- **Trust.** When `projectTrusted` is false, drop every lane whose `source` is `project` and note it: the owner has not approved it. Do not guess which lane it replaced, and never turn its values into flags.
- **Other implementers.** The Factory starts Claude and Codex only. Leave a lane for another implementer out, and note it.
- **Any other failure** of the command: use no lanes and report the error.

A lane's `model` and `effort` are the owner's choice of model for when that lane is chosen: a preference among candidates, not an assignment of the work. Its `readOnly` or `sandbox` is a restriction to keep. Its name is all it says about the work; a profile section with the same name describes it when the two match ("Profile").

Your host file (`host-claude.md`, `host-codex.md`) comes first, and the Factory sets no time limit on a worker. A lane or a profile entry with a setting that the host file or the Factory forbids, for example `sandbox: danger-full-access` or a `timeout`, is not eligible as configured, whether you would dispatch it with `--lane`, with explicit flags or natively. Never pass or apply that setting. Its other values may be used with what your host normally gives a worker in place of that setting, never looser.

A lane or a profile entry is a candidate for the work it suits, never a standing role. The other provider and the table's rows stay candidates beside it.

### Dispatching with a lane

A relay resolves `--lane` again in its own `--cd`. A worktree or another folder can resolve the same name to a different lane than the main checkout: project lanes and their approval belong to one checkout, and a global lane of the same name may take their place. So first ask what the relay will get:

```bash
node ~/.factory/vendor/delegate-skills/skills/delegate-setup/scripts/lane.mjs resolve --cwd <the relay's --cd> --lane <name> --implementer <claude|codex>
```

Use `--lane <name>` only when this succeeds and gives the same implementer, model, effort and restrictions as the trusted lane you chose, with no `timeout` and no setting your host file forbids. For Codex, a lane's `readOnly: true` is printed there as `sandbox: "read-only"`: that is the same restriction. Otherwise pass the chosen lane's values as explicit flags (`--model`, `--effort`, and `--read-only` or `--sandbox`), with no timeout, no setting your host file forbids and no restriction loosened, or choose another eligible candidate. Record which you did.

Use the same fleet selection when dispatching as when reading. If you read with `--agent <name>`, set `DELEGATE_ORCHESTRATOR=<name>` for the `lane.mjs` and relay commands. For a worker you start natively, apply the lane's model, effort and restrictions directly, under the same host rules. If the native route cannot apply one of them (the model, the effort or a read-only restriction), use that implementer's relay with explicit flags, where your host supports one ("Availability"), or another eligible candidate: never a looser or weaker setting, and never a mapping you invent. Record it.

## Availability

A provider is reached by a route: your host's native worker, or a relay your host supports. Prefer the native route where it suits the job, otherwise the relay. Claude Code and Codex name their relays in the host file. On another host (`SKILL.md`) a pinned relay is a route only where that host supports running it and the owner or the project authorises it there: use the relay's documented mechanics, and take no permission or authorisation from another host's file. Never invent a route.

Keep these apart. Each is a fact about one route and proves only itself:

- **installed** or **discoverable**: the route's own lookup finds the client, or a host or script lists it. A `PATH` miss alone is not absence;
- **authenticated**: it reports a login. A failed login is not a missing client;
- **advertised**: a host or CLI lists the model;
- **operational**: a dispatch on that route worked in this run.

**Eligible** (the owner's rules, this run's provider limits, your host's rules and reviewer independence allow it) and **suitable** (its strengths and tools cover the job, "Choose") are judgements about a job. No fact above settles them, and neither makes a route available. A capability is likewise the model's (the profile) or the route's (your host): the job needs both.

One route's absence or failure says nothing about another. Before excluding a provider, check the evidence for each eligible supported route to it: a host with no native worker for a provider, or whose native route failed, has not shown that provider's relay unavailable.

Do not probe on every intake. An untried route is a tentative candidate, not a verified one. The evidence that counts most is what the route did in this run: a dispatch that worked, or one that failed, with its status and error. Reuse it: do not repeat discovery or a comparison that nothing has changed, read more into a preflight than the one fact it reports, or start a worker only to see whether a route answers.

The vendor discovery script reports which implementer CLIs are installed, their versions, whether each is logged in and models where the CLI lists them (Claude returns a fixed alias set):

```bash
node ~/.factory/vendor/delegate-skills/skills/delegate-setup/scripts/discover.mjs
```

Run it only when its answer can change a choice, and do not repeat it for a signal that cannot settle the choice:

- when the run starts, if a profile entry or a lane you would choose for a job names a model you have no evidence can be started, and the answer could remove that candidate before a costly or unrepeatable dispatch. Otherwise a cheap first dispatch is the availability check. That the table also names the model is not evidence. That your own host offers it to a native worker is;
- after a provider fails;
- at a health check that retries work waiting on a model or provider (`health.md`), only if it could change which route the retry uses: the retry itself is the probe.

It runs every implementer CLI it finds, not only Claude and Codex, and each may contact its own service. It finds them by more than their names on `PATH`: environment overrides and app bundles count too, so a list of installed binaries does not show what it would start. With no provider limit on this run (`intake.md`), everything it would start is allowed. With a limit, run it only when reliable evidence you already have shows that every CLI it can start is one the limit allows, for example the owner's statement of what is installed or a managed environment that provides only those; otherwise do not run it, with or without `--usage`, and use the evidence of the permitted routes. A list of binaries on `PATH` is not such evidence, and do not work out the script's lookup yourself to get around this.

Its report says what exists, never what fits. `authenticated: null` is unknown, a `false` can be wrong inside a sandbox, and a model list is a hint, not proof that a model will answer.

`--usage` adds, for each CLI, a count of local sessions and the date of the last one, read from file listings and modification times only. Run it only when candidates fit equally and the owner's cost notes make recent use itself the deciding fact, for example "spread the work across my subscriptions". When usage cannot settle the tie, do not run it. Record the counts and dates as printed. They are not quota, balance or cost: those stay unknown. `usage: null` is unknown, never zero use. `lastUsed: null` can mean no sessions counted or unknown; either way a missing value never breaks a tie. When usage did not run or did not settle the tie, take either candidate and record that the tie was open.

In the session record, keep the facts that matter to the choice and what stays unknown, not the raw output.

## Choose

Choose for each worker yourself. Do not ask the owner per dispatch.

1. **State the job:** what it is, its own complexity and severity (`intake.md`, "Classify"), and the tools it requires, for example image input to compare screenshots, a shell to run checks, web access or a read-only mode.
2. **List the candidates:** the lanes and profile entries, and the rows of the table. Remove any that the owner's rules, this run's provider limits or reviewer independence rule out. For a reviewer or adjudicator, the provider comes from the order in `factory-review`, "Who reviews", and fit chooses the model within it.
3. **Take the best fit:** the candidate whose strengths and tools cover the job at its complexity and severity.
   - **Route limits.** A route's known limits win over the profile: where your host file (`host-claude.md`, `host-codex.md`) says a route lacks a tool, the route lacks it, and a profile `yes` cannot establish it there. For example, a profile may say Claude has a shell, but the Claude relay in read-only mode has none (`host-codex.md`).
   - **Tools in doubt.** A required tool is in doubt for a route when the profile marks it `no` or `unknown`. Do not assume it; a model's name, a path or a file list does not settle it. Take a candidate where it is established, by the profile or by what the route did in this run, or test that one capability on the route first and record the result. A tool the profile does not mention needs no test: the route has what your host normally gives a worker. Image input on a relay route is the exception: a relay has no option to attach an image, so the worker has to open the file with its own tools. Only this run's evidence on that route establishes it: a passed test (ask for a detail that is only in the image) or an earlier image task. A profile `yes` there means the test is worth trying first, not that it can be skipped.
   - **Cost and strength.** Cost decides only between candidates that fit equally, by the owner's cost notes. Never take a weaker model for complex or sensitive work, for cost or for any other reason.
4. **When nothing fits:** if no candidate has something the job requires, keep the requirement. Save the work, record what waits and why, continue the work that does not depend on it and retry, as in "Fallback". For a worker that fails: "Failures". When the task is reclassified (`intake.md`), choose again for the work that remains.
5. **Keep the requirements:** a retry, a fallback and a default choice meet the same requirements as the first choice.
6. **Record it:** "Record".

## Cost

Record two things separately and as they are: what the owner says about cost (the profile's `Cost`, their rules), and any cost or token figure a tool reported for a run. Never estimate, convert or guess a price, quota or balance. What nothing reported is unknown.

## Failures

Before answering a failed or stalled worker, establish whether it has ended or is still working and preserve its work (`health.md`). Take the cause and its scope (a model, a route, an account or the provider) from the attempt's own evidence, not from the kind of failure; what it does not show is unknown. Never retry blind, and never dispatch a job a live worker may still hold. In the record keep the status or code, a sanitised summary and a pointer to the output, under its task: no raw output, secret or transcript.

| The evidence shows | Then |
|---|---|
| Quota, billing or a rate limit (429) | what it names is limited, until any reset it gives. "Fallback" for work that should not wait; otherwise wait for the reset, never in a loop |
| The route's own lookup finds no client | that route only: another eligible route to the provider, then "Fallback" |
| Login refused or expired | a login, not a missing client: another eligible route, then "Fallback". A login check can be wrong inside a sandbox (`host-codex.md`) |
| Network | check the access your host gives; if the error persists with access confirmed, "Fallback" |
| Model not found or not supported there, or a tool the route lacks | choose again ("Choose"); the provider is not unavailable |
| Any other operational error, a `server_error` at a hand-over for instance | by itself evidence about that attempt on its route: cause and wider scope stay unknown, so it shows no outage of the model or provider and is no refusal. An effect it may have had is uncertain, neither done nor absent: reconcile it at its source before repeating the work (`health.md`, "Keeping a run alive"). Then another eligible route, or "Fallback" for work that should not wait |
| No solution or no progress on a working route | "Escalate" |
| Sandbox, permission or approval refused | your host's rules and `SKILL.md`, "Always"; never a looser setting or another route past it |
| Refusal under a binding policy or an owner limit | never retry, reroute or reword past it (`health.md`) |

## Escalate

When the evidence shows a worker cannot solve its job or has stopped progressing, move up and give the stronger one the task, what was tried, the evidence and the kept work. Slowness or silence alone is not that evidence (`health.md`). Never save tokens by dropping coverage, security or quality.

## Fallback

When a model or provider is not available ("Failures"), use a suitable eligible model of the other or the same provider with the same context and the kept work, without asking, keeping the reviewer independent (`factory-review`, "Who reviews"). If none is suitable, save the work, note in the session record what waits on the unavailable model or provider and continue what you can. That is an active wait, not an owner decision or a parked approval (`health.md`, "Keeping a run alive"; `parallel.md`, "Deployment approval"). While the run is active, at each health check (`health.md`) first apply the controls (`continuity.md`, "Lead") and any permission or approval the route needs. Then retry only recorded waiting work whose earlier attempt has ended, as the probe itself, and not before a reset or condition the evidence named. Return the work when the route is back. Claim nothing that did not happen.

## Record

In the session record, under the task it served, note for each worker attempt:

- its job, the route, provider, model and effort you requested, the lane, profile entry or table row they came from and why they fit the job;
- the actual route, provider, model and effort, from the attempt's authoritative metadata only: your host's own record of that worker, or what the provider's CLI itself reported for the run. A relay's `result.json` `model` and `effort` repeat the options you passed (`null` is the CLI's default), so they show the request. What a worker says it is, is not evidence. What nothing authoritative reports is `unknown`;
- the availability evidence, anything untested it relied on, and any failure, escalation or fallback, each as a sanitised fact with a pointer to its evidence.

Enforce the limits in effect (`intake.md`) and the job's requirements on what is known: the request always, the actual when reported. An actual that is weaker than the job requires, or that a limit excludes, does not meet the requirement: stop using that route as configured, choose again and report it. An `unknown` actual stays unknown, neither compliant nor a breach. Kept per task, this evidence lets a pickup or a later worker on that task continue without repeating discovery (`continuity.md`, "Picking up work").
