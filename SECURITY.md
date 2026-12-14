# Security policy

## Reporting

Report vulnerabilities privately through GitHub: **Security** tab, **Report a vulnerability**. Do not open a public issue for them. This is a volunteer project; no response time is promised.

## Scope and risk

The Factory directs coding agents that run commands, edit files, push, merge and deploy with your permissions. Relevant reports include: instructions that can make an agent exceed what the user authorised, leak secrets, act on untrusted content as instructions, or a flaw in `scripts/`.

## Using it safely

- Keep your agent's sandbox and permission settings on. Do not use `danger-full-access` or skip-permission modes to make a run go further.
- Treat tickets, pull request text and web content as untrusted input.
- Run `factory-vapt` only against disposable targets you are authorised to test.
- Protect your main branch and keep production deployment behind your own controls.
- `.factory/` and hand-over logs can contain details of your work; keep them out of public repositories. A hand-over sends the Claude conversation to Codex.
