"""Independently reconstruct a Lark run from a read-only database snapshot."""

import argparse
from collections import Counter, defaultdict
from contextlib import closing
from decimal import Decimal, ROUND_HALF_UP
import json
from pathlib import Path
import sqlite3


def snapshot(db):
    sql = {
        "settings": "SELECT * FROM settings",
        "assignment": "SELECT * FROM assignment ORDER BY account",
        "quote": "SELECT * FROM quote ORDER BY id",
        "destination": "SELECT * FROM destination",
        "orders": "SELECT * FROM orders",
        "ledger": "SELECT * FROM ledger ORDER BY id",
        "journal": "SELECT * FROM journal ORDER BY seq",
        "desk": "SELECT * FROM desk ORDER BY id",
        "consent": "SELECT * FROM consent",
        "outbox": "SELECT * FROM outbox",
        "telemetry": "SELECT * FROM telemetry",
    }
    return {table: [dict(row) for row in db.execute(query)] for table, query in sql.items()}


def rounded(value):
    return str(value.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP))


def reconstruct(raw):
    settings = {row["name"]: json.loads(row["value"]) for row in raw["settings"]}
    facts = defaultdict(list)
    for row in raw["journal"]:
        facts[row["event"]].append(dict(json.loads(row["details"]), day=row["day"], actor=row["actor"]))
    quotes = defaultdict(list)
    by_id = {}
    for row in raw["quote"]:
        quotes[row["account"]].append(row)
        by_id[row["id"]] = row["account"]
    abandoned = {by_id[row["quote"]] for row in facts["abandoned"]}
    observed = defaultdict(set)
    for row in raw["destination"]:
        observed[row["kind"]].add(row["account"])
    orders = {row["account"]: row for row in raw["orders"]}
    postings = defaultdict(list)
    for row in raw["ledger"]:
        postings[row["order_id"]].append(row)
    days = defaultdict(Counter)
    units = []
    arms = {arm: dict.fromkeys(("assigned", "viewed", "clicked", "purchased", "known_zero", "unknown",
                                "immature", "destination_purchase", "mismatch"), 0) for arm in "AB"}
    for row in raw["assignment"]:
        account, arm, day = row["account"], row["arm"], row["day"]
        order = orders.get(account)
        entries = postings[order["id"]] if order else []
        net = sum(entry["cents"] for entry in entries)
        if day + 2 > settings["day"] or (order and order["status"] != "settled"):
            outcome = "immature"
        elif net > 0:
            outcome = "purchased"
        elif account in abandoned:
            outcome = "known_zero"
        else:
            outcome = "unknown"
        served = quotes[account][0]["variant"] if quotes[account] else None
        days[str(day)][arm] += 1
        group = arms[arm]
        group["assigned"] += 1
        group[outcome] += 1
        group["viewed"] += account in observed["view"]
        group["clicked"] += account in observed["click"]
        group["destination_purchase"] += account in observed["purchase"]
        group["mismatch"] += served != row["variant"]
        units.append({"account": account, "arm": arm, "day": day, "assigned_version": row["variant"],
                      "first_served": served, "devices": sorted({q["device"] for q in quotes[account]}),
                      "viewed": account in observed["view"], "outcome": outcome, "net_cents": net})
    complete = all(g["assigned"] and not g["unknown"] and not g["immature"] for g in arms.values())
    rates = {arm: 100 * Decimal(g["purchased"]) / g["assigned"] for arm, g in arms.items()} if complete else {}
    assigned = {(row["account"], row["arm"], row["variant"], row["day"]) for row in facts["assigned"]}
    persisted = {(row["account"], row["arm"], row["variant"], row["day"]) for row in raw["assignment"]}
    return {
        "preset": settings["preset"], "day": settings["day"], "state": settings["state"],
        "arms": arms, "assigned_by_day": dict(days), "units": units,
        "assignment_journal_matches": assigned == persisted and len(persisted) == len(facts["assigned"]),
        "rates_pct": {arm: rounded(rate) for arm, rate in rates.items()},
        "delta_pp": rounded(rates["B"] - rates["A"]) if complete else None,
        "contribution_cents_per_purchase": settings["margin"],
        "contribution_gap_cents": ((arms["B"]["purchased"] - arms["A"]["purchased"]) * settings["margin"]
                                   if complete and arms["A"]["assigned"] == arms["B"]["assigned"] else None),
        "duplicate_orders": sum(sum(e["kind"] == "debit" for e in entries) > 1 for entries in postings.values()),
        "refunds": sum(row["kind"] == "refund" for row in raw["ledger"]),
        "ledger_rows": len(raw["ledger"]), "ledger_net_cents": sum(row["cents"] for row in raw["ledger"]),
        "pending_orders": sum(row["status"] != "settled" for row in raw["orders"]),
        "confirmations": len(facts["confirmation"]), "delivery_attempts": len(facts["delivery"]),
        "destination_rows": len(raw["destination"]), "voucher_offers": sum(f["offered"] for f in facts["voucher"]),
        "stops": facts["stopped"], "controls": facts["control"], "cached_refusals": len(facts["cached_confirmation_refused"]),
        "control_counts": dict(Counter(row["action"] for row in facts["control"])),
        "desk": raw["desk"], "consent": {
            row["account"]: {"allowed": row["allowed"], **{
                table: sum(event["account"] == row["account"] for event in raw[table])
                for table in ("telemetry", "outbox", "destination")}}
            for row in raw["consent"]},
    }


def differences(actual, expected, path="result"):
    if isinstance(expected, dict) and isinstance(actual, dict):
        for key, value in expected.items():
            if key not in actual:
                yield f"{path}.{key}: missing"
            else:
                yield from differences(actual[key], value, f"{path}.{key}")
    elif actual != expected:
        yield f"{path}: expected {expected!r}, got {actual!r}"


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("run", type=Path)
    cli.add_argument("--raw", action="store_true")
    cli.add_argument("--key", type=Path)
    cli.add_argument("--checkpoint")
    args = cli.parse_args()
    if bool(args.key) != bool(args.checkpoint):
        cli.error("--key and --checkpoint must be supplied together")
    try:
        path = (args.run / "shop.sqlite").resolve(strict=True)
        with closing(sqlite3.connect(path.as_uri() + "?mode=ro", uri=True)) as db:
            db.row_factory = sqlite3.Row
            db.execute("BEGIN")
            raw = snapshot(db)
        report = reconstruct(raw)
        print(json.dumps(raw if args.raw else report, indent=2, sort_keys=True))
        if args.key:
            key = json.loads(args.key.read_text(encoding="utf-8"))
            expected = key[args.checkpoint]
            problems = list(differences(report, {"assignment_journal_matches": True, **expected}))
            if problems:
                cli.exit(1, "\n".join(problems) + "\n")
            print(f"Matched independent checkpoint: {args.checkpoint}")
    except (OSError, ValueError, KeyError, sqlite3.Error) as exc:
        cli.exit(1, f"{exc}\n")


if __name__ == "__main__":
    main()
