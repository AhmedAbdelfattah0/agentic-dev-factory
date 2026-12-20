# E evidence: synthetic materials (partial)

Local synthetic materials behind the E numbers reported in `../behavior-e.md`, `../controls-e.md` and `../recheck-e.md`. Everything here is generated, with no customer data, real names, tokens or device paths (privacy-scanned before commit). Run results were observed in one unblinded run per arm on commits before the correction and are not attributable to E alone.

**Included:** `checks/` (`replay.py`, `hill.py`, `hill.md`), `local-proof/` (synthetic checkout, inputs, evaluator operating sequence and observer), `e6bench/packet/` and `e6bench/confirmed.jsonl`, `round12/coverage.md`.

**Excluded, on purpose:**
- `local-proof/desk-night`, `round12/{alder,case-orders,case-screen,case-stock}`: generated access grants (credential-shaped).
- `local-proof/evaluator/key.json`, `e6bench/key.md`, `e6bench/sealed/`, `compare-b/key.md`: private evaluator keys and sealed confirmations. Publishing them would unblind any retest, including the blinded post-stop retest pending in the experimentation README.
- `round12/mature/shop.sqlite`: binary database that could not be reviewed as text.
- `backend-lab/`, `close13/`, `join-lab/`, `compose-source/`, `compare-b/context.md`: not reviewed for this commit.

**Consequence:** the E numbers are reported, but they cannot be fully reproduced from Git. The evaluator keys and grants needed to replay scored sessions are withheld.
