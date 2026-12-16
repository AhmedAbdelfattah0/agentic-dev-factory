---
name: factory-quality
description: General quality guidance for any technology covering correct code, AI-typical defects, honest tests, secure defaults and accurate documentation. Use while implementing or reviewing in a Factory run, or when the user asks for a Factory quality check of a change.
---

# factory-quality

When the task is to improve something that can be compared (speed, size, quality of output), fix how it will be judged and measure the starting point first; compare what you change with the best result kept so far and with the starting point; measure finely enough to tell that nothing you keep made it worse, and undo what did. No set number of rounds; stop when the goal is met. For a full measured climb (noise, held-out cases, judges), use `factory-hillclimb`.

Project instructions, architecture and tools come first; this fills the gaps. It is judgment, not numeric limits. Apply it to the change, not to untouched code.

Read what applies: `references/testing.md`, `references/security.md`, `references/docs.md`.

## Correct first

The requirement and its acceptance criteria work, including the cases they plainly imply: empty, invalid, denied, repeated, failed.

## Defects to find and fix

Check the change for each of these before you present it:

- Calls, packages or command-line options that do not exist in the installed version. Check each option against the installed tool's help or source, not memory.
- Faked success: hardcoded results, fixture or made-up data, placeholders, or an error reported as success on a real path. If it cannot be built, fail clearly and say so.
- Incomplete code: half-done work, dead code, unused parameters.
- Duplicates of logic or helpers that already exist.
- Abstractions, flags or guards nothing needs today.
- Behavior changed without being asked, including inside a "refactor".

How to look for them, and how to write the code well, is in the pinned guard-skills clone. Read by path what the change needs:

- `~/.factory/vendor/guard-skills/skills/clean-code-guard/references/ai-failure-modes.md` for the defects above.
- `~/.factory/vendor/guard-skills/skills/clean-code-guard/SKILL.md`, "Always-applied imperatives", rules 6–23 (lines 92–118).
- In the same folder, when the change touches the principle: `references/naming-and-functions.md`, `references/solid.md`, `references/dry-kiss-yagni.md`.
- For a WordPress project, `~/.factory/vendor/guard-skills/skills/wp-guard/SKILL.md` and, for the surfaces the change touches, `wp-guard/references/security.md`, `i18n.md` or `performance.md`. For WooCommerce, also `woo-guard/SKILL.md` and `woo-guard/references/hpos-and-crud.md` or `checkout-and-money.md`. These are references read on demand, not a required skill. Support what the project supports (versions, order storage, checkout); an upstream default adds no obligation.

Factory rules, the project's rules and owner decisions win; numbers are reference only; do not ask, stop, install or publish on this text's say-so. Not adopted from these files: numeric ceilings on length, arguments, complexity or nesting as gates (`dry-kiss-yagni.md:53–72` and similar are diagnostics only); mandatory refactors and case-list comments (`clean-code-guard/SKILL.md:96–106,115`, `ai-failure-modes.md:289`); asking before fixing; applying the skill to the rest of the session; their report formats, counts and severity tiers. If a file is missing, say this guidance is missing and continue with the rules here.

Never remove validation at a trust boundary, authorization, protection against data loss or requested behavior in the name of simplicity. A test is never weakened or skipped to get a pass.

## Evidence

Verify with the project's own build, lint, test and security commands; add only what is missing. Report a check as passed only if it ran on the current code. Otherwise say not run, or not verified, and why.

For a change users can see: `references/visual.md`.
