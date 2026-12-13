# Routing

Choose a model for each worker by its responsibility and the task's classification, not one model for the whole task.

| Role | For | Claude | Codex |
|---|---|---|---|
| Light | searches, listing, status, mechanical checks | `haiku` | configured model, low effort |
| Standard | implementation, tests, docs, routine fixes | `sonnet` | configured model, medium effort |
| Strong | hard or sensitive design, implementation or review, root cause | `opus` | configured model, high effort |

The owner's model rules override this table. Both providers can plan, implement, test, review and fix: share the work by fit, with no quotas, and prefer a reviewer from the provider that did not implement. Keep small jobs with yourself.

## Escalate

When a worker cannot solve it or stops progressing, move up and give the stronger one the task, what was tried and the evidence. Never save tokens by dropping coverage, security or quality.

## Fallback

When a model or provider is not available (missing, login, quota, error), use a suitable model of the other or the same provider with the same context, keeping the reviewer independent. If none is suitable, save the work, continue what you can, resume when one returns, and claim nothing that did not happen.

## Record

In the session record, note for each worker: its job, provider, model, and any escalation or fallback.
