# Contributing

Issues and pull requests are welcome. The project is small on purpose.

## Before proposing a change

- Prefer changing a Skill's words over adding code, and a native agent feature over a new script.
- Fix a behaviour you observed. Say how you observed it.
- Do not add fixed limits (files, lines, rounds, agent counts) or mandatory stages.
- Keep Claude Code and Codex both working, and the Factory usable with only one of them.

## Source-first, value-first development

When designing a new Factory capability or materially improving an existing one:

- Start with the real problem and the outcome the Factory needs. Before writing a new solution, look for relevant native features and existing open-source skills, libraries, tools, harnesses or engines. Reuse adequate prior research rather than repeating it.
- Inspect the actual implementations, not just feature lists. Do not assume our current approach is superior. Prefer a compatible, appropriately licensed upstream method or component used directly, then minimal adaptation; write something new only for a concrete gap not adequately covered by existing solutions. Check licensing, provenance, compatibility and maintenance.
- Adopt only what provides meaningful net value for our workflow: better quality, autonomy, reliability, delivery speed or efficiency. Account for operational and maintenance costs, new dependencies, complexity and duplicated work. Combining complementary strengths is welcome; collecting features just because they are useful elsewhere is not.
- Keep the existing Skills-first architecture and approved requirements. Study engines and harnesses as sources of useful techniques, not as permission to introduce an engine, a new orchestration layer, mandatory stages, arbitrary limits or additional approval gates. Choose the simplest solution that preserves what makes the method useful. For example, keep the questions and decision rules that let someone apply a planning method, not just a summary of its purpose. A design or requirement change reserved for the owner still requires the owner's decision.
- Explain briefly what was reused, adapted, or rejected and why, using evidence proportional to the change. Evaluate improvements on meaningful Factory outcomes without weakening required quality checks or reopening approved rules for debate. Existing evidence can establish value; a new experiment is not automatically required.

This is guidance for developing Agentic Dev Factory itself, not a new step in ordinary Factory runs or a requirement to research external sources for routine maintenance fixes.

## Checking a change

```bash
bash tests/handover.test.sh             # hand-over script, uses stubs
node --test tests/platform.test.mjs      # installer, all platforms
bash tests/install.test.sh              # installer in depth, macOS and Linux
node --test tests/upstream.test.mjs      # quoted upstream excerpts and licences
```

For Skill behaviour, run the Skill on a disposable repository and describe in the pull request what happened, on which host and model. Skill behaviour is not deterministic: one passing run is evidence, not proof.

## Pull requests

- Never include session transcripts, `.factory/` records, credentials, or details of private projects.
- State what was verified and what was not.
- Contributions are under the MIT License.
