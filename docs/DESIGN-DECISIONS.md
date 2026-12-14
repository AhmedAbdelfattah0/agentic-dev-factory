# Design decisions

| Decision | Why |
|---|---|
| Skills and native agent capabilities first; no engine, DAG or harness | agents already plan, delegate and use tools; extra machinery added constraints without better results |
| One approval, on the final plan only, and only when the work needs a plan | routine questions stall autonomous work |
| No limits on files, lines or change size | arbitrary numbers block legitimate work; judge behaviour and risk |
| Independent review of every change; two for sensitive or complex work | the implementer's own check misses defects |
| Each review finding is checked before fixing | reviewers can invent requirements |
| Quality guidance is technology-neutral | per-framework skills duplicated project rules |
| Ownership of a hand-over is a directory created with `mkdir` | earlier lock-and-takeover designs had races |
| The lead comes back from Codex only by renaming that directory (`handover.sh retake`), after the Codex process is certainly gone | a single atomic rename has one winner; earlier take-back designs had two writers editing the record |
| A rule the agent ignored becomes a native hook | a written rule alone did not stop a tool that blocks unattended runs |
| Lead hand-over is Claude to Codex only | it relies on the Claude failure hook |
| No automatic recovery after the machine shuts down | out of scope |
