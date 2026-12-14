# Record, lead, stop, resume

## Session record

Before writing it, keep it out of Git: add the line `.factory/` to the file named by `git rev-parse --git-path info/exclude`, unless it is there already.

Keep one file, `<main-checkout>/.factory/sessions/<id>.md` (`<id>`: date, time and a short task name). It starts with two lines, which `scripts/handover.sh` matches exactly, so put nothing else on them:

```text
Lead: claude <Claude session id>
State: active
```

`Lead:` is `claude <session id>` or `codex <thread id, if known>`; `State:` is `active`, `waiting for owner`, `stopped` or `complete`.

Keep `State:` the same as the run state line. Update the rest when something matters for continuing:

- objective, references, acceptance criteria;
- classification, delivery mode, plan file and how it was authorised;
- with several tasks, each task's status;
- who did what (`routing.md`, "Record");
- base, branch, worktree, commits;
- checks and review results with the commit they cover;
- open findings, their cause and how many repair rounds;
- resources created and used, external actions started (push, pull request, merge, deploy, ticket);
- parked decisions: the question and the work waiting on it;
- failures met and how they were recovered.

It is a note, not a log. Git, the pull request and the tracker are the truth about what happened.

## Lead

One session leads a run: the one on the `Lead:` line. Re-read the record before acting after any pause, failure, wake-up or resume. Nothing below happens unless it says `State: active`. If `Lead:` names another session, do nothing on the run, cancel your own background jobs and report who leads.

Change the `Lead:` line only while holding the record's lock: `mkdir <record>.lock` (if it exists, someone else is changing ownership: wait for the next check), then `rmdir` it. `scripts/handover.sh` uses the same lock.

- **Hand-over.** `handover.sh` first writes `Lead: pending take-over by codex from claude <id> (<time>, pid <pid>)`, then `Lead: codex <thread>` and a `Handover:` line with thread, process id and log, or restores the Claude lead and adds a `Handover failed:` line. Keep these lines as history.
- **Abandoned take-over.** A pending line whose pid is gone and with no lock held: restore `Lead: claude <id>` from it and note why.
- **Taking the lead back.** The Claude session named on the latest `Handover:` line keeps its scheduled check and does nothing while Codex leads. It takes the lead back when Codex hands it back (`host-codex.md`), or when the lead is still that thread and its process is gone (`ps -p <pid>`; the log says why).
- **Never** take the lead while the previous lead's process is alive. If the owner asks you to take over, stop that process first.

Any other session that is not the lead deletes its scheduled check.

## Stop

When the owner says stop: first write `State: stopped`, then stop your workers and background jobs, and the Codex lead process named on a `Handover:` line if it is still running. Keep all work. Do not resume until the owner asks.

## Resume

The owner resumes with the host's own resume, then invokes `factory-run` again; this reloads the skill and its stop check. Read the record and refresh ownership as "Lead" says: the session the owner resumed and re-invoked the skill in writes its own id on the `Lead:` line, but never while the previous lead's process is alive. Restore the scheduled check (`health.md`). Then compare the record with Git, the pull request, the tracker and the deployment record, and continue from reality:

- an external action recorded as started but not confirmed (push, merge, deploy, ticket change) is checked first and never simply repeated;
- work, checks and reviews still valid for the current commit are kept; only what a later change affects is redone;
- approvals already given stay given.

A record that says "stopped" is resumed only on the owner's request.
