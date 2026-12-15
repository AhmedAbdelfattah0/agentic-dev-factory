# Architecture

Agentic Dev Factory is built skills-first.

The agent is the engine. The Factory is instructions it loads, plus the smallest amount of code for what instructions cannot do.

```
you ──> factory-run ──> intake ─> plan (if needed) ─> implement ─> checks ─> factory-review ─> PR ─> CI ─> deliver ─> report
                          │                              │                        │
                          └─ classify complexity         └─ factory-quality,      └─ other provider where possible
                             and severity                   factory-vapt,
                                                            security audit
```

| Part | Where | Role |
|---|---|---|
| Skills | `skills/` | behaviour; `references/` files load only when a step needs them |
| Installer | `scripts/cli.mjs` (`install.sh` bootstraps it) | symlinks, releases and pinned third-party clones |
| Hand-over | `scripts/handover.sh` | experimental: on a provider error, transfers the Claude lead to a Codex thread, once, with directory-based ownership; only the owner returns it |
| Hooks | `SKILL.md` frontmatter, `settings/factory-hooks.json` | native host hooks |
| Run state | `<your project>/.factory/` | plain Markdown records and `mkdir` claims |

## Optional measured improvement (unreleased)

On `main`, `factory-quality` and the execution guidance can call `factory-hillclimb` when a measurable improvement is justified. It is also a standalone skill. Its decision policy and step-specific references live under `skills/factory-hillclimb/`; the [manifest](../skills/factory-hillclimb/upstream/MANIFEST.md) records the pinned upstream sources, licences and refresh procedure.

The agent measures the baseline, proposes and checks changes, keeps verified gains or reverts rejected candidates, and records the evidence in `.factory/hillclimb/<run>.md` for Factory runs. This introduces no new engine, service or mandatory workflow stage.

## Sessions working together

Independent sessions in one project coordinate only through `.factory/`: an atomic claim per task, and notes about heavy work and shared resources. There is no central scheduler and no resource admission rule. The owner's concurrency cap includes merged tasks awaiting Full Ship delivery, unless parked.

## Delivery evidence

Checks and reviews apply to the exact commit they ran on. A change after them repeats what it affects. An unverified criterion is reported as unverified; the ticket stays open until every acceptance criterion is verified. Required deployment prerequisites must be satisfied before triggering deployment.
