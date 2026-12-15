# Contributing

Issues and pull requests are welcome. The project is small on purpose.

## Before proposing a change

- Prefer changing a Skill's words over adding code, and a native agent feature over a new script.
- Fix a behaviour you observed. Say how you observed it.
- Do not add fixed limits (files, lines, rounds, agent counts) or mandatory stages.
- Keep Claude Code and Codex both working, and the Factory usable with only one of them.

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
