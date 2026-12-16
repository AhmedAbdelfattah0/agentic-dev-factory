---
name: factory-review
description: Independent, evidence-based review of a committed change against its requirements and acceptance criteria, with each finding checked for legitimacy before anything is fixed. Use when factory-run reaches review, or when the user asks for a Factory review of a branch, commit range or pull request.
---

# factory-review

Show whether the change does what was asked, safely, with evidence. No findings is not the same as verified.

## What gets reviewed

A committed candidate: base and head commit. Give the reviewer:

- the original request or ticket, with acceptance criteria and owner decisions;
- the approved plan, if there is one;
- the base, the head and the project's instruction files;
- the checks already run, their results, and what was not run;
- for a visible change with a design reference: the reference and the screenshots of the running result. The reviewer compares the images itself and does not rely on the implementer's verdict.

Do not give it your opinion, your summary of the diff, or another reviewer's findings.

Used on its own: take these from the user, the ticket and the repository. If no requirement exists anywhere, say so and review against the stated intent. Report the classified findings and change nothing unless the user asked for fixes.

## Who reviews

Simple work: one reviewer in a fresh context, never the implementer. In-between work: as the risk needs. Complex or sensitive work: two blind reviewers, preferably one Claude and one Codex, with the same brief, neither seeing the other's findings or the implementer's opinion. If the work turns out more sensitive during the run, add what is now required. A single reviewer comes from the provider that did not implement the change where possible. A personal or project table of model names says which model to use within a provider, not that the review must stay with the implementer's provider. When a provider is unavailable, use separate fresh contexts of the available one, one for each reviewer needed, and record each as a same-provider review. Dispatch as in `../factory-run/references/host-claude.md` or `../factory-run/references/host-codex.md`, section "Independent reviewer".

No usable reviewer result means **not reviewed**. Say so; do not stand in for the reviewer yourself.

## Reviewer brief

In a Factory run, start the brief with the worker line and the sentence below it (`../factory-run/references/execute.md`, "Build").

Ask for:

1. Read the diff and the code around it yourself.
2. A verdict for **every** requirement and acceptance criterion, including necessary implicit behavior: **Met**, **Not met** or **Not verified**, with evidence (file and line, test, command output).
3. Look, where it applies, at scope, behavior, quality, security, tests, documentation and effects on other code. Use `factory-quality`. If the change fixes an existing defect, check that it shows one of the proofs in this brief and fixes only what that proof requires. (As lead, copy the list of proofs from "Defects outside the task" into the brief.)
4. Findings, each with the problem, the evidence, the impact and why it is a defect. A severity or a confidence score is not evidence.
5. Report only. Change nothing: read with `git show` and `git diff`, never check out or switch branches in their worktree. Delete any temporary copy you made.

Set no limit on the number of findings and no word, line or size limit on the report, findings or any confirmation.

## After the report

### 1. Check legitimacy before changing anything

Check the report itself and read the code behind each finding. Reject anything built on an invented requirement, limit or architecture, or on personal preference. Classify each finding yourself on its evidence: a reviewer's label ("non-blocking", "minor", "nit", a severity) is not a class. A proven gap inside the task, a test that would not catch a break in the intended behavior included, is valid in scope and fixed.

| Class | Action |
|---|---|
| Valid, in scope | Fix, without asking for approval |
| Partly valid | Fix only the proven part |
| Wrong | Reject, with the evidence |
| Out of scope | See below |
| Unverified | Get the evidence; do not change code on a guess |

If reviewers contradict each other, debate the point with both. Send each the evidence on both sides. If you would reject or narrow a finding, debate it with the reviewer who raised it. Give that reviewer the counter-evidence before treating the finding as rejected or narrowed. In either case, settle the point on evidence first. Record each debate's trigger, parties, evidence and resolution in the session record (used on its own: in the report). Ask nothing further about points all agree on, and add no extra reviewers.

For debate and re-review, use the same reviewer session where the host allows it (`../factory-run/references/host-claude.md` or `../factory-run/references/host-codex.md`, "Independent reviewer"). If the reviewer is unavailable, follow the host's fallback and record it.

Findings from a security review or attack testing are classified the same way.

### 2. Fix and re-review

Group findings by underlying cause. A different reviewer or wording does not make a new cause. In the session record (used on its own: in the report), give each cause a short id and list its findings. Record each round under that id with the fix and the re-review result.

Before any repair edit or dispatch, the lead reads that cause's round history in the record. If the cause has survived two rounds of fix and re-review, record the root cause analysis there before any further edit or dispatch for it. Give the evidence, why each earlier fix failed, the root cause, a materially different approach and how to verify that the cause itself is resolved. Apply that approach and verify the cause is resolved without waiting for an owner prompt or approval. Ask the owner only if the new approach would change the goal or functional scope. Handle distinct causes normally. This is not a limit on reviews and not a reason to stop.

Re-run the affected checks and commit. Send the finding and the fix back to the reviewer who raised it for targeted re-review of the fix and what it affects. A repeat full blind review does not count as targeted re-review. Keep evidence that the fix did not touch; widen the review only if the effect is wider.

## Defects outside the task

A defect that already existed is fixed here only with proof of at least one of:

- an approved requirement or acceptance criterion fails because of it;
- the function being delivered is unsafe because of it;
- this change caused the regression;
- a check that is already mandatory fails on it;
- it blocks the merge or delivery.

Show the cause, the link to the goal and why the fix is enough, and fix no more than that. Severity or living in the same file is not enough. The project's approved security policy always applies.

Any other **confirmed** defect is recorded once and never added to this run:

- Project has a board, a backlog file the project names included: update the existing item, or create one. No approval needed. A backlog file is edited in a commit of its own on the run's branch, which the pull request names: it adds a record, not work, and the user's checkout stays untouched.
- Board temporarily unavailable: write it to `<main-checkout>/.factory/pending-tickets.md` and create it when the board is back.
- No board configured: record it in that file and in the report, with evidence, severity and impact. Do not set one up.

Write for the people who read that board or file. Give only what they need to understand the defect and act on it. The item says what the problem is, the evidence, the cause if proven, severity and impact, current and expected behavior, acceptance criteria and the original task. Include nothing the people allowed to read that board or file should not see. No secrets. No private details from other projects. Link it in the report, or say it could not be registered. Unproven claims get no ticket. Keep `.factory/` out of Git (`git rev-parse --git-path info/exclude`).

## Done when

Every requirement and criterion is Met with evidence, the required reviewers have reported, no proven defect affecting the delivery is open, and the evidence matches the current head. A criterion that can be checked here but has not been is missing work: complete it, or report the review as incomplete and open no pull request. Only one that can be proven solely outside this run (a hosted or post-merge step, or evidence only the owner or another outside party can give) may stay Not verified, stated as such in the pull request and report. Not verified allows the pull request; it never counts as Met, so it never allows closing the ticket.

## Result

Each reviewer (provider, model, same-provider or not), base and head, the verdict table, findings with their classification and outcome, and what was not verified.
