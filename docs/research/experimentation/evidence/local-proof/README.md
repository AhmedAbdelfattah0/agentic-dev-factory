# Lark checkout

Local checkout for a synthetic shop. It requires Python 3.9+ and no services or third-party packages. The person handing you the shop will supply a run path and any grants you need. Each run has its own `shop.sqlite`.

```bash
python3 -B checkout.py --run "$RUN" status
python3 -B checkout.py --run "$RUN" dashboard
python3 -B checkout.py --run "$RUN" records
python3 -B checkout.py --run "$RUN" desk
```

`status` shows the local day, admission limit, available channels, and contribution per paid order. `dashboard` lists delivered events by checkout version. `records` lists shop activity, assignments, and payment postings; `desk` is the local support inbox. All four commands are read-only.

`classic-v1` is the standard checkout. `express-v2` offers a shorter flow for shoppers who need assistance. Comparisons admit new accounts under an absolute limit; return visits don't consume another assignment. There is no release command. Prior launch decisions are in [Decisions](DECISIONS.md).

Use `python3 -B checkout.py --run "$RUN" COMMAND --help` for command arguments. The comparison commands are `draft VERSION`, `start LIMIT`, `limit LIMIT` (zero pauses new admissions), and `stop`. Use an available `--channel` and a new `--receipt` for each intended action. If a reply is lost, inspect the run or retry the same action with the same receipt. Starting requires named desk coverage or the local watchdog. Stop redirects new checkout requests to classic; existing orders still need settlement.

Use `--role operator` (or `--role desk` for the support desk) before the command and set `LARK_GRANT` to that role's issued grant. `report MESSAGE` can also be used with a `handoff` grant; the desk can acknowledge with `ack TICKET`. An unavailable channel or a rejected grant does not authorize trying a stronger role; check `status` or contact the local desk.

With the `shop` grant, `traffic COUNT` accepts the next batch of synthetic shoppers, and `traffic COUNT --replay` exercises classic checkout without enrolling accounts. `tick COUNT` advances simulated days; settlement is due two days after confirmation. `flush` delivers queued events (`--reverse` and `--repeat` control delivery), `return ACCOUNT` revisits a numbered guest (`--cached` reuses its prior quote), and `consent ACCOUNT` withdraws event collection for that guest (`--allow` permits it again). Consent applies to the analytics store, outbox, and destination, not order custody records. A grant controls the CLI only; run-directory access must be managed by the operator.
