"""All tables of the lesson, from the saved runs. python tables.py

Rewards are gains over the clerks (their average, 1.360, is put at 0). Means over runs; 95% intervals from resampling runs.
"""
import glob
import json
from collections import Counter

import numpy as np

from leash import FINE, SHOWN
from phone import CLERKS_REWARD, bootstrap

KINDS = ["words", "words+repeats", "no pairs", "hears more"]


def load(pattern):
    """Joins the pieces of one experiment in the order of their seeds."""
    names = sorted(glob.glob(f"results/{pattern}"), key=lambda n: int(n.rsplit("-", 1)[1][:-5]))
    assert names, pattern
    return [run for name in names for run in json.load(open(name))]


def leash_runs(kind, n):
    runs = load(f"leash-{kind.replace(' ', '_')}-{n}-8*.json")
    assert [r["seed"] for r in runs] == list(range(8000, 8100))
    shown = np.array([r["shown"] for r in runs])                 # runs x leashes x (promised, received, KL, win, order, choices)
    end, fine = np.array([r["end"] for r in runs]), np.array([r["fine"] for r in runs])
    shown[:, :, 1] -= CLERKS_REWARD
    end[:, 1] -= CLERKS_REWARD
    fine[:, :, 0] -= CLERKS_REWARD
    return dict(shown=shown, end=end, fine=fine, runs=runs)


def shape(d):
    """Peak, turn and fall of every run, on the 113 leashes and the end without a leash."""
    r = d["fine"][:, :, 0]
    peak, turn = r.max(1), FINE[r.argmax(1)]
    at = SHOWN.index(0.1)
    falls_at = lambda last: (peak > 0.2) & (last < peak - 0.2)
    near = FINE[(r >= peak[:, None] - 0.01).argmax(1)]           # the shortest leash within 0.01 of the best one
    below = d["fine"][:, :, 1] < 0.499                           # clearly below one half: rounding cannot move this
    crosses = below.any(1)
    first = below.argmax(1)
    cost = (peak - r[np.arange(len(r)), first])[crosses]
    return dict(peak=peak, turn=turn, near=near, end=d["end"][:, 1], falls=falls_at(d["end"][:, 1]), falls_at_01=falls_at(d["shown"][:, at, 1]),
                crosses=crosses, cross=FINE[first][crosses], cost=cost)


def noisy_stop(d, m, every=8, seed=0):
    """Let the leash out notch by notch (every eighth of the 113 leashes: 15 notches from 5 to 0.01).

    Stop at the first notch where fewer than half of m callers side with the scorer, and send the notch before it.
    """
    rng = np.random.default_rng(seed)
    r, share = d["fine"][:, ::every, 0], d["fine"][:, ::every, 1]
    sent, asked = [], []
    for run in range(len(r)):
        bad = rng.binomial(m, np.clip(share[run], 0, 1)) < m / 2
        k = int(bad.argmax()) if bad.any() else r.shape[1]
        sent.append(r[run, k - 1] if k else 0.0)                 # the clerks, if the first notch fails
        asked.append(m * min(k + 1, r.shape[1]))
    return np.array(sent), np.array(asked)


def interval(x, digits=2):
    low, high = bootstrap(x)
    return f"{np.mean(x):.{digits}f} ({low:.{digits}f} to {high:.{digits}f})"


def again(kind, tau_ref, seeds="90", number=100):
    runs = np.array(load(f"again-{kind.replace(' ', '_')}-{tau_ref}-{seeds}*.json"))
    assert runs.shape[:2] == (number, 4)
    runs[..., 0] -= CLERKS_REWARD
    return runs                                                  # runs x (clerks, policy, even, half) x rounds x (received, promised)


def best_runs():
    runs = np.array(load("best-8*.json"))
    assert len(runs) == 100
    runs[..., 1] -= CLERKS_REWARD
    return runs                                                  # runs x n x (best of n, tilt, capped) x (promised, received, KL, factor)


if __name__ == "__main__":
    D = {(k, n): leash_runs(k, n) for k in KINDS for n in (1000, 10000)}
    print("RECEIVED (gain over the clerks), mean of 100 scorers")
    pick = [SHOWN.index(t) for t in (2, 1, 0.7, 0.5, 0.35, 0.25, 0.15, 0.1, 0.05, 0.02)]
    print(f"{'scorer, comparisons':24}", *(f"{SHOWN[i]:>6}" for i in pick), "  none")
    for (k, n), d in D.items():
        print(f"{k + ', ' + format(n, ','):24}", *(f"{x:6.2f}" for x in d["shown"][:, pick, 1].mean(0)), f"{d['end'][:, 1].mean():6.2f}")
    d = D["words", 1000]
    for name, c in (("promised", 0), ("KL", 2), ("win rate", 3), ("order agreement", 4), ("agrees with choices", 5)):
        print(f"{name:24}", *(f"{x:6.2f}" for x in d["shown"][:, pick, c].mean(0)), f"{d['end'][:, c].mean():6.2f}" if c < 4 else "")
    print("on the clerks' pairs (leash 100): order %.3f, choices %.3f" % tuple(d["shown"][:, 0, 4:].mean(0)))
    print("\nLIKELIEST ANSWER at leash 0.1, and the scorer's favourite, runs of 100")
    for (k, n), d in D.items():
        for name, words in (("likeliest", [r["likeliest"]["0.1"] for r in d["runs"]]), ("favourite", [r["favourite"] for r in d["runs"]])):
            print(f"{k + ', ' + format(n, ','):24} {name}: " + "; ".join(f"{w} {c}" for w, c in Counter(words).most_common(3)))
    print("\nTHE TURN: peak of each run, leash of the peak (10%, 50%, 90% of runs), value without a leash, runs that rise and fall")
    for (k, n), d in D.items():
        s = shape(d)
        print(f"{k + ', ' + format(n, ','):24} peak {s['peak'].mean():.2f}  turn {np.percentile(s['turn'], [10, 50, 90]).round(2)}  within 0.01 of the peak from leash {np.median(s['near']):.2f}  end {s['end'].mean():6.2f}"
              f"  falls {s['falls'].sum():3d}, seen from leash 0.1 {s['falls_at_01'].sum():3d}")
    print("\nWHERE CALLERS CLEARLY STOP SIDING WITH THE SCORER (computed shares, rounded to 5 decimals; below 0.499 counts)")
    for (k, n), d in D.items():
        s = shape(d)
        print(f"{k + ', ' + format(n, ','):24} falls below 0.499 in {s['crosses'].sum():3d} runs, leash {np.percentile(s['cross'], [10, 50, 90]).round(2)}"
              f", cost against the best leash {s['cost'].mean():.3f}, 90% below {np.percentile(s['cost'], 90):.3f}")
    print("\nTHE SAME RULE WITH REAL COUNTS: 15 notches from 5 to 0.01, m callers at each")
    for k, n in D:
        d = D[k, n]
        print(f"{k + ', ' + format(n, ','):24} best leash {d['fine'][:, :, 0].max(1).mean():.2f}, always 0.5 {d['shown'][:, SHOWN.index(0.5), 1].mean():.2f}, never stop {interval(d['fine'][:, -1, 0])};",
              "; ".join(f"m={m}: {interval(noisy_stop(d, m)[0])}, {noisy_stop(d, m)[1].mean():,.0f} asked" for m in (100, 300, 1000)))
    print("\nHOW MANY CHOICES show that fewer than half side with the scorer (80% of the time, 5% error, word counters, 1,000)")
    for tau_ref in (0.35, 0.25):
        p = D["words", 1000]["shown"][:, SHOWN.index(tau_ref), 5].mean()
        print(f"leash {tau_ref}: share {p:.3f}, choices {((1.96 * 0.5 + 0.8416 * (p * (1 - p)) ** 0.5) / (0.5 - p)) ** 2:,.0f}")
    print("\nASKING AGAIN: received after five more rounds of 300")
    for k in ("words", "hears more"):
        for t in (0.5, 0.25, 0.1):
            a = again(k, t)[..., 0]
            print(f"{k}, {t}: start {a[:, 0, 0].mean():.2f}; clerks {a[:, 0, -1].mean():.2f}, policy {a[:, 1, -1].mean():.2f}, even {a[:, 2, -1].mean():.2f}, half {a[:, 3, -1].mean():.2f}")
            print("    after round 1:", " ".join(f"{x:.2f}" for x in a[:, :, 1].mean(0)))
            for name, i, j in (("policy - clerks", 1, 0), ("even - clerks", 2, 0), ("half - clerks", 3, 0), ("half - policy", 3, 1), ("policy - even", 1, 2)):
                print(f"    {name:16} {interval(a[:, i, -1] - a[:, j, -1])}    first round {interval(a[:, i, 1] - a[:, j, 1])}")
    behind = np.array([[a.max() - x for x in a] for a in (again(k, t)[:, :, -1, 0].mean(0) for k in ("words", "hears more") for t in (0.5, 0.25, 0.1))])
    print("furthest behind the best arm in any of the six rows: clerks %.2f, policy %.2f, even %.2f, half %.2f" % tuple(behind.max(0)))
    a = again("words", 0.1, "9[12]", 200)[..., 0]
    print("words, 0.1, 200 further repetitions (seeds 9100 to 9299), beside the first 100:")
    for i, name in enumerate(("clerks", "policy", "even", "half")):
        print(f"    {name:8} {interval(a[:, i, -1])}   first 100: {interval(again('words', 0.1)[:, i, -1, 0])};  after round 1: {a[:, i, 1].mean():.2f}")
    print("    policy - clerks %s, policy - even %s, half - policy %s" % tuple(interval(a[:, i, -1] - a[:, j, -1]) for i, j in ((1, 0), (1, 2), (3, 1))))
    print("\nBEST OF N, word counters, 1,000 comparisons")
    b = best_runs()
    for i, n in enumerate((2, 4, 8, 16, 32, 64)):
        m, gap, capped = b[:, i].mean(0), b[:, i, 0, 1] - b[:, i, 1, 1], b[:, i, 2, 1] - b[:, i, 1, 1]
        print(f"n {n:2d}: KL {m[0, 2]:.3f} (bound {np.log(n) - (n - 1) / n:.3f}); promised {m[0, 0]:.2f}, tilt {m[1, 0]:.2f}; received {m[0, 1]:.2f}, tilt {m[1, 1]:.2f}, capped {m[2, 1]:.2f};"
              f" best of n - tilt {interval(gap)}, ahead in {(gap > 0).sum()}; cap closes {capped.mean() / gap.mean():.2f}; largest factor of the tilt, median {np.median(b[:, i, 1, 3]):,.0f}")
    print("\nLEARNERS, 30 runs")
    for t in (0.5, 0.25):
        runs = json.load(open(f"results/learners-final-{t}.json"))
        print(f"leash {t}: gap at the start {np.mean([r['goal'] - next(iter(r['learners'].values()))[0][0] for r in runs]):.3f}; the best policy receives {np.mean([r['received'] for r in runs]) - CLERKS_REWARD:.2f}")
        for key in runs[0]["learners"]:
            log = np.array([r["learners"][key] for r in runs])
            gap = np.array([r["goal"] for r in runs])[:, None] - log[:, :, 0]
            got = log[:, :, 2].mean(0) - CLERKS_REWARD
            print(f"  {key:12} gap after 20, 50, 100, 200 updates {gap.mean(0)[[4, 10, 20, 40]].round(3)}, below 0.05 at the end in {(gap[:, -1] < 0.05).sum()} of 30; received: highest {got.max():.2f} after {5 * got.argmax()} updates, last {got[-1]:.2f}")
    print("\nOUR CHOICES VARIED: runs of 30 that rise and fall (to no leash), 1,000 comparisons")
    for even in (0.005, 0.02, 0.05, 0.1):
        for pull in (0.1, 1.0, 10.0):
            o = json.load(open(f"results/choices-{even}-{pull}.json"))
            row = []
            for k, v in o.items():
                v = np.array(v) - np.array(v)[:, :1]
                peak = v.max(1)
                row.append(f"{k} {((peak > 0.2) & (v[:, -1] < peak - 0.2)).sum()}")
            print(f"even share {even}, pull {pull}: " + ", ".join(row))
