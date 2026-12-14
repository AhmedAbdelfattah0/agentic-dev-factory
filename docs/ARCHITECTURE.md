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
| Hand-over | `scripts/handover.sh` | experimental: on a provider error, transfers the Claude lead to a Codex thread, once, with directory-based ownership; `retake` returns it to the Claude session when the Codex process has ended with the run still active |
| Hooks | `SKILL.md` frontmatter, `settings/factory-hooks.json` | native host hooks |
| Run state | `<your project>/.factory/` | plain Markdown records and `mkdir` claims |

## Sessions working together

Independent sessions in one project coordinate only through `.factory/`: an atomic claim per task, and notes about heavy work and shared resources. There is no central scheduler and no resource admission rule.

## Delivery evidence

Checks and reviews apply to the exact commit they ran on. A change after them repeats what it affects. An unverified criterion is reported as unverified.
