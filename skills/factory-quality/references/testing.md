# Testing

Keep a test only if you can name a defect that would make it fail and that the other tests would let through. There is no target number.

- Assert behavior the caller can see, not internal calls.
- Mock only real boundaries (network, third parties, clock, randomness). Keep the project's own objects real.
- When the query, schema or permission rule is the subject, test it against real infrastructure the project supports.
- Use the values the test built in assertions; a matcher that accepts anything proves nothing.
- Cover the failure and denial paths that matter.
- Merge tests that differ only in values; do not test what the framework already guarantees.
- A bug fix gets a test that fails without the fix. Keep existing regression tests.
- Follow the project's test layout and runner.
