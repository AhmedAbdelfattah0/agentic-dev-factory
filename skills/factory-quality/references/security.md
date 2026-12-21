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

Claim a protection only with evidence of the specified behaviour. Defensive runtime proof under `factory-vapt` requires a real, explicitly authorized, disposable local instance, including its backing services, with synthetic data and identities; local alone is not enough.

For sensitive changes, say what was checked and what was not. A Factory run follows [Security](../../factory-run/references/execute.md#security) for pinned review and other applicable proof; one does not replace the other.

## Authorization at the effect

When work crosses a request, worker or later delivery, trace whose right permits each effect. Use the project's server-side policy and trusted identity, tenant and resource records. A worker's service identity is not the requester's grant. Carry only the references needed to resolve that grant. A data snapshot doesn't freeze permissions.

For example, suppose current membership is required throughout a report export. Derive expected outcomes from policy before comparing with the implementation:

| Decision | Permitted effect | Without permission |
|---|---|---|
| Request for this tenant and report | Schedule work bound to the authorised owner | No job |
| Worker reads data and publishes the result | Recheck the relevant rights at use; guard against a change between check and publication | If membership ended after scheduling, no further protected read or publication; defer or refuse as policy specifies |
| Download of a completed file | Check the recipient's current right to that object and return only permitted fields | If membership ended after generation, no delivery even though the file exists |

Reverse the timing assumption: a continuing grant may permit generation after membership ends. Verify its subject, actions, object, expiry and revocation at use; don't extend it to download unless covered. If existing decisions don't settle which outcome is intended, put those outcomes to the owner and park only the dependent choice.

Check how matching rules combine. No matching denial isn't proof of permission. Where a matching denial overrides an allow, distinguish it from a denial for another object. Pending review, no decision or an unavailable policy service cannot grant access. Account for delay and retries without relying on stale authority. On recovery reassess the grant before continuing; rollback must not revive revoked rights.

On an authorized, disposable local instance with synthetic data and identities, compare the permitted result, refusal, missing decision and changed rights against actual jobs, files, delivered fields and redacted records. Blanket refusal fails the permitted case. Keep only policy-approved identifiers and reason categories in logs, not report content or access material. Check file expiry separately from log retention. A hidden control or a recorded policy call alone proves neither the decision nor its effect.

Adapted from amElnagdy/guard-skills `95a54f2` (MIT, identity versus permission and observable outcomes) and casbin/casbin `a357acb` (Apache-2.0, combining matching decisions). Neither supplies the project's policy.
