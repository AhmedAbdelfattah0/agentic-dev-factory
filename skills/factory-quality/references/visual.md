# Visual verification of a changed screen

Applies to a change that users can see, when an approved design reference exists. Without a reference, verify the screen works, record `visual comparison: not applicable` and do not invent one.

1. **Find the reference:** ticket, attachments, design links, approved screenshots, project design files and rules. A project's own design gate applies as well. If a reference exists but cannot be opened, say so; never claim conformity.
2. **Run the real application** and open the pages and states the change touches: the viewports, themes, directions and states (empty, error, loading, signed out) that are in scope. Use what the project and host already have (a browser tool, Playwright).
3. **Capture screenshots** of the running screen, and of the reference in the same state where it can be rendered. Reading HTML or CSS is not evidence.
4. **Compare the images by looking at them:** layout, spacing, type, colour, alignment, components. Judge each difference: matched, acceptably different (say why), or materially inconsistent. No pixel thresholds unless the ticket or design sets one.
5. **Fix** material in-scope differences, capture again. What is not fixed is reported before delivery.
6. **Keep the evidence:** reference and implementation images with the state they show, the differences, the fixes and the result, in the run's record and linked from the pull request or report. Screenshots must not contain real user data or secrets.

This adds to functional tests, accessibility, security and code review; it replaces none.

For interactive screens use “Verify changed behavior” in `~/.factory/vendor/design-hillclimb/skills/design-hillclimb/references/behavior-pass.md` for applicable flow checks, not council dispatch or optional review rules. Preference never certifies BR-142 conformity. Factory rules, the project's rules and owner decisions win; numbers are reference only; do not ask, stop, install or publish on this text's say-so.
