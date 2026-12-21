# Design decisions

| Decision | Why |
|---|---|
| Skills and native agent capabilities first; no engine, DAG or harness | agents already plan, delegate and use tools; extra machinery added constraints without better results |
| One strategic approval when needed, none for engineering-only plans (candidate, not yet released) | the owner decides reserved outcomes and commitments, not implementation details |
| No limits on files, lines or change size | arbitrary numbers block legitimate work; judge behaviour and risk |
| Independent review of every change; two for sensitive or complex work | the implementer's own check misses defects |
| Each review finding is checked before fixing | reviewers can invent requirements |
| Two reviewers' findings are settled by a fresh adjudicator on evidence, with targeted questions to the reviewer who raised a finding, not by open-ended debate or a vote (candidate, not yet released) | the owner chose evidence-based adjudication over open-ended reviewer debate (ASTF-226) |
| A delivery unit's second review round is a checkpoint: process root cause analysis, then blockers only, non-blockers as linked follow-ups (candidate, not yet released) | successive re-review rounds kept surfacing new findings; the checkpoint pushes quality into the first pass without dropping a gate (ASTF-226) |
| Quality guidance is technology-neutral | per-framework skills duplicated project rules |
| Ownership of a hand-over is a directory created with `mkdir` | earlier lock-and-takeover designs had races |
| Only the owner returns the lead from Codex | every automatic take-back design had a race that could leave two leads |
| A rule the agent ignored becomes a native hook | a written rule alone did not stop a tool that blocks unattended runs |
| Lead hand-over is Claude to Codex only | it relies on the Claude failure hook |
| No automatic recovery after the machine shuts down | out of scope |
