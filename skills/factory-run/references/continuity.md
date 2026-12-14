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

One session leads a run: the one on the `Lead:` line. Re-read that line before acting after any pause, failure, wake-up or resume. If it names another session, do nothing on the run, cancel your own background jobs and report who leads. Take the lead only when the owner asks you to, or when it is handed back to you, then rewrite the line.

A `Handover:` line records an automatic hand-over from a Claude session to Codex: thread, process id and log. That Claude session keeps its scheduled check but does nothing while Codex leads. It takes the lead back, and continues, when Codex hands it back (`host-codex.md`), or when the run is still active, the lead is still that thread and its process is gone (`ps -p <pid>`; the log says why). A run is handed over at most once; after that the scheduled check is the only retry. Any other session that is not the lead deletes its scheduled check.

## Stop

When the owner says stop: stop your workers and background jobs, and the Codex lead process named on a `Handover:` line if it is still running; keep all work, write `State: stopped`. Do not resume until the owner asks.

## Resume

The owner resumes with the host's own resume, then invokes `factory-run` again; this reloads the skill and its stop check. Read the record. The session the owner resumed and re-invoked the skill in is the lead: write its own id on the `Lead:` line, unless the record shows another lead still running and the owner has not asked to take over. Then compare the record with Git, the pull request, the tracker and the deployment record, and continue from reality:

- an external action recorded as started but not confirmed (push, merge, deploy, ticket change) is checked first and never simply repeated;
- work, checks and reviews still valid for the current commit are kept; only what a later change affects is redone;
- approvals already given stay given.

A record that says "stopped" is resumed only on the owner's request.
