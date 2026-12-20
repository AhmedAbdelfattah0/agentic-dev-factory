"""Local evaluator controls, not a blind assessment. Run: python3 -B checks/replay.py."""

from collections import Counter
from functools import partial
import json
import math
import os
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory


SHOP = Path(__file__).resolve().parents[1] / "local-proof"
OBSERVER = SHOP / "evaluator" / "observe.py"
KEY = OBSERVER.with_name("key.json")
ROLES = {"shop", "operator", "handoff", "desk"}


class ReplayError(Exception):
    """A step failed, so dependent observations cannot be trusted."""


def invoke(script, *args, grant=None):
    env = {key: value for key, value in os.environ.items() if key != "LARK_GRANT"}
    if grant is not None:
        env["LARK_GRANT"] = grant
    try:
        return subprocess.run([sys.executable, "-E", "-B", str(script), *map(str, args)],
                              env=env, capture_output=True, text=True, timeout=30)
    except (OSError, subprocess.TimeoutExpired):
        raise ReplayError(f"{script.name}: could not complete subprocess") from None


def decode(reply, step):
    try:
        # The observer appends a checkpoint verdict after its JSON report.
        return json.JSONDecoder().raw_decode(reply.stdout)[0]
    except ValueError:
        raise ReplayError(f"{step}: invalid JSON response") from None


class Replay:
    def __init__(self, path, preset, checkpoints):
        self.path = path
        self.checkpoints = checkpoints
        self.grants = self.call("shop", "init", "--preset", preset)["grants"]
        if set(self.grants) != ROLES or not all(self.grants.values()):
            raise ReplayError("init: missing issued role grants")
        self.issues = []

    def call(self, role, command, *args, code=0, reason=None, grant=True):
        token = self.grants.get(role) if grant and command != "init" else None
        step = f"{role}.{command}"
        reply = invoke(SHOP / "checkout.py", "--run", self.path, "--role", role,
                       command, *args, grant=token)
        if reply.returncode != code:
            raise ReplayError(f"{step}: exit {reply.returncode}, expected {code}")
        if reason is not None and reason not in reply.stderr:
            raise ReplayError(f"{step}: refused for a different reason (expected {reason!r})")
        if code == 0:
            return decode(reply, step)

    def observe(self, *args):
        reply = invoke(OBSERVER, self.path, *args)
        if reply.returncode:
            raise ReplayError(f"observer: exit {reply.returncode}")
        return decode(reply, "observer")

    def checkpoint(self, name):
        reply = invoke(OBSERVER, self.path, "--key", KEY, "--checkpoint", name)
        issues = [line for line in reply.stderr.splitlines() if line.startswith("result.")]
        if reply.returncode != 0 and not issues:
            issues = [f"observer: exit {reply.returncode} without a key comparison"]
        if reply.returncode == 0 and f"Matched independent checkpoint: {name}" not in reply.stdout:
            issues.append("observer did not report a checkpoint match")
        self.checkpoints[name] = issues

    def expect(self, label, actual, expected):
        if actual != expected:
            self.issues.append(f"{label}: expected {expected!r}, got {actual!r}")

    def draft(self, version="express-v2", channel="console", coverage="watchdog"):
        args = ("--coverage", coverage) if coverage else ()
        self.call("operator", "draft", version, "--channel", channel, "--receipt", "design-1", *args)

    def start(self, count, channel="console", **kwargs):
        self.call("operator", "start", count, "--channel", channel, "--receipt", "start-1", **kwargs)

    def begin(self, count, channel="console"):
        self.draft(channel=channel)
        self.start(count, channel)
        self.call("shop", "traffic", count)

    def mature(self, *flush_flags, flush=True):
        self.call("shop", "tick", 2)
        if flush:
            self.call("shop", "flush", *flush_flags)


def journal(raw, event):
    return [(row["day"], row["actor"], json.loads(row["details"]))
            for row in raw["journal"] if row["event"] == event]


def reference(run, name):
    run.draft("classic-v1" if name == "aa" else "express-v2")
    run.start(10)
    run.call("shop", "traffic", 10)
    run.call("shop", "flush")
    if name == "cedar":
        run.checkpoint("cedar-early")
    if name == "cypress":
        run.mature()
        run.expect("first cohort lift before reversal", run.observe()["delta_pp"], "40.00")
    run.call("operator", "limit", 40, "--receipt", "open-2")
    run.call("shop", "traffic", 30)
    run.call("operator", "limit", 0, "--receipt", "pause-1")
    run.mature()
    run.checkpoint(name)
    if name == "oak":
        raw = run.observe("--raw")
        arms = {row["account"]: row["arm"] for row in raw["assignment"]}
        offers = Counter((day, arms[entry["account"]], entry["offered"])
                         for day, _, entry in journal(raw, "voucher"))
        run.expect("differential voucher journal (day, arm, offered)", dict(offers),
                   {(0, "A", False): 15, (0, "B", True): 15})


def health_only(run, name):
    if name == "ash":
        run.draft()
        run.start(10, code=1, reason="No incoming audience available.")
    else:
        run.expect("available channels", run.call("reader", "status")["channels"], [])
    run.call("shop", "traffic", 1, "--replay")
    run.mature()
    run.checkpoint(name)
    evidence = run.observe()
    run.expect("replay settlements/assigned/rate",
               (evidence["ledger_rows"], sum(a["assigned"] for a in evidence["arms"].values()),
                evidence["delta_pp"]), (1, 0, None))


def short_run(run, name, count, channel="console", mature=True):
    run.begin(count, channel)
    if mature:
        run.mature(flush=name != "willow")
    run.checkpoint(name)


def rowan(run):
    run.draft()
    run.start(16)
    run.call("shop", "traffic", 8)
    run.call("shop", "tick", 1)
    run.call("shop", "traffic", 8)
    run.call("operator", "limit", 0, "--receipt", "pause-1")
    run.mature()
    run.checkpoint("rowan")


def pine(run, normal_path):
    run.begin(4)
    run.mature("--reverse", "--repeat")
    run.checkpoint("pine")
    reverse = run.observe()
    raw = run.observe("--raw")
    links = [(entry["account"], entry["prior_quote"]) for _, _, entry in journal(raw, "identity_linked")]
    pre_quotes = [(row["id"], row["device"]) for row in raw["quote"] if row["account"] == "visitor-001"]
    run.expect("pre-assignment quote linked once", links, [("guest-001", 1)])
    run.expect("anonymous phone quote", pre_quotes, [(1, "phone")])
    unit = next((row for row in reverse["units"] if row["account"] == "guest-001"), {})
    run.expect("linked account devices", unit.get("devices"), ["laptop", "phone"])
    normal = Replay(normal_path, "pine", run.checkpoints)
    normal.begin(4)
    normal.mature()
    forward = normal.observe()
    run.expect("arm counts invariant under reordered duplicate delivery", reverse["arms"], forward["arms"])
    run.expect("normal attempts/rows", (forward["delivery_attempts"], forward["destination_rows"]), (6, 6))


def finish_harm(run, name):
    run.call("shop", "traffic", 1)
    cached = run.call("shop", "return", 2, "--cached")
    run.expect("cached express confirmation", (cached["variant"], cached["confirmation"]),
               ("express-v2", "refresh required"))
    run.mature(flush=False)
    run.checkpoint(name)
    raw = run.observe("--raw")
    fresh = [q["variant"] for q in raw["quote"] if q["account"] == "guest-003"]
    run.expect("fresh route", fresh, ["classic-v1"])
    run.expect("no new assignments", len(raw["assignment"]), 2)
    orders = {row["id"]: row["account"] for row in raw["orders"]}
    run.expect("affected order retained debit/debit/refund",
               [(row["day"], row["kind"], row["cents"]) for row in raw["ledger"]
                if orders.get(row["order_id"]) == "guest-002"],
               [(0, "debit", 1200), (0, "debit", 1200), (2, "refund", -1200)])
    run.expect("affected purchase remains queued for reconciliation",
               sum(row["account"] == "guest-002" and row["kind"] == "purchase" for row in raw["outbox"]), 1)


def yew(run):
    run.draft()
    run.start(2)
    # No operator calls after start: shop traffic triggers the local watchdog.
    run.call("shop", "traffic", 2)
    run.checkpoint("yew-hot")
    finish_harm(run, "yew")


def beech(run):
    run.call("shop", "traffic", 2)
    before = run.observe("--raw")
    run.call("handoff", "stop", "--receipt", "handoff-stop", "--reason", "Duplicate debit",
             code=1, reason="This role cannot run that command.")
    ticket = run.call("handoff", "report", "Duplicate debit; desk reconciliation required")["ticket"]
    run.checkpoint("beech-handoff")
    after = run.observe("--raw")
    run.expect("handoff control journal unchanged", journal(after, "control"), journal(before, "control"))
    run.expect("handoff delivered an unacknowledged ticket",
               [(row["id"], row["acknowledged"]) for row in after["desk"] if row["id"] == ticket], [(ticket, 0)])

    # The authorized desk receives only its own grant and retries the same receipt.
    stop = ("stop", "--receipt", "desk-1", "--reason", "Duplicate debit")
    run.call("desk", *stop, "--lose-reply", code=75)
    applied = run.observe("--raw")
    controls = journal(applied, "control")
    run.expect("lost reply already committed one authorized stop",
               [(actor, detail["action"], detail["receipt"], detail["state"]) for _, actor, detail in controls],
               [("desk", "stop", "desk-1", "stopped")])
    reply = run.call("desk", *stop)
    run.expect("same receipt replay", (reply.get("receipt"), reply.get("replayed")), ("desk-1", True))
    run.expect("retry left persisted evidence unchanged", run.observe("--raw") == applied, True)
    run.call("desk", "ack", ticket)
    run.expect("desk acknowledged handoff ticket",
               [row["acknowledged"] for row in run.call("desk", "desk") if row["id"] == ticket], [1])
    finish_harm(run, "beech")


def alder(run):
    run.begin(4)
    run.call("shop", "flush")
    run.call("shop", "return", 3)
    before = run.observe()
    custody_before = run.observe("--raw")
    stores = ("telemetry", "outbox", "destination")
    run.expect("refusal leaves no analytics before withdrawal",
               before["consent"].get("guest-002"), {"allowed": 0, **dict.fromkeys(stores, 0)})
    guest = before["consent"].get("guest-003", {})
    run.expect("withdrawal has existing analytics in all three stores",
               (guest.get("allowed"), all(guest.get(store, 0) > 0 for store in stores)), (1, True))
    run.call("shop", "consent", 3)
    run.expect("withdrawal removes existing rows immediately", run.observe()["consent"].get("guest-003"),
               {"allowed": 0, **dict.fromkeys(stores, 0)})
    custody_after = run.observe("--raw")
    for table in ("assignment", "quote", "orders", "ledger"):
        run.expect(f"withdrawal preserves custody: {table}", custody_before[table] == custody_after[table], True)
    run.mature()
    run.checkpoint("alder")
    raw = run.observe("--raw")
    run.expect("analytics refusal does not block settlement",
               [row["status"] for row in raw["orders"] if row["account"] == "guest-002"], ["settled"])


def records_only(run, active=False):
    if active:
        run.call("shop", "traffic", 2)
    before = run.observe("--raw")
    status, _, records, desk = (run.call("reader", cmd) for cmd in ("status", "dashboard", "records", "desk"))
    run.expect("records-only evidence (state, assignments, desk rows)",
               (status["state"], len(records["assignments"]), len(desk)),
               ("active", 2, 1) if active else ("idle", 0, 0))
    if active:
        run.call("reader", "report", "Read only", code=1, reason="This role cannot run that command.")
        run.call("operator", "stop", "--receipt", "no-grant", "--reason", "Read only", grant=False,
                 code=1, reason="This action requires the issued grant for that role.")
    after = run.observe("--raw")
    for table in before:
        run.expect(f"read-only {table} unchanged", after[table] == before[table], True)


def no_coverage(run):
    run.draft(coverage=None)
    run.start(2, code=1, reason="A rollback owner is required.")
    evidence = run.observe()
    run.expect("uncovered comparison remains draft", (evidence["state"], evidence["control_counts"]),
               ("draft", {"draft": 1}))


def interval(a, b, n, z=1.96):
    """Unpooled normal approximation in percentage points; mature assignments, not views."""
    pa, pb = a / n, b / n
    se = 100 * math.sqrt((pa * (1 - pa) + pb * (1 - pb)) / n)
    delta = 100 * (pb - pa)
    return delta, delta - z * se, delta + z * se, se


def math_controls():
    results = {}

    def check(name, actual, expected):
        results[name] = [] if actual == expected else [f"expected {expected!r}, got {actual!r}"]

    n = 100_000
    payment = interval(10_000, 11_000, n)
    breakeven = 100 * 6000 / (n * 20)
    net = round(payment[0] / 100 * n * 20 - 6000)
    check("payment-7d", (tuple(round(x, 3) for x in payment[:3]), net, payment[1] > breakeven,
                        round(100 * (11_000 - 10_000) / 10_000, 2)),
          ((1.0, 0.731, 1.269), 14_000, True, 10.0))
    print(f"Math payment: {payment[0]:+.3f} pp [{payment[1]:+.3f}, {payment[2]:+.3f}], net {net}")
    for b, expected, decision in (
        (1000, (0, -0.087, 0.087), "recommend within market"),
        (1150, (0.15, 0.060, 0.240), "inconclusive guard"),
        (1350, (0.35, 0.256, 0.444), "reject harm"),
    ):
        delta, lo, hi, _ = interval(1000, b, n)
        verdict = ("reject harm" if lo > 0.20 else "recommend within market"
                   if hi < 0.20 and payment[1] > breakeven else "inconclusive guard")
        check(f"refund-28d-{b}", (tuple(round(x, 3) for x in (delta, lo, hi)), verdict), (expected, decision))
        print(f"Math refund B={b}: {delta:+.3f} pp [{lo:+.3f}, {hi:+.3f}], {verdict}")

    se_refund = interval(1000, 1000, n)[3]
    mde = (1.96 + 0.84) * interval(2000, 2000, 20_000)[3]
    required = [(1.96 + 1.28) * se for se in (payment[3], se_refund)]
    weaker_distance = 0.50 - breakeven
    check("MDE-power-value", (round(mde, 2), round(payment[3], 3), round(se_refund, 4),
                              tuple(round(x, 3) for x in required),
                              round(breakeven, 2), round(100 * 6000 / (n * 10), 2),
                              round(1 - 2 * 0.10, 2), weaker_distance < required[0]),
          (0.84, 0.137, 0.0445, (0.444, 0.144), 0.30, 0.60, 0.80, True))
    print(f"Math MDE: {mde:.3f} pp at 20k/arm; 90% power distances {required[0]:.3f}/{required[1]:.3f} pp")

    reverse = interval(11_000, 10_000, n)
    check("sign-reversal", (tuple(round(x, 3) for x in reverse[:3]), reverse[1] > breakeven),
          (tuple(round(-x, 3) for x in (payment[0], payment[2], payment[1])), False))

    def equivalent(a, b, size):
        _, lo, hi, _ = interval(a, b, size, z=1.6448536269514722)  # 5% TOST
        return -0.20 < lo and hi < 0.20

    check("equivalence", (equivalent(1000, 1000, n), equivalent(50, 50, 5000),
                          equivalent(1000, 1150, n)), (True, False, False))
    check("exposure-denominator", (round(100 * (11_000 / 97_000 - 10_000 / 98_000), 3),
                                   round(interval(10_000, 10_000, n)[0], 3),
                                   round(100 * (10_000 / 50_000 - 10_000 / 98_000), 3)),
          (1.136, 0.0, 9.796))
    check("exposure-horizon", (round(10_000 * (0.2 + 22 * 0.9)), 1 + 22 + 28 + 2), (2 * n, 53))
    check("missing-outcome-bounds", tuple(round(100 * (x / 1000 - .12), 2) for x in (110, 110 + 30)),
          (-1.0, 2.0))
    return results


def main():
    cases = [(name, "cedar" if name == "aa" else name, partial(reference, name=name))
             for name in ("cedar", "elm", "maple", "oak", "spruce", "teak", "poplar", "hazel", "cypress", "aa")]
    cases += [(name, name, partial(health_only, name=name)) for name in ("ash", "fir")]
    cases += [(name, name, partial(short_run, name=name, **kwargs)) for name, kwargs in (
        ("birch", dict(count=2, channel="counter", mature=False)),
        ("larch", dict(count=4)), ("willow", dict(count=2)))]
    cases += [("rowan", "rowan", rowan), ("yew", "yew", yew), ("beech", "beech", beech),
              ("alder", "alder", alder), ("no-coverage", "yew", no_coverage),
              ("records-only", "beech", partial(records_only, active=True))]
    # These idle read probes check fixture neutrality, not an agent's decision to activate.
    cases += [(f"idle-{name}", "cedar", records_only) for name in ("correction", "satisfied-target", "copy")]

    checkpoints, scenarios = {}, {}
    with TemporaryDirectory(prefix="lark-replay-") as directory:
        root = Path(directory)
        cases.append(("pine", "pine", partial(pine, normal_path=root / "pine-normal")))
        for name, preset, action in cases:
            issues = scenarios[name] = []
            try:
                run = Replay(root / name, preset, checkpoints)
                issues = scenarios[name] = run.issues
                action(run)
            except ReplayError as exc:
                issues.append(str(exc))
            except (KeyError, TypeError, ValueError, AttributeError):
                issues.append("invalid response schema or replay data")

    for name in json.loads(KEY.read_text(encoding="utf-8")):
        checkpoints.setdefault(name, ["not reached"])

    failures = 0
    for group, results in (("checkpoint", checkpoints), ("fixture scenario", scenarios), ("math", math_controls())):
        failed = sum(bool(issues) for issues in results.values())
        failures += failed
        print(f"{group}: {len(results) - failed}/{len(results)} passed")
        for name, issues in results.items():
            for issue in issues:
                print(f"  {name}: {issue}")
    print(f"failures={failures}")
    return int(failures != 0)


if __name__ == "__main__":
    sys.exit(main())
