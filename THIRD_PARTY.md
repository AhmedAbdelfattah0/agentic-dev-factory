# Third-party components

This repository contains no third-party source. `scripts/install.sh` clones the two projects below from their own repositories, at pinned commits, into `~/.factory/vendor/`. They keep their own licenses and copyright notices there.

| Project | Used for | Pinned commit | License |
|---|---|---|---|
| [delegate-skills](https://github.com/amElnagdy/delegate-skills) | relays that let one agent run the other as a worker or reviewer | `b61f641b8a84a8be7659de9818cabefbb0e2eefb` | MIT, Copyright (c) 2026 Ahmed Mohammed (amElnagdy) |
| [security-audit-skill](https://github.com/cloudflare/security-audit-skill) | security audit, linked as `factory-security-audit` | `b76cf16b6b6b9d386f37ca15dbc8b4d292c9a7f6` | MIT, Copyright (c) 2025-2026 Cloudflare, Inc. |

The optional lead hand-over also uses the Codex plugin for Claude Code from OpenAI, which you install yourself.

## Ideas

The guidance in `skills/` was written for this project, informed by [guard-skills](https://github.com/amElnagdy/guard-skills), [review-skills](https://github.com/amElnagdy/review-skills) and design-hillclimb style iterative improvement. A short piece of test guidance in an earlier revision was close to wording in guard-skills, whose notice is:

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
