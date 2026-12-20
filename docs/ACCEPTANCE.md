# Acceptance status

[Real-world acceptance plan](requirements/06-real-world-acceptance.md) — separate future evaluation only, not historical evidence.

[v1 acceptance plan](requirements/05-v1-acceptance-plan.md) — owner decisions of 18 December 2026. These are planned checks, not results. The observations below are dated 16 December 2026 unless a row gives its own date, and keep their original scope.

As of 16 December 2026, except where dated below. "Passed" means observed; runs on small throwaway projects are marked *toy*. Pilot evidence comes from a private project and is summarised, not published.

| Scenario | Status |
|---|---|
| Simple task to a reviewed pull request, Claude lead | Passed (pilot) |
| Simple task, Codex lead | Passed once (pilot) |
| Full Ship: merge, staging deployment, ticket closure | Passed (pilot); the real sprint below also closed tickets too early and deployed without a documented prerequisite |
| Security-sensitive task detected, security review and attack tests unprompted | Passed (pilot) |
| Planning debate, two independent reviewers, review disagreement settled on evidence | Passed (toy); two-reviewer review also in pilot |
| Concurrency cap and backlog order, including tasks awaiting approval | Passed (toy); the real sprint below exceeded the cap by counting merged tasks awaiting deployment as free |
| Two sessions given the same task deliver it once | Passed (toy) |
| Interrupted local check is rerun before push | Passed (toy) |
| Tool installation writes nothing outside the run | Passed (toy) |
| Night Mode: selection, parking, stop time, plans and reviews kept, tracker re-read | Passed (toy); a long unattended run over real work not tried |
| Lead hand-over Claude to Codex | Transfer passed with a simulated trigger; the hook fired on a later turn of a headless session with an injected provider error; not shown with a real provider failure or `--bg` |
| A handed-over Codex that dies later | The owner returns the lead by hand; nothing takes it back automatically |
| Skill hooks after the invoking turn | Persist across later turns (measured headless); not after a resume until the skill is invoked again; interactive and `--bg` not tested |
| Automatic hand-over of a Codex-led run | None |
| Recovery: merge already made, stop and resume mid-work, reclassification, escalation, failed deployment | Passed (toy) |
| Safe Pause and Resume (`pause`, `resume`; ASTF-259) | Not yet observed: no run, scenario or host delivery probe on either host |
| Visual design verification of UI changes | Passed (toy); seen once on a pilot ticket |
| Intake from Azure Boards, GitHub Issues, attachments | Passed once each |
| v1 independent delivery, cleanup, and tracker transitions | Observed 20 Dec 2026 (toy): disposable ZadLoop Codex trials resumed synthetic runs with real local Git and Docker volumes, a file-based tracker, supplied PR state and checks, and a local release pointer rather than hosted integrations. An earlier Manual run cleaned up before refilling its slot; a targeted follow-up started the next task before unrelated cleanup in both modes. Manual kept its PR open (an earlier trial corrected premature closure); Full reconciled a lost tracker close reply. The trials kept the shared volume until last use, then removed it, saved ignored evidence, and reclaimed the workspace while an external criterion kept one ticket open. Not real sprint proof. |
| A full real sprint | Run once on v0.1.0-beta.4 (pilot, 17 tickets, Full Ship, concurrency 2): every ticket closed, left open with its evidence, or parked for the owner. The run also broke written rules: it exceeded the concurrency cap, merged commits made after the last review, closed tickets with acceptance evidence still owed by the owner, deployed without a documented prerequisite, and parked engineering questions for the owner. v0.1.0-beta.5 states these rules at the point of action; not yet completed on a real sprint |
| Instructions corrected after the v0.1.0-beta.5 release candidate: root cause analysis (RCA), planning debate, review debate and targeted re-review, multi-provider work, removal of quantitative restrictions, checking before asking the owner, periodic status, Night-Mode-only plan pre-authorisation, active refresh and provider return, workspace protection, project discovery, parallel workers, existing-defect tracking | Wording corrected; not yet shown on a real run |
| v1 instructions published in v0.1.0-beta.6: A–E, evidence of mandatory skill work and scoped recovery, adaptive delivery units | Per change: local checks, independent reviews and synthetic or toy behaviour checks (18–20 Dec 2026). Behavioural, cross-mode and real-world acceptance not run; not v1 acceptance |
| Hillclimb (published in v0.1.0-beta.6) | Source-parity and test-install checks passed; decision scenarios were exercised, including re-runs of a failed case after a wording fix. No live improvement demonstrated and no Codex-host Hillclimb run verified; BR-135 remains pending |
| Install (three methods), update, rollback, uninstall, collisions | Automated tests pass on macOS and Linux; the three methods also verified from GitHub on macOS for v0.1.0-beta.1 |
| Native Windows: install, update, rollback, uninstall, collisions, dependency scripts, hook command | Passed in CI (Windows Server 2025), including the hook command in Git Bash and PowerShell; rollback only between releases that support Windows; no agent run |
| Automatic hand-over on Windows | Not supported |
| WSL2: installer, hand-over and platform tests | Passed (Ubuntu 24.04, 14 Dec 2026); no agent run |
| Normal interactive plan approval | Passed (the CI redesign run in the pilot) |
| Use by another developer, without the author's personal rules, memory and plugins | Installer and hand-over tests pass from a fresh copy; no full run verified this way |

v1.0.0 is tagged only after final acceptance.

## How to read this

Evidence comes from small throwaway projects and from real tickets and a CI redesign in a private pilot project. Reviews are independent sessions, often of the same provider. Each platform is verified for installation and supporting scripts, not with a full agent run. Deferred items: [NEXT-RELEASE.md](NEXT-RELEASE.md).
