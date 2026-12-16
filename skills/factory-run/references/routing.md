# Routing

Choose a model for each worker by its responsibility and the task's classification, not one model for the whole task.

| Role | For | Claude | Codex |
|---|---|---|---|
| Light | searches, listing, status, mechanical checks | `haiku` | configured model, low effort |
| Standard | implementation, tests, docs, routine fixes | `sonnet` | configured model, medium effort |
| Strong | hard or sensitive design, implementation or review, root cause | `opus` | configured model, high effort |

The owner's model rules override this table. Apply the owner's model rules within each provider. They do not tie planning, building, testing, review or repair to one provider. Respect explicit provider limits for this run (`intake.md`).

For planning, implementation, testing, review and repair, consider both available providers by fit, context and capability. Leading a run gives neither provider a standing role. Apply the independent-review preference when choosing the reviewer (`factory-review`, "Who reviews"). Share the work with no quotas. Keep small jobs with yourself.

## Escalate

When a worker cannot solve it or stops progressing, move up and give the stronger one the task, what was tried and the evidence. Never save tokens by dropping coverage, security or quality.

## Fallback

When a model or provider is not available (missing, login, quota, error), use a suitable model of the other or the same provider with the same context, keeping the reviewer independent. If none is suitable, save the work, note in the session record what waits on the unavailable model or provider and continue what you can. While the run is active, try it again at each health check (`health.md`) and return the waiting work to it when it is back. Claim nothing that did not happen.

## Record

In the session record, note for each worker: its job, provider, model, and any escalation or fallback.
