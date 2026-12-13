# Security

Think about it while planning, building, testing and reviewing. The project's security policy wins.

- Validate on the server everything that crosses a trust boundary. Never trust the client.
- Check authorization for every action and object, including tenant or owner isolation. Deny by default.
- No secrets in code, tests, logs, commits or tickets.
- Parameterize queries and commands; escape output for its context; no evaluation of untrusted input.
- Verify signatures of incoming webhooks and make repeated delivery harmless.
- Do not disable TLS or other protections, or open access wider than needed.
- Errors give the user no internals.
- A new dependency needs a real reason and a known source.

Claim a protection only with evidence, such as a test that sends the hostile request. Run such tests only against local or explicitly authorized environments.

For sensitive changes, say what was checked and what was not. A Factory run also reviews and attacks them (`../../factory-run/references/execute.md`, "Security").
