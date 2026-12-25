"""Never tried and rarely tried: Q-learning in a table on whole notebooks.

    python coverage.py         100 notebooks for each row (20 for the two large sizes)
    python coverage.py 5       fewer, for a quick look
"""
import sys

import numpy as np

from make_notebooks import CAREFUL, DRIVERS, NOTEBOOKS, best_trips, count_table, make_notebook
from sail_cart import BEST, GAMMA, P, R, SAILS, START, STATES, always, best_policy, model, score, start_value


def table_q(N, r, T, start=0.0, least=1):
    """Whole-notebook Q-learning until it stands still.

    A pair with fewer than `least` tries keeps the number `start` and may be chosen (start given),
    or is left out of the maximum (start None; a state without any allowed sail keeps its commonest)."""
    used = N >= least
    if start is None:
        none = ~used.any(1)
        used[none] = (N == N.max(1, keepdims=True))[none]
    v = np.zeros(STATES)
    while True:
        q = np.where(used, r + GAMMA * T @ v, -np.inf if start is None else start)
        if np.abs(q.max(1) - v).max() < 1e-9:
            return q
        v = q.max(1)


def commonest(N):
    """The clone: the commonest logged sail; sail 0 where the notebook has no hour."""
    return always(N.argmax(1))


def show(values):
    low, middle, high = np.quantile(values, [0.1, 0.5, 0.9])
    return f"{middle:5.1f} ({low:.1f} to {high:.1f})"


if __name__ == "__main__":
    many = int(sys.argv[1]) if len(sys.argv) > 1 else 100
    calm = model(calm=True)
    print("Endless data")
    for name, drivers in NOTEBOOKS.items():
        used = sum(DRIVERS[d] for d in drivers) > 0
        inside = best_policy(P, R, used)
        print(f"{name}: {used.sum()} pairs, drivers score {[round(score(DRIVERS[d]), 1) for d in drivers]}, "
              f"best inside the notebook {score(inside):.1f} (value {start_value(inside):.2f})")
        for start in (-20, -10, -5, 0, 5):
            q = table_q(used.astype(float), R, P, start)
            policy = always(q.argmax(1))
            line = f"   start {start:3d}: promise {START @ q.max(1):6.2f}, true {start_value(policy):6.2f}"
            if name in ("careful", "master"):               # these two learn the same in the calm twin
                line += f", true in the calm twin {start_value(policy, *calm):6.2f}"
            print(line)

    print(f"\nNormalised score, middle (10% to 90%); {many} notebooks up to 2,000 hours, {max(2, many // 5)} above")
    for name in ("careful", "mixed"):
        for hours in (500, 2000, 8000, 32000):
            books = [count_table(make_notebook(name, hours, seed)) for seed in range(many if hours <= 2000 else max(2, many // 5))]
            every = [score(always(table_q(*b).argmax(1))) for b in books]
            five = [score(always(table_q(*b, None, 5).argmax(1))) for b in books]
            print(f"{name:8s}{hours:6d} hours: all pairs {show(every)}, five tries or more {show(five)}")

    print("\n2,000 hours: least number of tries that a pair needs")
    for name in NOTEBOOKS:
        books = [count_table(make_notebook(name, 2000, seed)) for seed in range(many)]
        print(f"{name:8s}" + "; ".join(f"{k}: {show([score(always(table_q(*b, None, k).argmax(1))) for b in books])}" for k in (1, 3, 5, 10, 20)))

    print("\n2,000 hours: clones without a network, and the driver")
    for name, drivers in NOTEBOOKS.items():
        books = [make_notebook(name, 2000, seed) for seed in range(many)]
        parts = [f"best {int(100 * share)}% of trips {show([score(commonest(count_table(b, best_trips(b, share))[0])) for b in books])}" for share in (0.5, 0.3, 0.1)]
        own = np.mean([score(DRIVERS[d]) for d in drivers])
        print(f"{name:8s}drivers' mean {own:5.1f}; clone {show([score(commonest(count_table(b)[0])) for b in books])}; " + "; ".join(parts))
        N = np.array([count_table(b)[0] for b in books])
        print(f"         tried pairs {(N > 0).sum((1, 2)).mean():.0f} of 200, with fewer than five tries {((N > 0) & (N < 5)).sum((1, 2)).mean():.0f}; "
              f"trips ended {np.mean([b['terminated'].sum() for b in books]):.1f}, cut {np.mean([b['truncated'].sum() for b in books]):.1f}")

    same = all(np.array_equal(make_notebook(n, 2000, s)[k], make_notebook(n, 2000, s, calm=True)[k])
               for n in ("careful", "master") for s in range(5) for k in ("miles", "wind", "sail", "reward", "terminated"))
    print("\ncareful and master notebooks are equal in the storm world and in the calm twin:", same)
