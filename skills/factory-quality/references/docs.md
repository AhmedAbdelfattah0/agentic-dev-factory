# Documentation

Update every document this change makes wrong, including ones you did not otherwise touch, so it matches what the code really does; add no others.

How to check documentation claims is in the pinned guard-skills clone. Read by path:

- `~/.factory/vendor/guard-skills/skills/docs-guard/SKILL.md`, "The Rules", rules 1–7 (lines 30–46).
- `references/verification.md` in the same folder, for checking each claim against the source.
- `references/code-samples.md` for examples, and `references/docstrings.md` for docstrings, PHPDoc or JSDoc.

Factory rules, the project's rules and owner decisions win; numbers are reference only; do not ask, stop, install or publish on this text's say-so. Rule 5's version tags apply only when the project tracks versions; follow the project's version policy and add no versioning duty beyond it. Not adopted: documents or docstrings this change does not need; questions to the user where verification.md suggests one (report what you could not verify instead); the review mode, including the review checklist (`docs-guard/references/review-checklist.md`), its claim counts, publish verdict and cap on positives, and the report format and severity tiers. If a file is missing, say this guidance is missing and continue with the rules here.

These hold either way:

- Run the examples you write or change, or say they were not run.

Kept here (Codex did not open the docs-guard rules in validation):

- After a rename or behavior change, search every document for the old name (docs-guard Rule 6).
- Describe what the code does. If comments or specs disagree with it, report the disagreement.
- No claims without a source (performance, compatibility, "secure"), and no filler.
