# Record, lead, stop, resume

## Session record

Before writing it, keep it out of Git: add the line `.factory/` to the file named by `git rev-parse --git-path info/exclude`, unless it is there already.

Keep one file, `<main-checkout>/.factory/sessions/<id>.md` (`<id>`: date, time and a short task name). It starts with two lines, which `../../scripts/handover.sh` (beside the skills folder of the Factory repository this skill links to) reads (it never edits the record), so put nothing else on them:

```text
Lead: claude <Claude session id>
State: active
```

When the owner rules out Codex, or limits which providers may see the work, add the line `Hand-over: off` as soon as the record exists: and, under it, `Conversation: <Claude session id>` for every Claude session that works on this run (never remove these lines, also when the `Lead:` changes): the hand-over script then sends nothing from those conversations, for this run or any later one. A new conversation is needed to hand over again.

`Lead:` is `claude <session id>` or `codex <thread id, if known>`; `State:` is `active`, `waiting for owner`, `stopped` or `complete`.

Keep `State:` the same as the run state line. Update the rest when something matters for continuing:

- objective, references, acceptance criteria;
- classification, delivery mode, plan file and how it was authorised;
- for each task's planning debate, the debater's provider and model, points raised, evidence and how each point was settled;
- with several tasks, each task's status;
- who did what (`routing.md`, "Record");
- base, branch, worktree, commits;
- checks and review results with the commit they cover;
- for each review debate, the trigger, parties, evidence and resolution;
- for each underlying cause, a short id, the findings it covers, which are open, and each round's fix and re-review result;
- for each root cause analysis, the evidence, why each fix failed, the root cause, the materially different approach and how to verify the cause is resolved;
- resources created and used, external actions started (push, pull request, merge, deploy, ticket);
- unavailable models or providers and the work waiting on them;
- parked decisions and owner-only requests: the question, the state you checked and the authorised tools you tried first, and the work waiting on it;
- failures met and how they were recovered.

It is a note, not a log. Git, the pull request and the tracker are the truth about what happened.

## Lead

One session leads a run: the one on the `Lead:` line. Two files beside the record (`<record>` without `.md`) override it:

- `<record>.stop` exists: the run is stopped. Do nothing on it.
- `<record>.handover/` exists: `../../scripts/handover.sh` (beside the skills folder of the Factory repository this skill links to) handed the run to the Codex thread named in its `info` file. Any other session does nothing on the run, deletes its scheduled check and reports that Codex leads; the session that handed over keeps its check, only to report a Codex that ends (`health.md`).

Check both, then the `Lead:` line, before acting after any pause, failure, wake-up or resume. Nothing takes the lead back automatically: only the owner returns it (stop the Codex process, delete `<record>.handover/`, resume). If Codex has ended with the run unfinished, the session that handed over only reports that and these steps; it does not take the lead. Before repeating any work, check for processes Codex started.

## Stop

When the owner says stop, to any session: first create `<record>.stop`, then write `State: stopped`, stop your workers and background jobs, and delete your scheduled check. If `<record>.handover/` exists, also stop the Codex process named in its `info` file and whatever it started (check it is that process first). Keep all work. Do not resume until the owner asks; then delete `<record>.stop`.

## Resume

The owner resumes with the host's own resume, then invokes `factory-run` again; this reloads the skill and its stop check. Read the record and the files in "Lead". If the owner asked, the session they resumed and re-invoked the skill in writes its own id on the `Lead:` line. A Claude lead restores the scheduled check (`health.md`). A Codex lead has none and follows `host-codex.md`, "Stop check", instead. Then compare the record with Git, the pull request, the tracker and the deployment record, and continue from reality:

- an external action recorded as started but not confirmed (push, merge, deploy, ticket change) is checked first and never simply repeated;
- work, checks and reviews still valid for the current commit are kept; only what a later change affects is redone;
- approvals already given stay given.

A record that says "stopped" is resumed only on the owner's request.
