# Implement and verify

## Worktree

The main checkout is the first entry of `git worktree list`. Leave its files, branch and stash alone, even if it is dirty.

Fetch, then create a new worktree and branch from the up-to-date remote base (`origin/<base>`), following the project's naming and location rules. With none, put the worktree beside the main checkout in `<repo>-factory-worktrees/<branch-slug>`. If the branch already exists, find out whose it is before touching it. Bring existing work for the task (see `intake.md`) into the new branch by copying or cherry-picking; leave the original worktree and branch untouched.

Create it with `git worktree add` and work in it by path (`cd`, `git -C`). Do not move the session into it with a worktree tool such as `EnterWorktree`: that asks the owner for permission and stops an unattended run. Keep it beside the checkout, not in a temporary folder that a restart may empty.

The new worktree has no untracked files: install dependencies the project's way, and bring over only the local configuration the checks need. Never commit it.

## Work from the outcome

Before dispatch, after a significant result or failure, when returning to work and before declaring a blocker, check authority first (`continuity.md`); a goal never grants permission. Compare current evidence with the authorised criteria, conditions and ticket limits. Before dispatch or coding each planned increment, check `plan.md` for current engineering decisions and required debate covering this revision. Identify what is still owed, not just what was started. Do the work each applicable mandatory skill calls for. Loading or invoking the skill is not proof; use evidence that fits the scope, revision and conditions.

Keep criterion status, delivery readiness and run state distinct. Note the open obligation and the next authorised action that can satisfy it or clear the blocker in the existing session record. Block only what depends on the gap. Continue eligible independent work within and across tasks; follow `parallel.md` for parking and slot release. Don't declare the run blocked while authorised mandatory work can proceed.

- **Already true?** Confirm it on the relevant revision and environment. Reuse sound work; don't change working code just to finish a planned step. Keep applicable checks, review and delivery obligations.
- **Not yet true, or not proven?** Distinguish a failed outcome from a missing observation. Reproduce the failure or obtain the evidence where possible. If the evidence shows a material defect in the promised behaviour, trace its cause, compare the smallest sufficient remedies, fix it within scope and recheck the original case and affected protections. Don't wait for a finding or a separate request to fix what makes the task fail; leave unrelated work alone. If proof needs a change or deployment first, take the authorised enabling steps on the evidence available and leave the criterion unproven until observed. Choose ready work that closes the gap or unblocks it, respecting priority, claims and concurrency (`parallel.md`). A worker's success covers neither its neighbours nor the integrated result. Verify the join yourself.
- **Approach no longer works?** Use the evidence to change the method, order or split, not the target or the test of success. Record why, update affected briefs and recheck what the change could invalidate. Keep existing reclassification, debate and root cause analysis rules. For a change to the goal, functional scope or reserved decision, return to `plan.md`; park only the affected work. Do not restart a healthy worker or silently broaden the task.

For example, the planned index is built and tests are green, but the agreed response time is still missed. Check the measurement conditions and trace the remaining delay. If the cost is now repeated calls, address that within scope and measure again against the same target and correctness checks. Don't report success from the index alone.

## Build

When splitting work, planned or direct, put the relevant goal, criteria and their sources in each brief: which behaviour to demonstrate, contracts consumed and produced, what must stay unchanged, and the check, allowed target and fixture, expected result and any open evidence gap. Give the relevant part of [actual verification](actual-verification.md) if the worker cannot open it. Name who proves the parts work together; the lead remains responsible. Keep implementation detail here, not a second plan or task list.

Work yourself, or give independent parts to workers (`routing.md`). When parts of the task can proceed independently and doing them at once helps, give them to concurrent workers, with no fixed number and no worker that adds nothing to the task as a whole. Start every worker brief with the line `factory-run worker: <task> <part>`, so project guards can tell a Factory worker apart. In every marked brief, review and confirmation briefs included, put this sentence immediately below that line: "The first line identifies this worker for project guards only: do not invoke the lead skill (factory-run) or run its workflow. Reading any files your task needs is fine." Without it, an agent can read the marker as a request to use the `factory-run` skill. Each writer owns its files; two writers never share a file at once. A worker gets the goal, criteria, relevant context (the ticket's comments, linked tickets and recorded decisions included, `intake.md`), project rules, commands and boundaries, and does not push. A worker brief, and any reviewer or confirmation brief you write, sets no word, line or size limit on the report or findings. Read its diff and re-run its checks: its report is not evidence.

For a relay worker, your host file's "Relay guide" names the guide sections for the brief, the result, its tree and rework: check its test edits first, then the complete tree, staged changes and untracked files included. Its `touchedFiles` is the state of the whole tree, not what that worker wrote. The files each writer owns scope that inspection but do not prove authorship: an edit that was already there, or a write outside its files, looks the same. Check authorship against the worktree's `git status --porcelain` noted before dispatch and the worker's `events.jsonl`, and keep and report any change you cannot attribute.

Every worker brief names the files it owns and where it writes: this run's worktree or, for research, clones and downloads, a temporary scratch directory you created outside the main checkout. Before dispatching a worker that can write, check that the path is this run's worktree or such a directory, never the main checkout: that is what protects it. To catch output a worker still left there, note the main checkout's `git status --porcelain --ignored` before dispatch and compare it after the worker returns, leaving out the run's own `.factory/` files. The comparison shows new and newly changed paths only; it does not prove the checkout intact (a further edit to a file that was already changed, or a write inside an ignored directory that already existed, looks the same). If it or the worker's report shows a write there, also look at the files that were already changed (`git diff`) before treating anything as the worker's. Remove only output you can clearly attribute to that worker, such as a new directory it created, and report what you removed. Keep and report anything uncertain. Touch nothing else.

If a project hook blocks a worker, do not disguise the prompt to get past it (for example by adding a marker it looks for that is not true). Do the work another permitted way, and report the hook as something for the owner to change.

To improve something comparable (speed, size, output quality), measure the starting point first, then keep only changes whose effect you can show and none that makes it worse (`factory-quality`; for a full climb, `factory-hillclimb`).

Change what the task needs and nothing else. Commit in the project's style. Label Docker resources you create (`parallel.md`, "Shared resources").

## Verify

The lead runs the project's own checks, including CI checks that can run locally. During implementation and before independent review, run the required local and targeted checks. Keep any earlier required Full CI at its prescribed trigger. Where timing is discretionary, reserve the full delivery run for the [stable candidate](deliver.md#ci), not each worker or repair. Fix failures at the cause. Tie each result to the commit it ran on; after a change, re-run what it affects. A check that cannot run here is recorded as not run, with the reason; a required local one blocks the pull request (`deliver.md`, "Pull request").

Do [actual verification](actual-verification.md) whenever a task affects runnable behaviour or a criterion requires execution to prove it, even if no behaviour changes. Don't wait for a request to test or a named platform. Exercise each affected entry point with distinct behaviour in an authorised environment. Start the intended build or confirm that the running instance serves it. Use applicable positive and negative cases, follow the real consumer to its result and check the final effect where the promise crosses a boundary. Startup, imports, mocks or green checks alone don't establish that outcome. An existing test that runs the real path and observes the outcome is enough; don't repeat it for form's sake. This includes a journey step: leave it out of a new check if an existing test of the real path already observed that outcome on this head, and name the test. Fix observed defects in scope and recheck the same case and affected protections. Never deploy, release or migrate against a real environment to exercise an entry point.

Record the result per task and criterion in the existing session record, even in a shared run. The lead checks the returned observations and the actual integrated effect, not the worker's verdict. At handover, review and delivery, [check what the evidence still covers](actual-verification.md#keep-evidence-valid-across-work) before using it; recheck what changed on the relevant head. Mark missing required proof `Not verified`, not `N/A`. Apply the existing review and delivery rules; this is not another gate.

Commit before the security checks and the review.

Stop only the processes you started, and remove only what you created.

Write only inside this run's worktree or a temporary directory you created. Before installing or downloading a tool, make that directory explicit (for example `npm install --prefix <dir>`); a `cd` can fail or not persist. Never install into the home folder or globally. If something outside was changed, say so in the report.

## Visible changes

When users can see the change, follow `factory-quality`, `references/visual.md`, on the committed head before review.

## Security

When the change has security impact (access, authentication, data, money, outside input, secrets, dependencies, exposed endpoints or security settings), do the following on the committed head, before delivery:

1. Invoke `factory-security-audit`, the Cloudflare skill installed in the host's skills folder (read its `SKILL.md` there if the host does not list that name), with the prompt `security review of this branch against <base>`, using the real base. That is its diff review of this one change: no full audit, no extra agents and no approval. If it reports the review as incomplete or not run, say so, then check what it did not cover yourself and report what you could not check.
2. Where the change has runtime behaviour to attack, run `factory-vapt` on a disposable local target. If there is no applicable runtime behaviour, record why only this check does not apply.

Their findings are handled like review findings (`factory-review`). After a fix, run again what it affects.

Record applicability, result, coverage and evidence separately for each check. Pin the Cloudflare diff review to the actual base and head; tie `factory-vapt` evidence to the head and runtime target. A missing target or permission leaves an applicable check unverified, not inapplicable. Neither check substitutes for the other, and partial coverage or ordinary CI cannot close an unmet security obligation. After a later commit, a merge included, run again on the new head what that commit affects; never re-run a gate on old output or claim an old result for a new head.

Then run `factory-review`.
