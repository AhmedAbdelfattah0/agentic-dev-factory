# Record, stop, resume

## Session record

Before writing it, keep it out of Git: add the line `.factory/` to the file named by `git rev-parse --git-path info/exclude`, unless it is there already.

Keep one file, `<main-checkout>/.factory/sessions/<id>.md` (`<id>`: date, time and a short task name). Update it when something matters for continuing:

- objective, references, acceptance criteria;
- classification, delivery mode, plan file and how it was authorised;
- with several tasks, each task's status;
- who did what (`routing.md`, "Record");
- base, branch, worktree, commits;
- checks and review results with the commit they cover;
- open findings, their cause and how many repair rounds;
- resources created and used, external actions started (push, pull request, merge, deploy, ticket);
- parked decisions: the question and the work waiting on it;
- failures met and how they were recovered;
- current lead, and state (active, waiting for owner, stopped, complete).

It is a note, not a log. Git, the pull request and the tracker are the truth about what happened.

## Stop

When the owner says stop: stop your workers and background jobs, keep all work, write "stopped". Do not resume until the owner asks.

## Resume

The owner resumes with the host's own resume, then invokes `factory-run` again; this reloads the skill and its stop check. Read the record, compare it with Git, the pull request and the tracker, and continue from reality. Do not redo valid work, repeat an external action or ask again for an approval already given. A record that says "stopped" is resumed only on the owner's request.
