# Make the next change easier

Use for repeated logic or a proposed refactor. Pick a concrete change the contract makes plausible. Which sites would have to change together, and **for the same reason**? Which callers must be free to change independently?

- Leave a cohesive function alone if splitting it only makes readers follow more calls. Name an obscure decision locally if that explains the branch. Extract a pure calculation if it separates a rule from I/O. Share the rule when independent copies can disagree; keep unrelated policies separate even if their expressions match today.
- For example, if two exporters must apply the same discount and rounding rule, calculate it in one place and check both outputs around the rounding boundary. Keep format-specific rendering local. If one rounds per line and the other per invoice by design, a shared rounding policy with caller switches obscures the difference.

Before moving a branch, trace who relies on it. Compare the sequence of reads, checks, writes, failures and compensation before and after. What can change between reads? Which errors reach the caller, when, and what state remains?

- Reading a record's version before a write detects a conflicting writer; reading it afterwards checks what actually landed. Share comparison logic if useful, not the observed value. Collapsing `refused` and `uncertain` into failure can roll back work after the record already changed.
- Removing an `async` wrapper can turn a rejected promise into a synchronous throw if the wrapped call throws before returning. Exercise that caller's error path, not just successful resolution.

Run affected checks against the same inputs and compare observable results and ordering, separating any intended bug fix from the refactor. Can a reviewer locate the next rule change and explain recovery without guessing? If the benefit disappears or protection changes, don't keep the refactor. In Python projects already using Ruff, inspect `SIM102` in context; a nesting diagnostic isn't permission to apply an unsafe fix.

Method adapted from `amElnagdy/guard-skills@95a54f2` (clean-code-guard) and `addyosmani/agent-skills@57d90c8` (code-simplification), both MIT.
