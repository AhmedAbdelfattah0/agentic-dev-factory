# Documentation

When a name, default, contract or example changes, update every document this change makes wrong, including ones outside the diff; add no others. Preserve accurate historical and version-specific text.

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

## Which source can settle this claim?

Split a sentence into claims and identify the audience, version and conditions for each. Search for the old name **and** the old behavior in guides, examples and inline documentation. Check the resolved version (lockfile, installed tool or pin), not just a permitted range. For “since”, compare release records or tagged definitions.

- **Exists?** Find the definition, export, parser or route registration; repeated usage isn't a definition.
- **Takes effect?** Follow the value through defaults, overrides and conversions to the consumer. Compare the actual result with and without the override. Run changed examples safely with the documented prerequisites in an authorised setting; name any unrun example, why and what remains unverified.
- **Required?** Find the approved decision or contract. If implementation differs, cite both, correct the in-scope defect and recheck. Never rewrite the obligation to fit a bug.

Suppose a versioned guide correctly gives the old retry default as zero. The current parser defaults to three, but a deployed profile overrides it to one. Correct “this profile retries three times” only after checking the consumer: does one mean a retry or the total attempt count? Keep the old guide and the accurate parser description. If the profile cannot be inspected, document only the verified default and report the gap.

Keep the supporting location or observed result with each material claim in existing notes or review findings. Read the cited section: even a working link can point to the wrong rule. A local checker such as lychee, if available, checks navigation, not meaning; an inaccessible target alone doesn't disprove the claim. Don't send private text or URLs to outside services.

Claim checks adapted from `amElnagdy/guard-skills@95a54f2` (docs-guard, MIT).
