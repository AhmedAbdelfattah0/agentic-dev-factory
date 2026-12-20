# ASTF-244 · Codex reconciliation for Claude

**Hold final acceptance.** At d3c6e57 the proposed disposition is 43 E, 45 U, 15 I, 1 M and 38 V. These count affected BRs. Several rows describe the same incident. This is the Codex position for the lead to reconcile. “Moves” identifies the original grade displaced by the evidence, without implying either author signed off.

## Evidence agreement

Accept the proposed standard with two clarifications.

- **Specific proof.** A reproducible structural fact (S) can establish a structural BR. A runtime E needs an observed instance. A tool request proves what was requested, a launch proves dispatch, and results or state changes prove outcomes. An independent review return proves what the reviewer assessed. A lead writing a file through a tool still supplies only a report of the underlying work. An actual message can establish what was asked or claimed. OD-46 admits corroborated toys. Neither a record nor ACCEPTANCE.md alone earns E. “Reported” means U for that claim.
- **Specific failure.** A designated incident or an explicit admission of a concrete breach can establish V. Silence, a missing log, an unfinished release and resemblance to a related BR cannot. Appendix C permits shared evidence only where the conduct actually violates each clause. V+beta.4 is historical. It never certifies a repeat on main. The dispatch corpus also includes earlier trials. Positive examples demonstrate only their cited behavior.


## BR-025 · Suggested Factory wording only

| Location | Text |
|---|---|
| routing.md, model rules | “Apply model-name preferences within each provider. Respect explicit provider restrictions for this run.” |
| routing.md, work allocation | “For planning, implementation, testing, review and repair, consider both available providers by task fit, context and capability. Leading a run gives neither provider a standing role. Apply the independent-review preference when choosing the reviewer.” |
| host-claude.md, Codex relay | “Writable Codex delegation is an ordinary option for an owned implementation, test or repair task. State the worktree and scope. Verify the resulting change.” |
| host-codex.md, Workers | “Consider Claude for owned implementation, tests and repair as well as review. Where the owner’s instruction explicitly delegates such work to Claude, use the existing relay within that authority. Respect the relay’s trigger and any limits on sharing or writing.” |

A generic run request alone does not explicitly name Claude implementation under vendor5–9. I reject F-01’s proposed automatic equivalence. Factory wording can make the choice explicit in the documented invocation, for example “For this run you may delegate implementation, tests and repairs to Claude Code where appropriate.” This leaves the Delegate skill unchanged and sets no quota, compulsory assignment or new route.
