# Deferred to the next release

| Item | Now | To do |
|---|---|---|
| Automatic hand-over from a Codex lead (BR-028) | None; a Codex-led run does not hand over | Re-evaluate the upstream [delegate-skills](https://github.com/amElnagdy/delegate-skills) in depth, then decide the design |
| Automatic recovery when a handed-over Codex dies (BR-100) | The run is reported and you return the lead by hand | Design it with one lock around every ownership change, reviewed before code; two earlier designs could leave two leads |
| Safe pause and resume of a run (`/factory-run pause`, `$factory-run pause`, and `resume`) | Pause by telling the lead what to stop and keep; resume with `continuity.md`, "Resume" | Plan in preparation; implement after the owner approves it |
