# Routing

Choose a model for each worker by its job and the classification, not one model for the whole task.

| Role | For | Claude | Codex |
|---|---|---|---|
| Light | searches, listing, status, mechanical checks | `haiku` | configured model, low effort |
| Standard | implementation, tests, docs, routine fixes | `sonnet` | configured model, medium effort |
| Strong | hard or sensitive design, review, root cause | `opus` | configured model, high effort |

The owner's model rules override this table. Both providers can implement, test, review and fix; share the work by fit, with no quotas, and prefer the provider that did not implement as reviewer.

When a worker cannot solve it or stops progressing, move up and give the stronger one the evidence so far. Never save tokens by dropping coverage, security or quality. Keep small jobs with yourself.
