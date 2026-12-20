# Third-party components

Apart from the quoted instruction excerpts below, this repository contains no third-party source. `scripts/cli.mjs` clones the five required projects below from their own repositories, at pinned commits, into `~/.factory/vendor/`. They keep their own licenses and copyright notices there.

| Project | Used for | Pinned commit | License |
|---|---|---|---|
| [delegate-skills](https://github.com/amElnagdy/delegate-skills) | relays that let one agent run the other as a worker or reviewer | `b61f641b8a84a8be7659de9818cabefbb0e2eefb` | MIT, Copyright (c) 2026 Ahmed Mohammed (amElnagdy) |
| [security-audit-skill](https://github.com/cloudflare/security-audit-skill) | security audit, linked as `factory-security-audit` | `b76cf16b6b6b9d386f37ca15dbc8b4d292c9a7f6` | MIT, Copyright (c) 2025-2026 Cloudflare, Inc. |
| [review-skills](https://github.com/amElnagdy/review-skills) | review guidance | `092f8a83cbb781bc35dc43e26fe69841d529b8c5` | MIT, Copyright (c) 2026 Ahmed Mohammed (amElnagdy) |
| [guard-skills](https://github.com/amElnagdy/guard-skills) | code, test and documentation guidance | `95a54f2e366aafa0c2fd5fb7ee7e9c18e6779bee` | MIT, Copyright (c) 2026 Ahmed Nagdy |
| [design-hillclimb](https://github.com/amElnagdy/design-hillclimb) | design comparisons | `b339976333ea47fb85fc8483bb823443a765912c` | MIT, Copyright (c) 2026 Ahmed Mohammed (amElnagdy) |

The optional lead hand-over also uses the Codex plugin for Claude Code from OpenAI, which you install yourself.

## Quoted excerpts in factory-hillclimb

`skills/factory-hillclimb/references/` quotes sections of seven open-source projects word for word, at pinned commits, between `<!-- upstream ... -->` markers: [hills](https://github.com/autolab-ai/hills), [anthropics/skills](https://github.com/anthropics/skills) (`claude-api/shared/evals`, Apache-2.0, excerpted, otherwise unmodified), [autoresearch-claude-code](https://github.com/drivelineresearch/autoresearch-claude-code), [uditgoenka/autoresearch](https://github.com/uditgoenka/autoresearch), [autoresearch-skill](https://github.com/wjgoarxiv/autoresearch-skill), [rebase-energy/hillclimb](https://github.com/rebase-energy/hillclimb) and [codex-autoresearch](https://github.com/leo-lilinxiao/codex-autoresearch); all MIT except where stated. Their licence texts and copyright notices are in `skills/factory-hillclimb/upstream/LICENSES/`; `upstream/MANIFEST.md` lists what was taken and how it is refreshed, and `tests/upstream.test.mjs` checks the copies.

## Quoted excerpts in factory-run

[Planning examples](skills/factory-run/references/planning-examples.md) quotes the ambiguity taxonomy from github/spec-kit, the builder check from obra/superpowers and the vertical slicing example from addyosmani/agent-skills. All three are MIT-licensed. The [source manifest](skills/factory-run/upstream/MANIFEST.md) links the pinned passages and original licences, distinguishes idea-only references and explains how to refresh and verify the copies.

## Ideas

The guidance in `skills/` was written for this project, informed by [guard-skills](https://github.com/amElnagdy/guard-skills), [review-skills](https://github.com/amElnagdy/review-skills) and design-hillclimb style iterative improvement. A short piece of test guidance in an earlier revision was close to wording in guard-skills, and the bullets in `skills/factory-quality/references/testing.md` and `docs.md` still stay close to guard-skills rules. Its notice is:

```text
MIT License

Copyright (c) 2026 Ahmed Nagdy

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

Product names belong to their owners. This project is not affiliated with or endorsed by Anthropic, OpenAI or Cloudflare.
