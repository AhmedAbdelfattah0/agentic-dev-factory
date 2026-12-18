# Testing

Add a test only if you can name a defect that would make it fail and that the other tests would let through. There is no target number.

The method is in the pinned guard-skills clone. Before you write, change or judge a test, read by path:

- `~/.factory/vendor/guard-skills/skills/test-guard/SKILL.md`, "What to do" (the question at line 38) and "The Nine Rules" (lines 40–104).
- The runner reference that matches the project, in the same folder: `references/pytest.md`, `references/phpunit.md` or `references/jest.md`.
- For a project that calls LLM APIs, uses an agent framework or wires up telemetry, also `references/llm-app-testing.md`.

Factory rules, the project's rules and owner decisions win; numbers are reference only; do not ask, stop, install or publish on this text's say-so. Not adopted: Rule 4 as authority to delete existing tests (`test-guard/SKILL.md:78–81`); Rule 6's limit to production incidents (`:92–93`; every regression test is kept, below); the reporting format and severity tiers (`:106–125`). The Factory also sets no test-first order; upstream does not require one either. If a file is missing, say this guidance is missing and continue with the rules here.

These hold either way:

- When a query, schema or permission rule is the subject, test it against real infrastructure the project supports.
- Use the values the test built in every assertion, not only for outgoing calls; a matcher that accepts anything proves nothing.
- Cover the failure and denial paths that matter.
- A bug fix gets a test that fails without the fix. Keep every existing regression test, whether or not it came from a production incident.
- Never weaken or skip a test to get a pass.
- Follow the project's test layout and runner.

Kept here (test-guard retrieval was not shown: Codex did not open it in validation):

- Assert behavior the caller can see, not internal calls.
- Mock only real boundaries (network, third parties, clock, randomness). Keep the project's own objects real.
- Merge tests that differ only in values; do not test what the framework already guarantees.

## Would the intended defect fail this test?

Name the assertion and predict its wrong value or effect. Start from a working case. At an inclusive maximum compare the maximum with the next representable value above it. For a compound decision vary each influential condition alone where feasible, holding the others where that condition decides the outcome.

For example, a staged, unpublished batch writes once. With staging absent it writes nothing. With staging present but publication already recorded, it must not write again. Read the supported store before and after for that batch, including the actual values. If the published check disappears, the last case should catch the extra write; the first guards against rejecting everything. A helper call count could stay identical throughout.

For an atomic import, start with a valid batch and then omit a required field in a later row. If preview and save disagree, trace both to the governing rule and reconcile the validators without dropping enforcement at save. Check the safe error, absence of a synthetic protected value in exposed output and absence of partial writes, including the earlier valid row. A rejection alone can hide a committed prefix.

Run the same regression against the defect and the fix, in either order. Keep the test, input, starting state and environment matched; isolate the relevant difference between revisions or use a known faulty variant in an authorised disposable copy. Confirm which code ran and that execution reached the decision and failed at the predicted assertion. Record the versions, environment, command and actual comparison. If the faulty behavior passes, fix the test's reach or assertion and repeat; if comparison is unavailable, identify the gap rather than claiming sensitivity.

No tests selected, unreachable code, an equivalent variant, setup failure, timeout and runner error are not that assertion failing. Inspect the underlying result even if a project already uses compatible mutation tooling: `boxed/mutmut@551a736` (BSD-3-Clause) counts pytest internal error `3` as `killed`. Neither a score nor coverage substitutes for the comparison.

Case selection adapted from `amElnagdy/guard-skills@95a54f2` (test-guard, MIT).
