# Record, lead, stop, resume

## Session record

Before writing it, keep it out of Git: add the line `.factory/` to the file named by `git rev-parse --git-path info/exclude`, unless it is there already.

Keep one file, `<main-checkout>/.factory/sessions/<id>.md` (`<id>`: date, time and a short task name). It starts with two lines, which `../../scripts/handover.sh` (beside the skills folder of the Factory repository this skill links to) reads (it never edits the record), so put nothing else on them:

```text
Lead: claude <Claude session id>
State: active
```

When the owner rules out Codex, or limits which providers may see the work, add the line `Hand-over: off` as soon as the record exists: the hand-over script then sends nothing.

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

One session leads a run: the one on the `Lead:` line. Two files beside the record (`<record>` without `.md`) override it:

- `<record>.stop` exists: the run is stopped. Do nothing on it.
- `<record>.handover/` exists: `../../scripts/handover.sh` (beside the skills folder of the Factory repository this skill links to) handed the run to the Codex thread named in its `info` file, and Codex leads. Every session except that Codex thread does nothing on the run. The Claude session that handed it over (the id in its `owner` file) keeps its scheduled check, which takes the lead back if Codex ends without finishing (`health.md`); any other session deletes its scheduled check and reports that Codex leads.

Check both, then the `Lead:` line, before acting after any pause, failure, wake-up or resume.

The lead comes back from Codex only through `handover.sh retake <record> <your session id>`, which renames `<record>.handover/` to `<record>.handover-returned-*` and prints `retaken`. It does that only when there is no stop, the record still names that Claude session (or the caller) with `State: active`, and the Codex process is certainly gone (no hand-over script, recorded pid or process for the thread running); otherwise it changes nothing. The rename is atomic, so of all sessions that try, at most one gets the lead. Do not delete or rename `<record>.handover/` yourself, with one exception: if `retake` keeps refusing although the owner has confirmed that Codex and everything it started have ended (a reused pid, or a host where processes cannot be listed), the owner, or a session they ask, writes that session's id on the `Lead:` line and then renames `<record>.handover/` to `<record>.handover-returned-manual-<date>`.

## Stop

When the owner says stop, to any session: first create `<record>.stop`, then write `State: stopped`, stop your workers and background jobs, and delete your scheduled check. If `<record>.handover/` exists, also stop the Codex process named in its `info` file and whatever it started (check it is that process first). Keep all work. Do not resume until the owner asks; then delete `<record>.stop`.

## Resume

The owner resumes with the host's own resume, then invokes `factory-run` again; this reloads the skill and its stop check. Read the record and the files in "Lead". If `<record>.handover/` exists and the owner asked this session to lead, first write your own id on the `Lead:` line (the directory still keeps every other session off the run), then make sure the Codex process is stopped (the owner's job, or yours if they ask), then run `handover.sh retake <record> <your session id> --owner-asked`; continue only if it prints `retaken`, otherwise report why. Otherwise, if the owner asked, the session they resumed and re-invoked the skill in writes its own id on the `Lead:` line. A session that took the lead back from Codex also reads `codex.log` in the returned directory (Codex's work is in Git and the record, not in your conversation), and checks for workers or jobs Codex started that are still running before it repeats any work. Restore the scheduled check (`health.md`). Then compare the record with Git, the pull request, the tracker and the deployment record, and continue from reality:

- an external action recorded as started but not confirmed (push, merge, deploy, ticket change) is checked first and never simply repeated;
- work, checks and reviews still valid for the current commit are kept; only what a later change affects is redone;
- approvals already given stay given.

A record that says "stopped" is resumed only on the owner's request.
