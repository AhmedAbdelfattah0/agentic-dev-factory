---
name: factory-quality
description: General quality guidance for any technology covering correct code, AI-typical defects, honest tests, secure defaults and accurate documentation. Use while implementing or reviewing in a Factory run, or when the user asks for a Factory quality check of a change.
---

# factory-quality

When the task is to improve something that can be compared (speed, size, quality of output), fix how it will be judged and measure the starting point first; compare what you change with the best result kept so far and with the starting point; measure finely enough to tell that nothing you keep made it worse, and undo what did. No set number of rounds; stop when the goal is met. For a full measured climb (noise, held-out cases, judges), use `factory-hillclimb`.

Project instructions, architecture and tools come first; this fills the gaps. It is judgment, not numeric limits. Apply it to the change, not to untouched code.

Read what applies: `references/testing.md`, `references/security.md`, `references/docs.md`.

## Correct first

- The requirement and its acceptance criteria work, including the cases they plainly imply: empty, invalid, denied, repeated, failed.
- Read the file and a neighbor before writing. Reuse what exists; match its naming, errors and style.
- Separate responsibilities where it helps the project. Apply SOLID, DRY, KISS and YAGNI as judgment, not as quotas.

## Defects AI tends to write

- Calls, options or packages that do not exist in the installed version. Verify them.
- Faked success: hardcoded results, fixture data or placeholders on a real path. If it cannot be built, fail clearly and say so.
- Half-done work, dead code, unused parameters.
- Errors swallowed or turned into an empty success.
- Abstractions, flags or guards nothing needs today.
- Duplicates of existing helpers; a new dependency for something trivial.
- Plausible but wrong logic copied from a similar place. Derive it from the requirement.
- Behavior changed without being asked, including inside a "refactor".

Never remove validation at a trust boundary, authorization, protection against data loss or requested behavior in the name of simplicity. A test is never weakened or skipped to get a pass.

## Evidence

Verify with the project's own build, lint, test and security commands; add only what is missing. Report a check as passed only if it ran on the current code. Otherwise say not run, or not verified, and why.

For a change users can see: `references/visual.md`.
