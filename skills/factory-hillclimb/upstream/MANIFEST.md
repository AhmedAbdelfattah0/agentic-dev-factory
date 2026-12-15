# Upstream sources of factory-hillclimb

`references/` quotes sections of the projects below word for word, between `<!-- upstream <id> begin -->` and `<!-- upstream <id> end -->` markers. `manifest.json` lists each excerpt with:
- its source repository, pinned commit, path and line range;
- the sha256 of the whole original file;
- the sha256 of the excerpt and its licence.

Each source also records the sha256 of its licence file.

Each project keeps its own licence and copyright notice, copied in full under `LICENSES/`. Apache-2.0 excerpts are marked "Excerpted, otherwise unmodified". The pinned `anthropics/skills` commit has a `THIRD_PARTY_NOTICES.md`, but it does not cover the `claude-api/shared/evals` files, so no NOTICE text applies. This was checked on 15 December 2026.

| Source | Licence | Used for |
|---|---|---|
| [autolab-ai/hills](https://github.com/autolab-ai/hills) | MIT | objective checklist, gaming the metric, resolution, selection, evaluation changes, iron rules, finishing |
| [anthropics/skills](https://github.com/anthropics/skills), `claude-api/shared/evals` | Apache-2.0 | proving an evaluation can be climbed, grader and judge design, baseline control, analysis, de-fluffing, stall diagnosis, failure modes |
| [drivelineresearch/autoresearch-claude-code](https://github.com/drivelineresearch/autoresearch-claude-code) | MIT | locking the evaluation, the noise floor, the decision rule, Git operations |
| [uditgoenka/autoresearch](https://github.com/uditgoenka/autoresearch) | MIT | behaviour-preserving optimisation, what counts as a regression |
| [amElnagdy/design-hillclimb](https://github.com/amElnagdy/design-hillclimb) | MIT | judged quality: double baseline, blind comparison, keep and stop rules |
| [wjgoarxiv/autoresearch-skill](https://github.com/wjgoarxiv/autoresearch-skill) | MIT | evaluator output contract, pivoting on a plateau |
| [rebase-energy/hillclimb](https://github.com/rebase-energy/hillclimb) | MIT | briefs for one improvement, ablation and repair |
| [leo-lilinxiao/codex-autoresearch](https://github.com/leo-lilinxiao/codex-autoresearch) | MIT | honest status |

The following ideas are cited, but no text is copied from them:
- [GEPA](https://github.com/gepa-ai/gepa): cheap screening; per-case winners inform hypotheses.
- [TextGrad](https://github.com/zou-group/textgrad): a critic that does not rewrite.
- [DSPy](https://github.com/stanfordnlp/dspy): settle the metric first.
- [OpenEvolve](https://github.com/algorithmicsuperintelligence/openevolve): cheap checks before expensive ones.
- [skill-reach](https://github.com/google/skill-reach): near-miss probes for Skill triggering.
- [dfrysinger/skills](https://github.com/dfrysinger/skills): reproduce before repairing.
- [obra/superpowers](https://github.com/obra/superpowers): a control without guidance.
- [karpathy/autoresearch](https://github.com/karpathy/autoresearch): the simplicity criterion. It has no licence file.

## Refreshing

There are no automatic updates. To move a source to a newer commit:

1. Clone it at the new commit into an empty scratch folder, and run nothing from it.
2. For each excerpt from that source, diff the original file between the two commits over the recorded range. Read every change for meaning, not only wording, and check the licence again.
3. Replace the text between the markers, update its Factory note, then update `manifest.json`: the commit, the line range, `original_sha256` (sha256 of the whole original file), `license_sha256` if the licence changed, and `excerpt_sha256` (sha256 of the text between the begin line and the end marker, with LF line endings). `node --test tests/upstream.test.mjs` names any excerpt that does not match.
4. Re-run the decision scenarios that the change affects, and get an independent review.

`tests/upstream.test.mjs` checks that:
- every excerpt still matches its recorded hash, is marked exactly once and is listed in `manifest.json`;
- every licence file matches its recorded hash.

The hashes are recorded here, so a deliberate edit to an excerpt together with its hash also passes. The test does not compare against upstream, and it does not check `original_sha256`; step 2 of the refresh does that. It proves the copies are intact, not that they still fit.
