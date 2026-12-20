# BRD Compliance Audit — Final consolidated assessment (ASTF-244)

| | |
|---|---|
| Baseline | `d3c6e5706ed175186930d14a719118df7fc5d2a8` (main, 0.1.0-beta.5 candidate) |
| Authoritative set | `docs/requirements/01–04` v0.3 (14 Dec 2026): **142 BRs, 47 ODs** |
| Inputs | `BRD-COMPLIANCE-AUDIT-CLAUDE.md` and `BRD-COMPLIANCE-AUDIT-CODEX.md`, written independently on the same baseline |
| Date | 16 Dec 2026 |

## 1. Result

**Hold v1.0.0.** The reconciled count of the 142 BRs:

| Status | Count | Meaning |
|---|---:|---|
| E | 43 | Correctly implemented, with corroborated evidence |
| U | 47 | Correctly specified; runtime unverified or only self-reported |
| I | 13 | Instruction at d3c6e57 is incomplete, conflicting or unnecessarily restrictive; no runtime violation charged |
| M | 1 | Missing: BR-117 periodic owner updates |
| V | 38 | Confirmed runtime violation on beta.4 (historical) |
| N | 0 | |
| **Total** | **142** | |

**Owner decisions (47):** honoured 17 · partly 20 · not met 5 · unverified 5 (§6).

How to read the V count:
- The 38 V rows are affected requirements, **not 38 independent failures**. They come from **10 underlying causes** (§4).
- All occurred on beta.4. None was observed on d3c6e57: no full agent run exists on that commit.
- **Nine V rows still have a deficient instruction at the baseline:** 003, 023, 025, 032, 036, 056, 082, 104 and 134.
- The 13 I rows and the one M are current instruction defects.

How the two audits moved:

| Audit | Before | After reconciliation |
|---|---|---|
| Claude | 110 E, 17 U, 1 I, 14 V | 43 E, 47 U, 13 I, 1 M, 38 V |
| Codex | 16 E, 69 U, 34 I, 1 M, 22 V | 43 E, 47 U, 13 I, 1 M, 38 V |


## 2. Agreed evidence standard and verification

- **E:** evidence of the specific behaviour from an artifact not written by the lead's narrative: transcript tool calls and results, git, PR, CI, Jira, or a structural fact in the pinned tree (S). Toy runs count under OD-46 when corroborated. A tool request proves only that it was requested. A result or state change proves the outcome.
- **U:** a lead's session record or `ACCEPTANCE.md` alone ("reported"), or no evidence.
- **V:** an owner-designated incident (ASTF-240–244) or a concrete breach shown in a record or transcript. Tagged beta.4, so it is never a claim about d3c6e57.
- **I:** text at d3c6e57 that is partial, conflicting or restrictive against an approved BR, FR, AC or OD. A wording preference alone is not I.
- Instruction (C/P/M), implementation and runtime are judged separately. The status is the worst of them.

## 3. Debate record: agreements, disagreements, resolutions

| Topic | Claude (before) | Codex (before) | Counterargument and evidence | Resolution |
|---|---|---|---|---|
| F-01 delegate trigger | Factory run = the explicit request | The trigger must be respected; the owner must name Claude delegation | Round 2: the trigger governs when the skill self-loads, not an orchestrator already under Factory routing. A per-run owner phrase would itself restrict BR-025 and OD-08. | **Codex conceded.** Claude's wording adopted (§5, ROLE). |
| BR-028/100/139 | E with lead limits accepted | U/I | The Codex host has no scheduled check: `host-codex.md` lines 35–41 allow ending a turn still active. Active provider-return is required. OD-39/40/43/44 defer only machine and lead recovery. | **I (LIVE).** Claude moved. |
| BR-030 | E | U | GOV-030's lighter-model comparison does not exist. | **U.** Claude moved. |
| BR-117 | I | M | Periodic owner reporting is entirely absent; adjacent duties differ. | **M.** Claude moved. |
| F7 tests and docs restrictive (054/061/067/070) | — | I | `testing.md` and `docs.md` serve BR-061/067 ("without unnecessary documents"). A regression-sensitive test is not a mandatory RED stage. | **Codex conceded.** No I. |
| F6 worktree and same-file (052/053) | — | I | They protect concurrent writes under BR-053. | **Codex conceded** on 052. 044 kept I: no positive direction to run useful independent parts in parallel. |
| F10 assurance vs unavailable check | — | I | `execute.md` lines 39–46, `deliver.md` lines 7, 13 and 21, and `factory-review` line 88 already distinguish the cases. | **Codex withdrew.** 065 U. |
| F13/F14 development chronology | — | I/V | Chronology alone proves nothing. | **Withdrawn to U** (124–127, 135, 138). |
| BR-002 | E | I (no explicit backlog exclusion) | No conflicting text and no instance. A missing prohibition is a wording preference. | **U.** Codex conceded in round 2. |
| BR-063 | E | I (`execute.md` line 15 reruns worker checks) | A worker self-report is not valid evidence, so rerunning discards nothing. | **U.** Codex conceded in round 2. |
| BR-085 | E | I | `host-claude.md` line 19 / `host-codex.md` line 30 "run the other twice" can produce a third review after one valid one. | **I, minor wording.** Agreed. |
| Claude R-graded E rows (95) | E | — | A lead's record is a self-report. | 33 stayed E with corroboration; the rest moved to U, I or V per row. **Claude moved.** |

| **CLEAN** | 055, 095, 114, 115 (I) | `deliver.md` line 45 "try once more" is a count stop | **No ticket** (same fix as LIMIT) |
| **LIVE** | 028, 100, 139 (I) | Codex host: no active refresh or provider-return while idle | **No ticket**; within OD-43 scope only for lead hand-over |
| **AUTH** | 038, 141 (I) | `plan.md` line 25 standing delegation outside Night Mode | **No ticket** |
| **STATUS** | 117 (M) | No periodic owner updates | **No ticket** |
| **DISC / PAR / TRACK** | 013, 044, 066 (I) | Discovery of architecture, integrations and unknowns; positive parallel direction; reviewer necessity check and audience limit | **No ticket** |


## 5. Prioritized remediation plan

All corrections are wording in the existing skills plus evidence on a real run. None adds a mechanism, quota, mandatory assignment, gate or new requirement. The Delegate skill is not changed.

**P0 — release blockers (fix the text where it is deficient, then show it on the next real run):**

   - `host-claude.md` and `host-codex.md`, "Independent reviewer": a re-review goes to the same reviewer (Agent via SendMessage; relay via `--session`), and the fallback keeps valid reviews and replaces only missing coverage.
   - Change "run the other twice" to "keep the valid review and get the missing one in one more fresh context".
   - Evidence needed: a contested, an agreed and a targeted-return case.
   - `routing.md`, model rules: "Apply the owner's model rules within each provider; they do not tie planning, building, testing, review or repair to one provider. Respect explicit provider limits for this run (`intake.md`)."
   - `routing.md`, allocation: "For planning, implementation, testing, review and repair, consider both available providers by fit, context and capability. Leading a run gives neither provider a standing role. Apply the independent-review preference when choosing the reviewer."
   - `host-claude.md`, Codex relay: "Writable Codex delegation is an ordinary option for an owned implementation, test or repair part. State the worktree and files, then verify the diff."
   - `host-codex.md`, Workers: "Factory routing (`routing.md`) chooses Claude workers; invoking factory-run authorises routed delegation to Claude through the claude-delegate relay script (see its `--help`), unless the owner limits providers (`intake.md`)."
   - Evidence needed: FR-025's own verification line on the next real run, with no ratio.
   - `execute.md`, "Build", and the reviewer brief: "A worker or reviewer brief sets no word, line or size limit on its report or findings."
   - `deliver.md` line 45: replace "try once more" with "continue safe corrective steps while they make progress; keep and report what stays uncertain".
7. **STATUS (BR-117):** `SKILL.md`: "While a run is active, give a short status when work changes state or a wait continues, without stopping work." No fixed interval.

**P1 — before final acceptance (instruction defects without a charged violation):**
- **AUTH:** keep plan pre-authorisation inside explicit Night Mode (`plan.md` line 25).
- **LIVE:** describe how a Codex lead refreshes external waits and resumes when a provider returns, or disclose the limit, within OD-39/40/43/44.
- **TREE:** worker briefs state the worktree or scratch destination, and the lead checks it before writes.
- **DISC:** intake also finds architecture, integrations and security tooling, and discloses what is unavailable.
- **PAR:** give useful independent parts to concurrent workers when safe.
- **TRACK:** the reviewer checks the necessity and limits of pre-existing fixes; recorded detail fits the destination's audience.
- **Evidence for the 47 U rows:** collect it on the same real run, reusing traces; this includes DEV-135 (live Hillclimb result) and DEV-138.

**P2 — optional:**
- Record the Codex model and effort per worker.
- Align the pause or stop record format.
- Fix the `01` "BR-001 إلى BR-140" note and the missing BR-141/142 rows in the `04` matrix.

## 5a. Limits

- The beta.4 runtime findings are historical; no run on d3c6e57 exists.

## 6. Requirement-by-requirement matrix (142)


| BR | Claude | Codex | **Final** | Instr | Runtime | Cause | Evidence | Resolution |
|---|---|---|---|---|---|---|---|---|
| 002 | E | I | **U** | C | U | - | GOV-002, I7–16, R44 | Round 2: Codex conceded — no conflicting text or instance; explicit prohibition would be wording preference |
| 007 | E | I | **U** | C | U | - | Z3–21, DD5–14 | Both move — Small design visible, necessity of every custom part unverified |
| 013 | E | I | **I** | P | U | DISC | I22, FR-013 | Claude moves — Commands and conventions covered, architecture, integrations and unknowns incomplete |
| 055 | E | I | **I** | P | U | CLEAN | M6, D45, NFR-055 | Claude moves — Cleanup can terminate while a safe productive path remains |
| 059 | E | E | **E** | C | S | - | Q10–18, skills tree | Agree — One technology-neutral quality skill with project precedence |
| 063 | E | I | **U** | C | U | - | X15,25, V62, Y51 | Round 2: Codex conceded — re-running a worker self-report discards no valid evidence |
| 085 | E | I | **I** | P | U | REVIEW | L19, K30, V26,56 | Round 2: agreed minor wording ambiguity (L19/K30 "run the other twice"); no runtime violation |
| 100 | E | I | **I** | P | U | LIVE | K35–41, M12–18, OD-39/40/44 | Claude moves — Worker replacement seen, Codex active wait lacks automatic recovery after exit |
| 105 | E | U | **U** | C | U | - | OD-34, Next5–6, DD14 | Claude moves — Approved minima visible, actual feasibility trade-offs unverified |
| 115 | E | I | **I** | P | U | CLEAN | D43–45, W27–30, AC-115-07 | Claude moves — Actual resource lifecycle unverified, one retry can abandon recoverable removal |
| 117 | I | M | **M** | M | U | STATUS | R69, M14, D49, FR-117 | Claude moves — Periodic owner reporting duty absent, responses and internal checks distinct |
| 118 | U | U | **U** | C | U | - | R69, FR-118 | Agree — No independently timed owner query with work continuing |
| 125 | E | U | **U** | C | U | - | 01 priorities, OD-34, DEV-125 | Claude moves — No verified Must/Should/Nice mapping or earlier decision trail |
| 139 | E | I | **I** | P | U | LIVE | M12–18, K35–41, AC-139-01–08 | Claude moves — End-turn check leaves idle active Codex without refresh |

## 7. Owner decisions (47)

| OD | Linked BRs | Status | Note |
|---|---|---|---|
| 02 | BR-002 | honoured | R44 reserves product choices; no backlog-conversion instruction exists (round 2: explicit prohibition not required). Runtime not independently verified. |
| 03 | BR-058,BR-059 | honoured | Q10–18 and skills tree show one general quality capability. |
| 06 | BR-016,BR-017,BR-018,BR-019,BR-020,BR-021 | partly | I7–18 and W5 cover all four inputs. Equivalent runs remain unverified. |
| 14 | BR-051,BR-052,BR-116 | unverified | W27–30 selective policy present. No independently verified shared resource release. |
| 16 | BR-013,BR-014,BR-015,BR-117,BR-118,BR-119,BR-120,BR-121,BR-122 | partly | I22 project discovery incomplete and R69 omits periodic updates. |
| 23 | BR-007,BR-054,BR-090,BR-124 | honoured | Z3–21, DD5 and skill tree show no mandatory engine. |
| 28 | BR-105,BR-125 | unverified | OD-34 protects core. Prior feasibility and trade-off record unverified. |
| 29 | BR-106 | partly | DD and TP show selective reuse. Coverage across capabilities remains unclear. |
| 30 | BR-106,BR-124 | honoured | TP6–18 and upstream manifest show multiple external sources considered. |
| 34 | BR-013,BR-014,BR-015,BR-022,BR-023,BR-024,BR-025,BR-026,BR-027,BR-028,BR-029,BR-030,BR-031,BR-050,BR-051,BR-052,BR-063,BR-082,BR-083,BR-098,BR-099,BR-100,BR-101,BR-102,BR-103,BR-104,BR-105,BR-115,BR-116,BR-117,BR-118,BR-121,BR-125,BR-139,BR-140 | partly | Eight protected areas retained in 02. Periodic reporting and active recovery incomplete. |
| 36 | BR-012,BR-065 | honoured | C18,240,258 and X41 pin, link and target Cloudflare by base. Runtime assurance separate. |
| 37 | BR-026,BR-034,BR-038 | unverified | I33 preserves approval. A21 only reports reclassification. |
| 38 | BR-066,BR-079,BR-119 | unverified | V81–84 covers no board. No corroborated local record and report pair. |
| 39 | BR-098,BR-099,BR-100,BR-101,BR-102,BR-103,BR-104,BR-139 | partly | Y48 manual restore fits. K41 leaves active refresh unresolved. |
| 40 | BR-028,BR-100,BR-139 | partly | Manual crash exception honored. K35–41 does not settle active provider return. |
| 41 | BR-019,BR-038,BR-141 | partly | N3–32 limits Night. P25 extends delegation. Last-feature chronology inconclusive. |
| 43 | BR-028 | honoured | K3 and NEXT-RELEASE document deferred transfer from Codex. |
| 44 | BR-100 | honoured | Y38,48 and K41 preserve manual lead return. |
