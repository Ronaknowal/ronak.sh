"""N1 pilot, round 4: give the table of past cases its best sensible form.

Two upgrades, both of which a clinic could really have:
  1. more past cases (100 / 400 / 1600 / 6400) - does the gap close with data?
  2. the right to say "I have not seen a case like this": the table refuses to
     answer when its nearest past case is further away than a distance it tunes
     on the same validation split.

Reported for every arm: accuracy, and separately how often it gave no answer.
A refusal is counted as a wrong answer in the accuracy column, as for the
muscle-only arm, and shown on its own beside it.
"""
import sys
import numpy as np
from pilot_chain3 import (K_LIST, WIN_LIST, make_cases, muscle_only,
                         chain_rule, N_STATIONS)

DIST_LIST = [0.5, 1.0, 1.5, 2.0, 3.0, 4.0, 6.0, 1e9]   # 1e9 = never refuse
PAST_SIZES = [100, 400, 1600, 6400]


def knn_full(train_x, train_y, test_x, k, max_dist):
    """k nearest past cases, with the right to refuse.  -1 = no answer."""
    mu, sd = train_x.mean(0), train_x.std(0) + 1e-9
    a, b = (train_x - mu) / sd, (test_x - mu) / sd
    out = np.empty(len(test_x), dtype=int)
    for i in range(len(b)):
        d = np.sqrt(((a - b[i]) ** 2).sum(1))
        idx = np.argpartition(d, min(k, len(d) - 1))[:k]
        if d[idx].min() > max_dist:
            out[i] = -1
            continue
        vals, counts = np.unique(train_y[idx], return_counts=True)
        out[i] = vals[np.argmax(counts)]
    return out


def score(pred, y):
    return float((pred == y).mean()), float((pred == -1).mean())


def run_world(seed, n_test=400):
    rng = np.random.default_rng(seed)
    seen = np.array([0, 1, 2, 3, 5])
    unseen = np.array([4])
    val_x, val_y = make_cases(rng, 200, seen)
    tseen = make_cases(rng, n_test, seen)
    tunseen = make_cases(rng, n_test, unseen)

    # the chain rule tunes its one number on the same validation split
    wc = [(chain_rule(val_x, w, True)[0] == val_y).mean() for w in WIN_LIST]
    w_best = WIN_LIST[int(np.argmax(wc))]

    res = {"w_best": w_best}
    for name, (xs, ys) in (("seen", tseen), ("unseen", tunseen)):
        ca, _ = chain_rule(xs, w_best, False)
        co, so = chain_rule(xs, w_best, True)
        res[f"chain_any_{name}"] = score(ca, ys)[0]
        res[f"chain_onchain_{name}"] = score(co, ys)[0]
        res[f"shocks_chain_{name}"] = float(so.mean())
        res[f"muscle_only_{name}"] = score(muscle_only(xs), ys)[0]
        res[f"muscle_only_refuse_{name}"] = score(muscle_only(xs), ys)[1]

    for n_past in PAST_SIZES:
        past_x, past_y = make_cases(rng, n_past, seen)
        kc = [(knn_full(past_x, past_y, val_x, k, 1e9) == val_y).mean()
              for k in K_LIST if k < n_past]
        ks = [k for k in K_LIST if k < n_past]
        k_best = ks[int(np.argmax(kc))]
        dc = [(knn_full(past_x, past_y, val_x, k_best, dd) == val_y).mean()
              for dd in DIST_LIST]
        d_best = DIST_LIST[int(np.argmax(dc))]
        res[f"k_best_{n_past}"] = k_best
        res[f"d_best_{n_past}"] = d_best
        res[f"k_curve_{n_past}"] = [round(s, 3) for s in kc]
        res[f"d_curve_{n_past}"] = [round(s, 3) for s in dc]
        for name, (xs, ys) in (("seen", tseen), ("unseen", tunseen)):
            acc, ref = score(knn_full(past_x, past_y, xs, k_best, d_best), ys)
            res[f"table_{name}_{n_past}"] = acc
            res[f"table_refuse_{name}_{n_past}"] = ref
            acc0, _ = score(knn_full(past_x, past_y, xs, k_best, 1e9), ys)
            res[f"tableNoRefuse_{name}_{n_past}"] = acc0
    return res


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    seeds = [int(s) for s in (sys.argv[1:] or ["1", "2", "3", "4", "5"])]
    rows = [run_world(s) for s in seeds]

    def show(key, label=None):
        v = np.array([r[key] for r in rows], dtype=float)
        n = len(v)
        se = v.std(ddof=1) / np.sqrt(n) if n > 1 else 0.0
        print(f"{label or key:36s} {v.mean():7.3f}  +/-{1.96 * se:6.3f} (sd "
              f"{v.std(ddof=1):.3f})   " + " ".join(f"{x:.3f}" for x in v))

    print("windows kept by the chain rule:", [r["w_best"] for r in rows])
    print("k kept per past-set size      :",
          {n: [r[f"k_best_{n}"] for r in rows] for n in PAST_SIZES})
    print("refusal distance kept         :",
          {n: [r[f"d_best_{n}"] for r in rows] for n in PAST_SIZES})
    print("k curve, world 1, 6400 past   :", rows[0]["k_curve_6400"])
    print("distance curve, w1, 6400 past :", rows[0]["d_curve_6400"],
          " over", DIST_LIST)
    print()
    print(f"{'arm':36s} {'mean':>7s}  {'95% t':>9s}")
    for name in ("seen", "unseen"):
        print(f"-- cases of a kind the records {'do' if name == 'seen' else 'do NOT'} contain --")
        show(f"muscle_only_{name}", f"no model: shock the muscle, stop [{name}]")
        show(f"muscle_only_refuse_{name}", f"   ... share with no answer [{name}]")
        for n in PAST_SIZES:
            show(f"table_{name}_{n}", f"table, {n} past cases, may refuse [{name}]")
            show(f"table_refuse_{name}_{n}", f"   ... share refused [{name}]")
        show(f"tableNoRefuse_{name}_6400", f"table, 6400 past, must answer [{name}]")
        show(f"chain_any_{name}", f"chain rule, any response [{name}]")
        show(f"chain_onchain_{name}", f"chain rule, on-chain response [{name}]")
        show(f"shocks_chain_{name}", f"   shocks the chain rule needed [{name}]")
        print()
