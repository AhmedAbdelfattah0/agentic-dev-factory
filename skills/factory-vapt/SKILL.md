---
name: factory-vapt
description: Runtime security evidence on a real, authorised, disposable instance with synthetic data and identities, local in Factory runs, with applicable cases kept as committed tests. Use when factory-run handles a change with security impact, or when the user asks to attack-test or VAPT a change, endpoint or screen they are authorised to test.
---

# factory-vapt

Runtime evidence can show whether a specified protection works; it does not replace pinned source review. Classify work by actual purpose, not by the skill name: a defensive behaviour check is not a separately mandated specialised assessment. See the canonical [Security policy](../factory-run/references/execute.md#security) for applicability, evidence and restrictions.

## Target

Attack only an instance that is both authorised and disposable, including the database, storage and services behind it, with made-up data and credentials. Local is not enough: a developer's own persistent database or a stack another session uses is not disposable. Create one for the run when the project allows it. Never production, shared staging or a third party's service. Do no more than is needed to show the defect, and nothing that floods or damages.

With no such target, do not attack anything: report attack testing as not run and why, and say what is missing. In a Factory run follow [Security](../factory-run/references/execute.md#security) for missing evidence and delivery readiness.

## What to attack

Each trust boundary the change adds or alters, as far as it applies:

- another user's or tenant's object, by any identifier the request accepts;
- no, expired, tampered or wrong-audience credential;
- a lower role on a higher operation, including methods nobody thought to guard;
- fields the client must not set, such as role, owner or price;
- injection and path traversal;
- data, secrets or internals leaked in responses, errors, logs or the client bundle;
- script in displayed content, state changes from another origin, permissions enforced only in the screen;
- forged or repeated webhooks, unsafe uploads, open redirects, CORS and cookie settings.

Use the identities the case needs: anonymous, two users in different tenants, a low and a high role. Say which boundaries you left out and why. What you cannot set up is **Not verified**.

## Keep the attacks as tests

Keep each applicable case as a committed test in the project's own runner so CI repeats it. Retain matching committed coverage without duplicating it; add coverage only where it is missing. Assert that the attack is refused and that the rightful user still succeeds. Do not mock the protection under test. See `../factory-quality/references/testing.md`.

A committed native test, existing or new, can meet only the matching individual defensive case after the existing independent review confirms full equivalence under the [canonical evidence rules](../factory-run/references/execute.md#security). Until then it is provisional; it does not replace other cases, proof or gates.

## Judge the result

- **Confirmed**: the running target showed the harmful effect. Keep the request and response, without secrets.
- **False positive**: evidence shows it is refused or unreachable. Say why.
- **Unproven**: Not verified. Change no code and open no ticket on it.

## Fix and re-verify

Fix the product code, never the test. The abuse test fails before the fix and passes after; then re-run the affected checks. A confirmed defect outside the task follows `../factory-review/SKILL.md`, "Defects outside the task". Do not describe an unfixed exploitable defect anywhere public.

## Result

Target and data used, commit tested, each case with its outcome and test, and what was not tested. Passing means these attacks were refused, not that the change is secure.
