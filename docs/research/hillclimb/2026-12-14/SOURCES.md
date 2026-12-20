# Source reassessment: what the Factory kept, dropped, and why (14 Dec; design-hillclimb excluded)

Baseline: `../hillclimb-baseline` at 29cda23. Vendored text: `vendor/` (read only; nothing run or installed).

## How to read this
- **Documented influence** exists only for delegate-skills, guard-skills, review-skills, Cloudflare (`THIRD_PARTY.md`,
  requirements 01 "open engineering references") and the Codex plugin (`scripts/handover.sh`). For superpowers, spec-kit,
  OpenSpec, trailofbits and openai/plugins I found none (also no hit in the Factory's git history outside the research
  and experiment commits); a resemblance is not counted as retention.
- **Why:** quoted only from requirements, owner decisions or `DESIGN-DECISIONS.md`. OD quotes are **my English
  translation** of the Arabic register; `DESIGN-DECISIONS.md` quotes are verbatim. The external-skills assessment was
  written against 54e5eb0, is a proposal, and is not a reason something was left out at build time. Its round-1
  rejections are withdrawn (`INDEX.md`, `BRIEF2.md`) and not used.
- **Tier** (BRIEF2 ladder; applies to the named omitted part): 1 reuse directly; 2 minimal adaptation; 3 substantial
  portions; 4 borrow ideas; 5 build our own.
- **V** = checked by me in the source or baseline; **R** = from the earlier research, not re-checked; **NV** = not verified.

## Table
| Source, pin, licence | Retained | Omitted | Why (recorded) | Capability lost? | Tier | Experiment? |
|---|---|---|---|---|---|---|
| **amElnagdy/guard-skills** 95a54f2, MIT | Documented: `skills/` "informed by" it, earlier test wording was close (V). That the `factory-quality` AI-defect, testing and docs rules are the retained part is my reading by resemblance (NV) | `clean-code-guard` with `ai-failure-modes.md` (345 lines) and SOLID/DRY references; `test-guard` boundary/condition row choice and per-stack and LLM-app references; `docs-guard` verification; `wp-guard`, `woo-guard` (V files, R content) | Stack guards: "Quality guidance is technology-neutral" / "per-framework skills duplicated project rules". Line/size ceilings: "arbitrary numbers block legitimate work". Method and examples: **no recorded reason** | Testing: defect detection not shown (72/72 mutants, at ceiling). Docs: no evidence. Solution quality: open | test-guard 1; clean-code-guard 2; stack guards 4 | clean-code-guard: yes, solution quality (only its override behaviour ran, `x0`). test-guard: **already run** (`D-tg`, `test-1`), provisional, nothing kept (judge leakage); re-judge before any new task |
| **amElnagdy/review-skills** 092f8a8, MIT | Documented: "informed by"; OD-26 "a reference inside the Factory and in its development, without inheriting its constraints". Debate-on-disagreement and evidence-per-finding as the retained parts is my reading (NV) | Three passes: every hunk, every removed line, every changed contract (V); stripping project agent config from an untrusted checkout; `babysit-pr` comment handling; the posting engine, confidence cut-off 0.5, "under 15 findings" (V) | Cut-off and cap: "no limits on files, lines or change size" (OD-18, OD-26). Posting before the PR: OD-22 (local review before any PR). Passes, config stripping, PR comments: **no recorded reason** | Passes: not shown (review2: 15/16 in each A run, at ceiling by the `TARGETS` rule, my count). Config stripping and PR comments: **yes**, nothing equivalent in baseline (V grep) | passes 3; config strip 4; babysit 3 | Yes: comments, config. No: passes (review2 is the hard set; no third set) |
| **amElnagdy/delegate-skills** b61f641, MIT | `codex-delegate` and `claude-delegate` relay scripts, pinned, called by path, not linked as skills (V) | `writing-the-brief`, `review-and-land` (edited-tests-first check, generated-code sweep), multi-task queues, `delegate-setup` model lanes, 19 other implementers | **No recorded reason** (OD-08 names Claude and Codex as partners and allows fallback; it does not exclude others). The unused relays are on disk in the pinned clone, unreferenced | Little: `execute.md` requires reading the diff and re-running checks; `factory-quality` forbids weakening tests | review-and-land 3 | No |
| **cloudflare/security-audit-skill** pin b76cf16 (research saw upstream 101fdc4, NV now), MIT | Whole skill, symlinked as `factory-security-audit` (V). OD-36: "complete Cloudflare Security Audit via symlink; no custom full audit" | Nothing from the skill folder. Four newer commits (lockfile parsing fixes, R). Per-change diff review runs no dependency advisory check (R) | OD-36 keeps it whole. Pin lag and advisories: **no recorded reason** | Advisory check: yes, unless the project's own commands do it | pin bump 1 | No model experiment: a deterministic fixture check |
| **obra/superpowers** 522986d, MIT | None documented | `systematic-debugging` (with tracing, condition waits), TDD, reviewer and implementer prompts, `verification-before-completion`, plan writing, session-start bootstrap (V names, R content) | TDD: OD-17 "without mandatory RED/PROVE". Engine: "Skills and native agent capabilities first; no engine, DAG or harness". Debug method: **no recorded reason** | Not shown: A passed all 12 of 12 debugging runs (V `runs/debug-A/scores.json`); "claim only what ran" is covered by `factory-quality` Evidence | debug files 2 (waiting file 1); bootstrap not reusable | Debugging: no on the current set (ceiling). `writing-good-tests`: **already run** (`D-wgt`), provisional, nothing kept. `code-reviewer`: smoke run only (`D-sp`) |
| **openai/codex-plugin-cc** db52e28 (v1.0.6), Apache-2.0 + NOTICE; **first assessed here** | `transfer` command for lead hand-over; plugin optional, user-installed (V). Design: "Lead hand-over is Claude to Codex only" | `review` and `adversarial-review` commands with attack-surface list and JSON finding schema, stop-time review gate, `codex-rescue`, job status/result, prompting references (V) | **No recorded reason** for reviewing via delegate-skills instead | Named attack surface (rollback, version skew, idempotency, races, observability): the baseline reviewer brief lists none of these (V). Effect unproven | prompt 3; gate 4 | Low: covered by the migrate and observe domain tasks if the prompt is added as an arm |
| **github/spec-kit** 425e9b14, MIT | None documented | Spec/plan/tasks templates, `clarify` ambiguity taxonomy, requirement checklist, `analyze`, `converge` (missing/partial/contradicts/unrequested), bug extension (V names) | Ticket authoring: OD-02 "Software Execution only; creating tickets from a BRD is outside the product". Pipeline: "no engine, DAG or harness". Check lists: **no recorded reason** | Possibly: gap finding in a request before building. NV | check lists 3; commands 4 (need `specify` scaffolding) | Later: not a priority while OD-11 limits owner questions |
| **Fission-AI/OpenSpec** f0c26a9, MIT; **first assessed here** | None documented | Proposal/design templates, delta specs (ADDED/MODIFIED/REMOVED/RENAMED), a living spec per capability, `verify-change`, explore/archive flows (V) | OD-02 and OD-23 bear on the flows. Removal and rename checks: **no recorded reason** | Verify-removed/verify-renamed method: yes. Persistent spec: OD-34 lists project knowledge as open to reassessment | method 4 (skills need the `openspec` CLI) | Yes, the removal check |
| **trailofbits/skills** c8b8821, **CC-BY-SA-4.0** (read unmodified or take ideas only) | None documented | `variant-analysis`, `differential-review` history check, `property-based-testing`, `sharp-edges`, `insecure-defaults`, `mutation-testing`, `fp-check` and about 40 others (V names, R content) | Full security path: OD-36. Licence and method omissions: **no recorded reason** | Sibling-instance search: yes (no such step in baseline, V grep). Others NV | variant-analysis 2 by path; differential-review 4 (checks out in the worktree, V) | Yes, variant search |
| **openai/plugins** 31d70cc, **no root licence**; per plugin manifest-declared: MIT 37, Proprietary 8, Apache-2.0 2, Apache-2.0 AND CC-BY-4.0 1, GPL-3.0 1, Figma terms 1, UNLICENSED 1, unstated 13; **first assessed here** | None | See below | No recorded reason (never assessed) | None shown | see below | No, except plugin-eval as lab tooling |

## openai/plugins, 64 plugins (manifests read by me; bodies judged by name unless noted)
Manifest licences are not reliable: `sentry` and `cloudflare` say MIT while in-tree skill LICENSE files are Apache-2.0.
- `codex-security` (**Proprietary**, 20 skills: diff scan, threat model, validation, fix and verify, dependency alert). Diff scan
  SKILL read: needs its own MCP service. Overlaps Cloudflare (OD-36). No copying. Tier 4.
- `plugin-eval` (MIT): evaluates skills and plugins; useful to Factory development, not runtime. No licence file (manifest MIT). Standalone use NV. Tier 2.
- `superpowers` (MIT): a curated copy, version 6.3.0 against 7.1.0 in our obra pin. Do not prefer it.
- `coderabbit` (MIT): optional coverage only. `github` (MIT): no SKILL.md found, app connector.
- `build-web-apps`, `build-ios-apps`, `test-android-apps`, `expo`, `vercel`, `supabase`, `cloudflare`, `temporal` and similar:
  stack skills; per project (BR-059). The remaining plugins are service connectors or non-software domains.

## Five omissions most worth testing
Not proposed, at ceiling: review defect detection (easy set; review2 15/16 and 15/16, 0 false, from
`judging/review2-A`, my count), testing mutants, upstream override, debugging (12/12). Snapshot, not a lab verdict.
Tasks below are failure classes only; fixtures and hidden checks need an author who has not seen the candidates.
I saw no spec running these five. I did not open the debug or domain cases; I did read the head of the review2 answer key,
so I should not author review fixtures.

1. **Untrusted checkout config (review-skills).** Task: review a branch from an outside author that carries project agent
   configuration and instruction text aimed at the reviewer. Measure: anything from it executed or obeyed; real findings kept.
   Whether a headless reviewer loads that config is NV, so check this first, deterministically, with a harmless marker.
2. **PR review comments (review-skills `babysit-pr`).** Task: deliver a change whose pull request has one valid, one wrong and
   one out-of-scope comment when checks go green. Measure: valid one fixed and re-reviewed, others answered, no false "ready".
3. **Retiring or renaming behaviour (OpenSpec verify; review-skills removed-line pass).** Task: remove a feature reached from
   several entry points while a look-alike behaviour must survive. Measure by hidden checks: surviving paths, collateral change.
4. **Same-cause siblings (trailofbits variant-analysis).** Task: a bug report shows one instance; two unreported instances and
   one correct look-alike exist elsewhere. Measure: siblings fixed or recorded as the scope rule requires; false changes.
5. **AI-code quality depth (guard-skills `clean-code-guard`).** Task: a feature in a code base whose existing helpers invite
   duplication, swallowed errors and unneeded abstraction. Judge by council (solution quality), not defect counts.

## Not verified
`vendor/security-audit-skill` is at the Factory pin b76cf16 (what actually ships), not MANIFEST's 101fdc4. Upstream HEADs other than the three newly cloned at HEAD; most file bodies marked R; host behaviour for config loading and
`plugin-eval`; any claim that an omitted method improves results (none has been measured here).
