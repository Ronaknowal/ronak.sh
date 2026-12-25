"""The tables of the lesson, from the saved runs. No training. A run that is not solved counts as 60,050 steps."""
import json
import math
import numpy as np
from fields import S, field

LATE = 60_050
SETTINGS = json.load(open("results/settings.json"))        # the epsilon chosen for each arm on the tuning seeds
LEARNERS = ["moves", "looking inside", "whole", "backward replay"]


def load(name):
    return json.load(open(f"results/{name}.json"))


def solved(rows, i=0):
    return np.array([r["solved"][i] or LATE for r in rows], float)


def own(goal, arm):
    return load(f"own-{goal}-{arm.replace(', ', '-')}-{SETTINGS[goal][arm]}-9001")


def interval(statistic, *groups, paired=False, draws=10_000, seed=0):
    """95% bootstrap interval over runs."""
    rng, n = np.random.default_rng(seed), len(groups[0])
    first = rng.integers(n, size=(draws, n))
    picks = [first if paired or i == 0 else rng.integers(n, size=(draws, len(g))) for i, g in enumerate(groups)]
    return np.percentile(statistic(*(g[p] for g, p in zip(groups, picks))), [2.5, 97.5])


def median(x):
    return np.median(x, axis=-1)


def exact(k, n):
    """Exact 95% interval (Clopper and Pearson) for a share, from k of n runs."""
    below = lambda p, m: sum(math.comb(n, i) * p ** i * (1 - p) ** (n - i) for i in range(m + 1))

    def edge(still_low):
        lo, hi = 0.0, 1.0
        for _ in range(60):
            mid = (lo + hi) / 2
            lo, hi = (mid, hi) if still_low(mid) else (lo, mid)
        return lo
    return (0.0 if k == 0 else edge(lambda p: 1 - below(p, k - 1) < 0.025)), (1.0 if k == n else edge(lambda p: below(p, k) > 0.025))


def text(x):
    lo, hi = interval(median, x)
    return f"{median(x):,.0f} ({lo:,.0f} to {hi:,.0f})"


if __name__ == "__main__":
    for goal in ("trough", "gate"):
        rows = load(f"same-{goal}-9001")
        x = [solved(rows, i) for i in range(4)]
        print(f"SAME STEPS, goal {goal}: median steps to solved (95% interval), runs not solved")
        for name, v in zip(LEARNERS, x):
            print(f"  {name:16s} {text(v):28s} {int((v == LATE).sum())} of {len(v)}")
        print("  looking inside and moves solved at the same check in", int((x[0] == x[1]).sum()), "runs")
        for a, b in ((0, 2), (0, 3), (2, 3)):
            lo, hi = interval(lambda p, q: median(p - q), x[a], x[b], paired=True)
            print(f"  {LEARNERS[a]} minus {LEARNERS[b]}: {median(x[a] - x[b]):,.0f} ({lo:,.0f} to {hi:,.0f}); "
                  f"{LEARNERS[b]} sooner in {int((x[b] < x[a]).sum())}, later in {int((x[b] > x[a]).sum())}")
    for goal in ("trough", "gate"):
        print(f"OWN STEPS, goal {goal}: epsilon, median steps to solved, runs not solved, median first arrival, share of steps begun at random")
        x = {}
        for arm in SETTINGS[goal]:
            rows = own(goal, arm)
            x[arm] = solved(rows)
            first = np.median([r["first"] or LATE for r in rows])
            print(f"  {arm:16s} {SETTINGS[goal][arm]}  {text(x[arm]):28s} {int((x[arm] == LATE).sum()):3d} of {len(rows)}  first {first:7,.0f}  "
                  f"random {np.median([r['explored'] for r in rows]):.2f}")
        for a, b in (("moves", "gates"), ("moves", "gates, whole"), ("gates", "gates, whole"), ("moves", "moves, replay"), ("moves", "keep"),
                     ("moves, replay", "gates, whole")):
            lo, hi = interval(lambda p, q: median(p) - median(q), x[a], x[b])
            rl, rh = interval(lambda p, q: median(p) / median(q), x[a], x[b])
            print(f"  {a} minus {b}: {median(x[a]) - median(x[b]):,.0f} ({lo:,.0f} to {hi:,.0f}); ratio {median(x[a]) / median(x[b]):.1f} ({rl:.1f} to {rh:.1f})")
        for arm in ("moves, replay", "gates, whole"):
            late = lambda v: np.percentile(v, 90, axis=-1)
            lo, hi = interval(late, x[arm])
            print(f"  {arm}: 10% of the runs need more than {late(x[arm]):,.0f} steps ({lo:,.0f} to {hi:,.0f})")

        def share(m, g, w):
            return (median(m) - median(g)) / (median(m) - median(w))
        lo, hi = interval(share, x["moves"], x["gates"], x["gates, whole"])
        print(f"  share of the gain kept without values for the whistles: {share(x['moves'], x['gates'], x['gates, whole']):.2f} ({lo:.2f} to {hi:.2f})")
        for arm in x:
            paths = [r["path"][0] for r in own(goal, arm) if not r["solved"][0]]
            if paths and arm != "corners":
                print(f"  {arm}, not solved: greedy path in steps (None: never arrives)", sorted(paths, key=lambda p: p or 10 ** 6))
    print("GOALS: median share of pairs that arrive within 50 steps, at 5,000, 20,000 and 40,000 steps")
    g = {}
    for arm in ("own", "older", "random", "later"):
        rows = load(f"goals-{arm}-{SETTINGS['goals'][arm]}-9201")
        g[arm] = np.array([r["share"] for r in rows])
        cells = []
        for n in (5, 20, 40):
            v = g[arm][:, n - 1]
            lo, hi = interval(median, v)
            cells.append(f"{median(v):.3f} ({lo:.3f} to {hi:.3f})")
        print(f"  {arm:7s} epsilon {SETTINGS['goals'][arm]}  updates a step {np.mean([r['updates'] for r in rows]):.1f}  " + "  ".join(cells))
    for a, b in (("later", "older"), ("later", "random"), ("older", "own")):
        for n in (5, 20, 40):
            lo, hi = interval(lambda p, q: median(p) - median(q), g[a][:, n - 1], g[b][:, n - 1])
            print(f"  {a} minus {b} at {n},000 steps: {median(g[a][:, n - 1]) - median(g[b][:, n - 1]):.3f} ({lo:.3f} to {hi:.3f})")
    every = load(f"goals-all-{SETTINGS['goals']['all']}-9201")
    print("  all goals, 10 runs, share at 1,000, 2,000 and 5,000 steps:", *(f"{np.median([r['share'][n - 1] for r in every]):.3f}" for n in (1, 2, 5)),
          f" updates a step {np.mean([r['updates'] for r in every]):.0f}")
    print("EXACT 95% INTERVALS for counts out of 100")
    for k in (0, 1, 3, 92, 99, 100):
        lo, hi = exact(k, 100)
        print(f"  {k:3d} of 100: {100 * lo:.1f}% to {100 * hi:.1f}%")
    waits = load("waits")
    behind = [s for s in range(S) if field(s) not in ("n", "w", "e", "s", "north-west")]
    print("FIRST ARRIVAL: cells of the three fields behind a gate that are found sooner with gate whistles:",
          sum(waits["gates"][s] < waits["moves"][s] for s in behind), "of", len(behind))
