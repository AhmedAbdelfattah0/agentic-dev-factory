# Health

- What you announce, start in the same turn.
- Use a finished result as soon as it arrives.
- A quiet or slow operation is not a failed one. Before restarting it, look at the process, output and errors, and never run a second copy of a healthy one.
- When something repeats or stops making progress, find the root cause and change the approach. Keep going while there is a safe route with progress; take an equal alternative if one path is closed.
- A worker or provider that fails: use another and pass on what was learned. If none works, save the work, say so and continue what you can.
- If the fault is in the Factory itself, work around it now and note it in the report for a separate fix. Do not edit the Factory's own files during a project run.

## Keeping a run alive between turns (Claude Code)

The Stop check in this skill runs only in the turn that invoked the skill. It does not run in turns started by a background notification or a later message. So, before you end a turn while the run is active, make sure exactly one recurring scheduled check exists (`CronCreate`, every few minutes) with this prompt, filled in:

> Factory health check, record `<path>`: if the run is active and work is announced but not running, a finished result is unused, or authorised work is idle, do it now. If something looks stuck, check process state and output first; time or silence alone proves nothing. Never start a second copy of running work. Then end with the state line.

Delete it (`CronDelete`) when the run is complete, stopped or waiting for the owner. It fires only while the session is idle, so it does not interrupt work.
