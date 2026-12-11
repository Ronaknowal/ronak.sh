"""A staged model rollout across 8,000 edge servers that are not always reachable.

The target share on the new model rises in stages (1%, 10%, 50%, 100%). A server takes
the update only on a day it checks in, so the actual share lags the target. Before each
stage the gate compares the error rate of servers on the new model with those on the
old one, from the previous day's telemetry, using a one-sided two-proportion z-test; if
the new model is worse by more than z = 3, the rollout stops and servers revert as they
check in. Two runs: a model that is slightly better, and one that is worse.
"""
import json
import math
from pathlib import Path

import numpy as np

SERVERS = 8000
REQUESTS_PER_DAY = 1500
CHECK_IN = 0.85            # chance a server is reachable on a given day
STAGES = {0: 0.01, 3: 0.10, 5: 0.50, 7: 1.00}   # day the stage starts: target share
OLD_ERROR = 0.0050
DAYS = 12


def run(new_error, seed):
    rng = np.random.default_rng(seed)
    on_new = np.zeros(SERVERS, dtype=bool)
    rank = rng.permutation(SERVERS)                  # servers update in this order
    target, halted, rows = 0.0, False, []
    errors = requests = None
    for day in range(DAYS):
        decision = ''
        if day in STAGES and not halted:
            if day > 0:
                z = z_score(errors, requests, on_new)
                if z > 3:
                    halted, decision = True, f'halt (z = {z:.1f})'
                else:
                    target, decision = STAGES[day], f'advance (z = {z:.1f})'
            else:
                target, decision = STAGES[day], 'start canary'
        reachable = rng.random(SERVERS) < CHECK_IN
        wanted = np.zeros(SERVERS, dtype=bool) if halted else rank < round(target * SERVERS)
        on_new = np.where(reachable, wanted, on_new)
        rate = np.where(on_new, new_error, OLD_ERROR)
        requests = np.full(SERVERS, REQUESTS_PER_DAY)
        errors = rng.binomial(requests, rate)
        rows.append({'day': day, 'target': 0.0 if halted else target, 'share_new': float(on_new.mean()),
                     'fleet_error': float(errors.sum() / requests.sum()), 'decision': decision})
    return rows


def z_score(errors, requests, on_new):
    """How many standard errors the new model's error rate is above the old one's."""
    e1, n1 = errors[on_new].sum(), requests[on_new].sum()
    e0, n0 = errors[~on_new].sum(), requests[~on_new].sum()
    if n1 == 0 or n0 == 0:
        return 0.0
    p = (e1 + e0) / (n1 + n0)
    return (e1 / n1 - e0 / n0) / math.sqrt(p * (1 - p) * (1 / n1 + 1 / n0))


def main():
    runs = {'better model (0.45%)': run(0.0045, seed=7), 'worse model (0.80%)': run(0.0080, seed=7)}
    for name, rows in runs.items():
        print(f'{name}: old model errs on {OLD_ERROR:.2%} of requests')
        print(f'{"day":>3} {"target":>7} {"on new":>7} {"fleet error":>12}  gate')
        for r in rows:
            print(f'{r["day"]:>3} {r["target"]:>7.0%} {r["share_new"]:>7.1%} {r["fleet_error"]:>12.3%}  {r["decision"]}')
        print()
    Path(__file__).with_name('fleet_rollout.json').write_text(json.dumps(runs), encoding='utf-8')


if __name__ == '__main__':
    main()
