# Distinguish causes

Use when the same symptom admits different fixes, failure comes and goes, or a repair isn't making progress.

**What actually failed?** Preserve the first error and the state of that attempt before retrying. Separate later cleanup errors from the original failure. State the input, expected effect and observed difference. Reduce one input or step at a time only while that difference survives. A smaller case that fails in setup instead is a different problem.

**Where did the paths diverge?** Compare a working case: same build, configuration, initial data, dependencies and test order? Follow the wrong value backwards from the consumer through callers or messages. At each boundary compare what went in with what came out. If a test fails only in sequence, compare isolated and ordered runs from clean state; look for the first earlier operation that leaves the relevant state behind.

**Which observation would change the fix?** For each plausible cause predict what must be visible and what would rule it out. Choose the least intrusive observation on which predictions differ. Prefer existing evidence tied to this operation or direct manual observation; extra logging can change timing. Vary the suspected factor alone in an authorised test setting. If both explanations still fit, say what's missing and seek a different observation, not another identical retry.

- A lock replacement throws. Was publication refused, or did the rename take effect before the error? Compare the destination and staged file with their pre-call identities and bytes. If both are intact, that supports `refused` and reversing the associated tree. A replaced destination contradicts refusal; an inconclusive read leaves publication `uncertain`. In either case preserve the first error and recovery evidence without reversing the tree. A later edit after publication is a separate conflict: preserve it through recovery.
- A waiter reports completion but the file is stale. If the producer is merely slow, the waiter should still be pending with only a prior request's event present. If it completes then, check which event it selected. Require the current operation's event and matching output; compare old-only, no event and current completion. A longer wait that happens to pass proves neither cause.

Fix the first proven divergence, not its downstream message. Remove temporary probes, rerun the original full scenario and working control, and keep the distinguishing case as a regression (`testing.md`). Record the prediction, observation, excluded alternative and remaining uncertainty with the result. A clean rerun alone is not a diagnosis.

Method adapted from `mattpocock/skills@dc4eb4d` (diagnosing-bugs), `obra/superpowers@522986d` (root-cause tracing) and `addyosmani/agent-skills@57d90c8` (debugging and error recovery), all MIT.
