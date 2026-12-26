"""N1 pilot, round 2.  Same world as pilot_chain.py, three fixes:

  * the chain model's one free number (how early a response has to be before we
    refuse to believe it came through the chain) is tuned on the SAME
    validation split, over the same kind of list, as the table's k;
  * the table's k list is widened, because k chose the edge of the old list;
  * per-class accuracy and the number of shocks each arm needs are printed.
"""
import sys
import numpy as np
from pilot_chain import (N_STATIONS, LAT_BASE, LAT_STEP, make_cases,
                         muscle_only, knn)

K_LIST = [1, 3, 5, 9, 15, 25, 41, 61, 101, 161, 251]
MARGIN_LIST = [0.0, 0.3, 0.6, 0.9, 1.2, 1.8, 2.4, 3.0, 99.0]  # ms; 99 = never believe


def chain_rule(feats, margin):
    """Lowest station with no credible response is the fault.

    margin = how far below the expected through-chain latency a response may
    fall before it is treated as a direct muscle twitch rather than proof that
    the chain carried the signal.  margin 99 disables the chain test entirely
    (every response is believed); a margin of 0 believes nothing early.
    """
    out = np.zeros(len(feats), dtype=int)
    shocks = np.zeros(len(feats), dtype=int)
    for i, f in enumerate(feats):
        answer = 0
        used = 0
        for k in range(1, N_STATIONS + 1):
            used += 1
            det = f[k - 1] == 1.0
            if det and k >= 2 and margin < 90.0:
                expected = LAT_BASE + LAT_STEP * (k - 1)
                if f[N_STATIONS + k - 1] < expected - margin:
                    det = False
            if not det:
                answer = k
                break
        out[i] = answer
        shocks[i] = used
    return out, shocks


def per_class(pred, y, classes):
    return {int(c): round(float((pred[y == c] == c).mean()), 3) for c in classes}


def run_world(seed, n_past=400, n_val=200, n_test=400):
    rng = np.random.default_rng(seed)
    seen = np.array([0, 1, 2, 3, 5])
    unseen = np.array([4])

    past_x, past_y = make_cases(rng, n_past, seen)
    val_x, val_y = make_cases(rng, n_val, seen)
    tx = {"seen": make_cases(rng, n_test, seen),
          "unseen": make_cases(rng, n_test, unseen)}

    k_scores = [(knn(past_x, past_y, val_x, k) == val_y).mean() for k in K_LIST]
    k_best = K_LIST[int(np.argmax(k_scores))]
    m_scores = [(chain_rule(val_x, m)[0] == val_y).mean() for m in MARGIN_LIST]
    m_best = MARGIN_LIST[int(np.argmax(m_scores))]

    res = {"k_best": k_best, "m_best": m_best,
           "k_curve": [round(s, 3) for s in k_scores],
           "m_curve": [round(s, 3) for s in m_scores]}
    for name, (xs, ys) in tx.items():
        classes = np.unique(ys)
        mo = muscle_only(xs)
        res[f"muscle_only_{name}"] = float((mo == ys).mean())
        res[f"muscle_only_noanswer_{name}"] = float((mo == -1).mean())
        tb = knn(past_x, past_y, xs, k_best)
        res[f"table_{name}"] = float((tb == ys).mean())
        cn, sn = chain_rule(xs, 99.0)
        res[f"chain_believes_all_{name}"] = float((cn == ys).mean())
        cf, sf = chain_rule(xs, m_best)
        res[f"chain_tuned_{name}"] = float((cf == ys).mean())
        res[f"shocks_chain_{name}"] = float(sf.mean())
        if name == "seen":
            res["byclass_table"] = per_class(tb, ys, classes)
            res["byclass_chain_believes_all"] = per_class(cn, ys, classes)
            res["byclass_chain_tuned"] = per_class(cf, ys, classes)
    return res


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    seeds = [int(s) for s in (sys.argv[1:] or ["1", "2", "3", "4", "5"])]
    rows = [run_world(s) for s in seeds]
    print("k list     :", K_LIST)
    print("k chosen   :", [r["k_best"] for r in rows])
    print("k curve w1 :", rows[0]["k_curve"])
    print("margin list:", MARGIN_LIST)
    print("margin kept:", [r["m_best"] for r in rows])
    print("m curve w1 :", rows[0]["m_curve"])
    print()
    skip = ("k_best", "m_best", "k_curve", "m_curve",
            "byclass_table", "byclass_chain_believes_all", "byclass_chain_tuned")
    print(f"{'arm':30s} {'mean':>7s} {'sd':>7s}   per-world")
    for key in [k for k in rows[0] if k not in skip]:
        v = np.array([r[key] for r in rows])
        print(f"{key:30s} {v.mean():7.3f} {v.std(ddof=1):7.3f}   "
              + " ".join(f"{x:.3f}" for x in v))
    print()
    print("per-class accuracy on SEEN cases, world 1 "
          "(0 none, 1 muscle, 2 junction, 3 forearm, 5 root):")
    for key in ("byclass_table", "byclass_chain_believes_all", "byclass_chain_tuned"):
        print(f"  {key:28s}", rows[0][key])
