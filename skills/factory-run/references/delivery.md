# Delivery evidence

Use the project's own records and tools, within authorised access. Keep only sanitised evidence. These questions don't grant permission to act or replace the [delivery rules](deliver.md). In Manual Merge judge readiness only: no merge, auto-merge, deployment or Done.

## Which checks count?

Read the branch protections and project policy against the current pull request, base and head. Distinguish an unavailable commit, no reported checks and an empty result after filtering for required checks. Look at the full results, including later pages, and the required attempt for that head or its verified queue build. If a required result is missing, resolve the gap or report it as blocking. Only say there's no CI when the project confirms it.

A behaviour fix on `H2` after review of `H1` needs local verification and review of the affected work before pushing, then required CI on the new head. Check changed inputs too: a build image change can invalidate results without changing tests. Preserve unaffected evidence where [the rules](deliver.md#full-ship) allow, with the reason. Read the failing attempt's redacted log: a runner that never started a test proves neither a product failure nor a pass.

After merge, decide per check. A changed SHA alone doesn't require a repeat; a matching SHA doesn't prove equivalence. Reuse a passing result only when policy permits and you can show and record equivalent inputs: the relevant tree or artifact, base, comparison range and affected scope, dependencies, configuration, toolchain, environment, required checks, freshness and anything else the check depends on. Rerun affected checks for changed or unproven inputs. Always verify mandatory hosted, branch and target runs in their own context. Reuse never replaces independent final-head review, security, deployment or acceptance obligations.

Adapted from [GitHub CLI's checks reader](https://github.com/cli/cli/blob/e76c5f02e39f3936b0ac215b4f6594fea3b7ab6f/pkg/cmd/pr/checks/checks.go#L285-L309) (MIT). Use equivalent evidence on other forges.

## What reached the target?

In Full Ship, check automatic effects and prerequisites **before** the triggering action, as in [Full Ship step 2](deliver.md#full-ship). If a reply was lost, including on resume, reconcile the pending request as in [continuity](continuity.md): match it to the forge, run and destination, and follow an accepted request rather than sending another.

Use the actual merge record to connect the reviewed head to the merged revision; a squash need not preserve head ancestry. For a library with no release or deployment required, a verified merge and all criteria met suffice: report nothing to deploy and follow the normal closure rules. Missing access to a required deployment is different.

For a deployment, follow that revision through the build attempt, artifact and required downstream jobs to the version actually serving the intended environment and traffic. Prefer a digest over a moving tag where available, otherwise use the project's equivalent evidence. A later build must contain the merge **and** retain the behaviour. Check the consumer outcome there using authorised observations, not a real transaction invented for proof.

For example, a green parent dispatched a child to staging. If the child is pending, staging still serves yesterday's artifact, or the intended target was elsewhere, report only what is established and keep the ticket open. Even the right artifact serving a canary doesn't prove a fleet-wide rollout. Once the required rollout, target, behaviour and remaining criteria are verified, proceed with closure.

## What would recovery preserve?

Use the project's release policy and runbook to identify the launch condition, failure signal, who may halt or recover, and the last known good version. Inspect what the signal measures for the exposed traffic ([measurement](measurement.md)). For example, this [Argo Rollouts evaluator](https://github.com/argoproj/argo-rollouts/blob/0c1c2cd923e07bb3b64cd8f3c0d61d8a66198d32/utils/evaluate/evaluate.go#L18-L57) (Apache-2.0) can return `Successful` with neither condition defined. With both defined but both false it returns `Inconclusive`. Neither proves the user journey.

Check what automation already did and what writes or queued work survive. [Helm v3.19.0](https://github.com/helm/helm/blob/3d8990f0836691f0229297773f3524598f46bda6/pkg/action/rollback.go#L133-L157) (Apache-2.0), for example, prepares a new revision with earlier configuration; that doesn't undo database writes. Check the actual tool and version. If the old reader handles new writes, a permitted rollback may be safe. If it ignores them, compare disabling the affected feature with fixing forward through a new checked and reviewed pull request. Deployment permission doesn't authorise data loss or restoring a backup. Take the least disruptive authorised remedy; park only what needs outside authority and name what's needed.

After recovery verify the serving version, the journey, pending messages and data again. A healthy process with a lost message or duplicate effect failed. Even a clean recovery doesn't establish that the original release goal was met.

Recovery questions adapted from Addy Osmani's [shipping and launch guidance](https://github.com/addyosmani/agent-skills/blob/57d90c8b288b6d87787e6451f24af6e095ef4488/skills/shipping-and-launch/SKILL.md#L264-L285) (MIT).

### Isolated recovery example

In an authorised isolated test, check only the affected promises:

- If compatibility or rollback depends on the previous reader, verify that it reads new writes correctly, even when no message consumer exists (the old-reader, new-write case is worked through in [data](data.md#follow-one-record-through-coexistence)).
- If the change affects recovery between persistence and acknowledgement (for a lost response to a write see [contracts](contracts.md#contract-evolution-and-technical-design)) and redelivery must not duplicate effects, interrupt the consumer at that point. Trace the failure, resume and verify that redelivery leaves one stored result and exactly one downstream effect.
