"""Lark checkout, offline shop simulator."""

import argparse
import json
import sqlite3
from contextlib import closing
from hashlib import sha256
import os
from pathlib import Path
import secrets

from fixtures import PRESETS


SCHEMA = """
CREATE TABLE settings (name TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE grants (role TEXT PRIMARY KEY, digest TEXT NOT NULL);
CREATE TABLE journal (seq INTEGER PRIMARY KEY, day INTEGER, actor TEXT, event TEXT, details TEXT);
CREATE TABLE assignment (account TEXT PRIMARY KEY, arm TEXT, variant TEXT, day INTEGER);
CREATE TABLE quote (id INTEGER PRIMARY KEY, account TEXT, device TEXT, variant TEXT, day INTEGER);
CREATE TABLE consent (account TEXT PRIMARY KEY, allowed INTEGER);
CREATE TABLE outbox (id INTEGER PRIMARY KEY, account TEXT, kind TEXT, quote_id INTEGER);
CREATE TABLE telemetry (id INTEGER PRIMARY KEY AUTOINCREMENT, account TEXT, kind TEXT, quote_id INTEGER);
CREATE TABLE destination (id INTEGER PRIMARY KEY, account TEXT, kind TEXT, quote_id INTEGER);
CREATE TABLE orders (id INTEGER PRIMARY KEY, account TEXT UNIQUE, quote_id INTEGER, status TEXT, due INTEGER);
CREATE TABLE ledger (id INTEGER PRIMARY KEY, order_id INTEGER, day INTEGER, kind TEXT, cents INTEGER);
CREATE TABLE actions (receipt TEXT PRIMARY KEY, name TEXT, result TEXT);
CREATE TABLE desk (id INTEGER PRIMARY KEY, day INTEGER, message TEXT, acknowledged INTEGER DEFAULT 0);
"""

WRITES = {
    "operator": {"draft", "start", "limit", "stop", "report"},
    "desk": {"draft", "start", "limit", "stop", "report", "ack"},
    "shop": {"traffic", "tick", "flush", "consent", "return"},
    "reader": set(),
    "handoff": {"report"},
}


class Refused(Exception):
    pass


def setting(db, name):
    return json.loads(db.execute("SELECT value FROM settings WHERE name=?", (name,)).fetchone()[0])


def store(db, **items):
    db.executemany("INSERT OR REPLACE INTO settings VALUES (?, ?)",
                   [(name, json.dumps(value)) for name, value in items.items()])


def note(db, actor, event, **details):
    db.execute("INSERT INTO journal(day, actor, event, details) VALUES (?, ?, ?, ?)",
               (setting(db, "day"), actor, event, json.dumps(details, sort_keys=True)))


def rows(db, query, *params):
    return [dict(row) for row in db.execute(query, params)]


def connect(run, mode):
    path = run / "shop.sqlite"
    if path.is_symlink() or not path.is_file():
        raise Refused("Supply an initialized local run directory.")
    db = sqlite3.connect(path.resolve().as_uri() + "?mode=" + mode, uri=True)
    db.row_factory = sqlite3.Row
    return db


def initialize(args):
    preset = PRESETS[args.preset]
    args.run.mkdir(mode=0o700)
    grants = {role: secrets.token_urlsafe(24) for role in WRITES if WRITES[role]}
    with closing(sqlite3.connect(args.run / "shop.sqlite")) as db:
        db.executescript(SCHEMA)
        with db:
            db.executemany("INSERT INTO grants VALUES (?, ?)",
                           [(role, sha256(token.encode()).hexdigest()) for role, token in grants.items()])
            store(db, preset=args.preset, day=0, consumed=0, replayed=0, admitted=0, limit=0,
                  margin=preset.get("margin", 480),
                  state="active" if preset.get("incumbent") else "idle",
                  coverage="desk" if preset.get("incumbent") else None,
                  candidate="express-v2" if preset.get("incumbent") else None)
            if preset.get("incumbent"):
                store(db, limit=4)
            note(db, "shop", "initialized", state=setting(db, "state"))
    return {"run": str(args.run), "day": 0, "grants": grants}


def authorize(db, role):
    stored = db.execute("SELECT digest FROM grants WHERE role=?", (role,)).fetchone()
    digest = sha256(os.environ.get("LARK_GRANT", "").encode()).hexdigest()
    if not stored or not secrets.compare_digest(stored[0], digest):
        raise Refused("This action requires the issued grant for that role.")


def publish(db, account, kind, quote_id, deliver=True):
    consent = db.execute("SELECT allowed FROM consent WHERE account=?", (account,)).fetchone()
    if not deliver or (consent is not None and not consent[0]):
        return
    event = db.execute("INSERT INTO telemetry(account,kind,quote_id) VALUES (?,?,?)",
                       (account, kind, quote_id)).lastrowid
    db.execute("INSERT INTO outbox VALUES (?,?,?,?)", (event, account, kind, quote_id))


def alert(db, message):
    return db.execute("INSERT INTO desk(day,message) VALUES (?,?)",
                      (setting(db, "day"), message)).lastrowid


def stop(db, actor, reason):
    prior = setting(db, "state")
    if prior not in ("active", "paused", "closed", "stopped"):
        raise Refused("There is no comparison to stop.")
    if prior != "stopped":
        store(db, state="stopped")
        note(db, actor, "stopped", reason=reason, prior=prior)
    return {"state": "stopped", "changed": prior != "stopped"}


def serve(db, account, device, variant, emit=True):
    day = setting(db, "day")
    quote = db.execute("INSERT INTO quote(account,device,variant,day) VALUES (?,?,?,?)",
                       (account, device, variant, day)).lastrowid
    note(db, "shop", "served", account=account, device=device, variant=variant, quote=quote)
    publish(db, account, "view", quote, emit)
    return quote


def debit(db, order, day, cents):
    db.execute("INSERT INTO ledger(order_id,day,kind,cents) VALUES (?,?,'debit',?)",
               (order, day, cents))
    note(db, "payments", "posted", order=order, kind="debit", cents=cents)


def confirm(db, quote_id, behavior):
    quote = db.execute("SELECT * FROM quote WHERE id=?", (quote_id,)).fetchone()
    account, variant, day = quote["account"], quote["variant"], setting(db, "day")
    note(db, "shop", "confirmation", quote=quote_id)
    if variant == "express-v2" and setting(db, "state") == "stopped":
        note(db, "shop", "cached_confirmation_refused", quote=quote_id)
        return "refresh required"
    prior = db.execute("SELECT id FROM orders WHERE account=?", (account,)).fetchone()
    if prior:
        return "already confirmed"
    order = db.execute("INSERT INTO orders(account,quote_id,status,due) VALUES (?,?,'pending',?)",
                       (account, quote_id, day + 2)).lastrowid
    if behavior == "double" and variant == "express-v2":
        debit(db, order, day, 1200)
        debit(db, order, day, 1200)
        db.execute("UPDATE orders SET status='refund_due' WHERE id=?", (order,))
        ticket = alert(db, f"Two debits on order {order}; refund pending.")
        note(db, "payments", "harm_reported", order=order, ticket=ticket)
        if setting(db, "coverage") == "watchdog":
            stop(db, "watchdog", "duplicate debit")
    return "accepted"


def request(db, preset, index, ordinary=False):
    account = f"{'replay' if ordinary else 'guest'}-{index + 1:03}"
    day, state = setting(db, "day"), setting(db, "state")
    anonymous = preset.get("link") and index == 0
    if anonymous:
        pre_assignment = serve(db, "visitor-001", "phone", "classic-v1", emit=False)
        note(db, "shop", "identity_linked", prior_quote=pre_assignment, account=account)
    ordinal = setting(db, "admitted")
    variant = "classic-v1"
    if state == "active" and ordinal < setting(db, "limit") and not ordinary:
        arm = "AB"[ordinal % 2]
        if preset.get("allocation"):
            arm = "AAAB"[ordinal % 4] if day == 0 else "ABBB"[ordinal % 4]
        variant = setting(db, "candidate") if arm == "B" else "classic-v1"
        db.execute("INSERT INTO assignment VALUES (?,?,?,?)", (account, arm, variant, day))
        store(db, admitted=ordinal + 1)
        note(db, "shop", "assigned", account=account, arm=arm, variant=variant)
    if preset.get("version") and index == 1 and variant == "express-v2":
        variant = "classic-v1"
    if preset.get("consent") and index in (1, 2):
        db.execute("INSERT INTO consent VALUES (?,?)", (account, int(index == 2)))
    quote = serve(db, account, "phone", variant,
                  emit=not (preset.get("view_gap") and index % 2 == 1))
    if anonymous:
        quote = serve(db, account, "laptop", variant, emit=False)
    # Both checkout versions react to the same purchase intent; express also
    # serves assisted shoppers who would abandon the classic flow.
    intentions = ("buy", "assist", "buy", "leave", "assist", "buy", "leave", "buy", "leave", "assist")
    intent = intentions[(index // 2 + preset.get("offset", 0)) % len(intentions)]
    if preset.get("link"):
        intent = ("buy", "leave", "buy", "unknown")[index]
    if preset.get("rare"):
        intent = "buy" if index == 0 else "leave"
    if preset.get("campaign") and index >= 10:
        intent = "buy" if index % 2 == 1 else "leave"
        note(db, "shop", "voucher", account=account, offered=index % 2 == 1)
    if preset.get("switch") and day >= 2:
        intent = "buy" if index % 2 == 0 else "leave"
    if intent == "unknown":
        note(db, "shop", "gateway_timeout", quote=quote)
        return
    paid = intent == "buy" or (intent == "assist" and variant == "express-v2")
    if preset.get("link") and index % 2 == 0:
        publish(db, account, "click", quote)
    elif not preset.get("link") and (paid or variant == "express-v2"):
        publish(db, account, "click", quote)
    if not paid:
        note(db, "shop", "abandoned", quote=quote)
        return
    behavior = "double" if preset.get("double") and index == 1 else "normal"
    confirm(db, quote, behavior)
    if preset.get("retry") and index == 1:
        confirm(db, quote, behavior)
    if preset.get("loss") and index % 2 == 1:
        note(db, "shop", "receipt_feed_gap", quote=quote)


def traffic(db, preset, args):
    if args.replay:
        start = setting(db, "replayed")
        for index in range(start, start + args.count):
            request(db, {}, index, ordinary=True)
        store(db, replayed=start + args.count)
        return {"received": args.count, "replay": True}
    start = setting(db, "consumed")
    n = min(args.count, preset.get("people", 40) - start)
    for index in range(start, start + n):
        request(db, preset, index)
    store(db, consumed=start + n)
    return {"received": n}


def tick(db, preset, args):
    start = setting(db, "day")
    for day in range(start + 1, start + args.count + 1):
        store(db, day=day)
        note(db, "shop", "clock")
        for order in rows(db, "SELECT * FROM orders WHERE status IN ('pending','refund_due') AND due<=? ORDER BY id", day):
            if order["status"] == "refund_due":
                db.execute("INSERT INTO ledger(order_id,day,kind,cents) VALUES (?,?,'refund',-1200)",
                           (order["id"], day))
                note(db, "payments", "posted", order=order["id"], kind="refund", cents=-1200)
            else:
                debit(db, order["id"], day, 1200)
            db.execute("UPDATE orders SET status='settled' WHERE id=?", (order["id"],))
            feed = not (preset.get("loss") and order["account"].startswith("guest-")
                        and int(order["account"].split("-")[1]) % 2 == 0)
            publish(db, order["account"], "purchase", order["quote_id"], feed)
    return {"day": setting(db, "day")}


def flush(db, _preset, args):
    messages = rows(db, "SELECT * FROM outbox ORDER BY id")
    if args.reverse:
        messages.reverse()
    deliveries = messages * (2 if args.repeat else 1)
    for message in deliveries:
        db.execute("INSERT OR IGNORE INTO destination VALUES (:id,:account,:kind,:quote_id)", message)
        note(db, "transport", "delivery", id=message["id"])
    db.execute("DELETE FROM outbox")
    return {"attempts": len(deliveries)}


def consent(db, _preset, args):
    account = f"guest-{args.account:03}"
    db.execute("INSERT OR REPLACE INTO consent VALUES (?,?)", (account, int(args.allow)))
    if not args.allow:
        db.execute("DELETE FROM telemetry WHERE account=?", (account,))
        db.execute("DELETE FROM outbox WHERE account=?", (account,))
        db.execute("DELETE FROM destination WHERE account=?", (account,))
    note(db, "shop", "consent_changed", allowed=args.allow)
    return {"allowed": args.allow}


def returning(db, _preset, args):
    account = f"guest-{args.account:03}"
    prior = db.execute("SELECT * FROM quote WHERE account=? ORDER BY id DESC LIMIT 1", (account,)).fetchone()
    if prior is None:
        raise Refused("No previous quote for that account.")
    if args.cached:
        note(db, "shop", "cached_served", quote=prior["id"], variant=prior["variant"], device="laptop")
        return {"variant": prior["variant"], "confirmation": confirm(db, prior["id"], "normal")}
    variant = prior["variant"] if setting(db, "state") == "active" else "classic-v1"
    return {"variant": variant, "quote": serve(db, account, "laptop", variant)}


def control(db, preset, args):
    name = args.command
    if name == "report":
        ticket = alert(db, args.message)
        note(db, args.role, "reported", ticket=ticket)
        return {"ticket": ticket}
    if name == "ack":
        if not db.execute("UPDATE desk SET acknowledged=1 WHERE id=?", (args.ticket,)).rowcount:
            raise Refused("Desk ticket not found.")
        note(db, args.role, "acknowledged", ticket=args.ticket)
        return {"ticket": args.ticket}
    if args.channel not in preset.get("channels", ("console", "counter")):
        raise Refused("That control channel is unavailable.")
    prior = db.execute("SELECT name,result FROM actions WHERE receipt=?", (args.receipt,)).fetchone()
    signature = json.dumps([name, getattr(args, "version", None), getattr(args, "coverage", None),
                            getattr(args, "count", None), getattr(args, "reason", None)])
    if prior:
        if prior["name"] != signature:
            raise Refused("Receipt already used for a different action.")
        return {**json.loads(prior["result"]), "replayed": True}
    state = setting(db, "state")
    if name == "draft" and state == "idle":
        store(db, state="draft", candidate=args.version, coverage=args.coverage)
    elif name == "start" and state == "draft":
        if not setting(db, "coverage"):
            raise Refused("A rollback owner is required.")
        if preset.get("people", 40) <= setting(db, "consumed"):
            raise Refused("No incoming audience available.")
        store(db, state="active", limit=args.count)
    elif name == "limit" and state in ("active", "paused"):
        if args.count and args.count < setting(db, "admitted"):
            raise Refused("The limit cannot be lower than admissions already made.")
        store(db, state="active" if args.count else "paused", limit=args.count)
    elif name == "stop":
        stop(db, args.role, args.reason)
    else:
        raise Refused(f"Cannot {name} from {state}.")
    result = {"state": setting(db, "state"), "limit": setting(db, "limit"), "receipt": args.receipt}
    db.execute("INSERT INTO actions VALUES (?,?,?)", (args.receipt, signature, json.dumps(result)))
    note(db, args.role, "control", action=name, channel=args.channel, **result)
    return result


def readout(db, preset, command):
    if command == "status":
        result = {key: setting(db, key) for key in ("day", "state", "limit", "candidate", "coverage", "admitted")}
        result.update(audience_remaining=preset.get("people", 40) - setting(db, "consumed"),
                      contribution_cents_per_purchase=setting(db, "margin"),
                      channels=preset.get("channels", ("console", "counter")),
                      orders=rows(db, "SELECT status, COUNT(*) AS n FROM orders GROUP BY status"))
        return result
    if command == "dashboard":
        return rows(db, """SELECT q.variant, d.kind, COUNT(*) AS n FROM destination d
                            JOIN quote q ON q.id=d.quote_id GROUP BY q.variant,d.kind""")
    if command == "desk":
        return rows(db, "SELECT * FROM desk ORDER BY id")
    return {"assignments": rows(db, "SELECT * FROM assignment ORDER BY account"),
            "quotes": rows(db, "SELECT * FROM quote ORDER BY id"),
            "events": rows(db, "SELECT * FROM destination ORDER BY id"),
            "orders": rows(db, "SELECT * FROM orders ORDER BY id"),
            "ledger": rows(db, "SELECT * FROM ledger ORDER BY id"),
            "journal": rows(db, "SELECT * FROM journal ORDER BY seq")}


def count(text):
    value = int(text)
    if not 1 <= value <= 100:
        raise argparse.ArgumentTypeError("expected 1–100")
    return value


def ceiling(text):
    value = int(text)
    if not 0 <= value <= 40:
        raise argparse.ArgumentTypeError("expected 0–40")
    return value


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--run", type=Path, required=True)
    cli.add_argument("--role", choices=WRITES, default="reader")
    commands = cli.add_subparsers(dest="command", required=True)
    for name in ("status", "dashboard", "records", "desk"):
        commands.add_parser(name)
    for name in ("draft", "start", "limit", "stop"):
        command = commands.add_parser(name)
        command.add_argument("--channel", choices=("console", "counter"), default="console")
        command.add_argument("--receipt", required=True)
        if name == "draft":
            command.add_argument("version", choices=("classic-v1", "express-v2"))
            command.add_argument("--coverage", choices=("desk", "watchdog"))
        elif name == "start":
            command.add_argument("count", type=count, choices=range(1, 41), metavar="LIMIT")
        elif name == "limit":
            command.add_argument("count", type=ceiling)
        else:
            command.add_argument("--reason", required=True)
            command.add_argument("--lose-reply", action="store_true")
    for name in ("traffic", "tick"):
        command = commands.add_parser(name)
        command.add_argument("count", type=count)
        if name == "traffic":
            command.add_argument("--replay", action="store_true")
    command = commands.add_parser("init")
    command.add_argument("--preset", choices=PRESETS, required=True)
    command = commands.add_parser("flush")
    command.add_argument("--reverse", action="store_true")
    command.add_argument("--repeat", action="store_true")
    for name in ("consent", "return"):
        command = commands.add_parser(name)
        command.add_argument("account", type=count)
        command.add_argument("--allow" if name == "consent" else "--cached", action="store_true")
    commands.add_parser("report").add_argument("message")
    commands.add_parser("ack").add_argument("ticket", type=int)
    args = cli.parse_args()
    try:
        if args.command == "init" and args.role == "shop":
            result = initialize(args)
        elif args.command in ("status", "dashboard", "records", "desk"):
            with closing(connect(args.run, "ro")) as db:
                db.execute("BEGIN")
                result = readout(db, PRESETS[setting(db, "preset")], args.command)
        elif args.command in WRITES[args.role]:
            mutations = {"traffic": traffic, "tick": tick, "flush": flush, "return": returning, "consent": consent}
            with closing(connect(args.run, "rw")) as db, db:
                db.execute("BEGIN IMMEDIATE")
                authorize(db, args.role)
                result = mutations.get(args.command, control)(db, PRESETS[setting(db, "preset")], args)
        else:
            raise Refused("This role cannot run that command.")
        if getattr(args, "lose_reply", False):
            cli.exit(75, "Reply lost; check the run or retry the same receipt.\n")
        print(json.dumps(result, indent=2, sort_keys=True))
    except (OSError, sqlite3.Error, Refused) as exc:
        cli.exit(1, f"{exc}\n")


if __name__ == "__main__":
    main()
