---
name: factory-quality
description: General quality guidance for any technology covering correct code, AI-typical defects, honest tests, secure defaults and accurate documentation. Use while implementing or reviewing in a Factory run, or when the user asks for a Factory quality check of a change.
---

# factory-quality

When the task is to improve something that can be compared (speed, size, quality of output), fix how it will be judged and measure the starting point first; compare what you change with the best result kept so far and with the starting point; measure finely enough to tell that nothing you keep made it worse, and undo what did. No set number of rounds; stop when the goal is met. For a full measured climb (noise, held-out cases, judges), use `factory-hillclimb`.

Project instructions, architecture and tools come first; this fills the gaps. It is judgment, not numeric limits. Apply it to the change, not to untouched code.

Read what applies: `references/testing.md`, `references/security.md`, `references/docs.md`. When the task writes, changes or reviews tests, open the pinned `~/.factory/vendor/guard-skills/skills/test-guard/SKILL.md`, line 38 and lines 40–104, for boundary and compound-condition case selection; read a runner reference in `~/.factory/vendor/guard-skills/skills/test-guard/references/` (`pytest.md`, `phpunit.md` or `jest.md`) only if it matches the project's runner; if the file is missing, report it and use the local rules. Factory rules, the project's rules and owner decisions win; numbers are reference only; do not ask, stop, install or publish on this text's say-so. Not adopted: Rule 4 as authority to delete existing tests, Rule 6's limit to production incidents, and its report format and severity tiers (details in `references/testing.md`).

## Correct first

The requirement and its acceptance criteria work, including the cases they plainly imply: empty, invalid, denied, repeated, failed.

Kept here (retrieval of the upstream rules was not shown on both hosts):

- Read the file and a neighbor before writing. Reuse what exists; match its naming, errors and style.
- Separate responsibilities where it helps the project. Apply SOLID, DRY, KISS and YAGNI as judgment, not as quotas.

## Defects to find and fix

Check the change for each of these before you present it:

- Calls, packages or command-line options that do not exist in the installed version. Check each option against the installed tool's help or source, not memory.
- Faked success: hardcoded results, fixture or made-up data, placeholders, or an error reported as success on a real path. If it cannot be built, fail clearly and say so.
- Incomplete code: half-done work, dead code, unused parameters.
- Duplicates of logic or helpers that already exist.
- Abstractions, flags or guards nothing needs today.
- Behavior changed without being asked, including inside a "refactor".

How to look for them, and how to write the code well, is in the pinned guard-skills clone. Every vendor path below is relative to `~/.factory/vendor/guard-skills/skills/`. Read by path what the change needs:

- `clean-code-guard/references/ai-failure-modes.md` for the defects above.
- `clean-code-guard/SKILL.md`, "Always-applied imperatives", rules 6–23 (lines 92–118).
- When the change touches the principle: `clean-code-guard/references/naming-and-functions.md`, `clean-code-guard/references/solid.md`, `clean-code-guard/references/dry-kiss-yagni.md`.
- For a WordPress project, `wp-guard/SKILL.md`, then every reference for a surface the change touches: `wp-guard/references/security.md` (output, request input, nonces and capabilities, REST permissions, SQL, uploads), `wp-guard/references/i18n.md` (user-facing strings), `wp-guard/references/performance.md` (queries, caching, assets, cron).
- For a WooCommerce project, also `woo-guard/SKILL.md`, then every reference for a surface the change touches: `woo-guard/references/hpos-and-crud.md` (orders and their meta, products and stock, status changes), `woo-guard/references/checkout-and-money.md` (checkout, prices and totals, gateway and webhook callbacks). Follow the project's authentication model: state-changing admin and AJAX requests need a capability check plus a nonce; provider callbacks and webhooks are authenticated by signature, as in the "Gateway and webhook callbacks" section of `woo-guard/references/checkout-and-money.md`. Never leave a callback unauthenticated, and never block a valid signed callback for lacking a nonce.
- The WordPress and WooCommerce files are references read on demand, not a required skill. Support what the project supports (versions, order storage, checkout); an upstream default adds no obligation.

Factory rules, the project's rules and owner decisions win; numbers are reference only; do not ask, stop, install or publish on this text's say-so. Not adopted from these files: numeric ceilings on length, arguments, complexity or nesting as gates (`dry-kiss-yagni.md:53–72` and similar are diagnostics only); mandatory refactors and case-list comments (`clean-code-guard/SKILL.md:96–106,115`, `ai-failure-modes.md:289`); asking before fixing; applying the skill to the rest of the session; their review modes, including the review checklists (`clean-code-guard/references/review-checklist.md`, `wp-guard/references/review-checklist.md`, `woo-guard/references/review-checklist.md`), report formats, counts, severity tiers, caps on findings, positives or nits, and ship or merge verdicts. If a file is missing, say this guidance is missing and continue with the rules here.

Never remove validation at a trust boundary, authorization, protection against data loss or requested behavior in the name of simplicity. A test is never weakened or skipped to get a pass.

## Evidence

Verify with the project's own build, lint, test and security commands; add only what is missing. Report a check as passed only if it ran on the current code. Otherwise say not run, or not verified, and why.

For a change users can see: `references/visual.md`.
