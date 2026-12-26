"""N1 pilot, round 3.  The arm that will not lift the mug.

World: five stations between the shock and the mug.
  1 muscle, 2 junction, 3 nerve in the forearm, 4 nerve in the upper arm, 5 root.
A case has at most one blocked station; label 0 means nothing is blocked.

A test = one shock at one station.  What comes back is not a yes/no but a short
trace, and we read two things off it:
  early   - the muscle twitched at about 0.8 ms.  A shock meant for the nerve
            also reaches the muscle directly, so this says only "the muscle
            itself works".
  onchain - the muscle twitched at about 1.0 + 1.2*(k-1) ms, the time it takes
            if the signal really travelled station k -> muscle.
Both can be true in the same trace.

Arms
  muscle_only       shock the muscle, stop.  Answers "muscle" or abstains.
  table             k nearest past cases over the whole measurement vector.
  chain_any         lowest station with no response of ANY kind is the fault.
  chain_onchain     lowest station with no ON-CHAIN response is the fault.
  oracle            knows the generator.  A limit, not a rival.

The table and both chain rules are each given one number to tune, on the same
validation split: k for the table, the acceptance window (ms) for the rules.
"""
import sys
import numpy as np

N_STATIONS = 5
THETA = 0.25
A0 = 1.0
SIGMA_LOG = 0.35
LAT_BASE = 1.0
LAT_STEP = 1.2
LAT_DIRECT = 0.8
LAT_NOISE = 0.15
P_SPREAD = 0.35
BLOCK_HI = 0.15

K_LIST = [1, 3, 5, 9, 15, 25, 41, 61, 101, 161, 251]
WIN_LIST = [0.15, 0.3, 0.45, 0.6, 0.9, 1.2, 1.8, 2.4]   # ms, half-width of the
#            window a response must fall in to count as having come on-chain


def expected_latency(k):
    return LAT_BASE + LAT_STEP * (k - 1)


def make_cases(rng, n, labels):
    """features per station k: [early_k, onchain_k, lat_early_k, lat_onchain_k]."""
    y = rng.choice(labels, size=n)
    feats = np.zeros((n, 4 * N_STATIONS))
    for i in range(n):
        t = np.ones(N_STATIONS + 1)
        if y[i] > 0:
            t[y[i]] = rng.uniform(0.0, BLOCK_HI)
        for k in range(1, N_STATIONS + 1):
            through = A0 * np.prod(t[1:k + 1]) * np.exp(rng.normal(0, SIGMA_LOG))
            direct = 0.0
            if k >= 3 and rng.random() < P_SPREAD:
                direct = A0 * t[1] * np.exp(rng.normal(0, SIGMA_LOG))
            base = 4 * (k - 1)
            if k == 1:
                # a shock at the muscle IS direct activation; there is no chain
                # above it to travel, so its one response sits at LAT_BASE
                if through >= THETA:
                    feats[i, base + 1] = 1.0
                    feats[i, base + 3] = expected_latency(1) + rng.normal(0, LAT_NOISE)
                continue
            if direct >= THETA:
                feats[i, base + 0] = 1.0
                feats[i, base + 2] = LAT_DIRECT + rng.normal(0, LAT_NOISE)
            if through >= THETA:
                feats[i, base + 1] = 1.0
                feats[i, base + 3] = expected_latency(k) + rng.normal(0, LAT_NOISE)
    return feats, y


def muscle_only(feats):
    out = np.full(len(feats), -1)
    out[feats[:, 1] == 0.0] = 1
    return out


def chain_rule(feats, window, use_onchain):
    """Walk out from the muscle; stop at the first station that does not answer.

    use_onchain False: any response at all counts (the naive reading).
    use_onchain True : only a response inside the window around the latency the
                       chain predicts counts.
    """
    out = np.zeros(len(feats), dtype=int)
    shocks = np.zeros(len(feats), dtype=int)
    for i, f in enumerate(feats):
        answer, used = 0, 0
        for k in range(1, N_STATIONS + 1):
            used += 1
            base = 4 * (k - 1)
            early, onchain = f[base] == 1.0, f[base + 1] == 1.0
            if use_onchain:
                det = onchain and abs(f[base + 3] - expected_latency(k)) <= window
            else:
                det = early or onchain
            if not det:
                answer = k
                break
        out[i], shocks[i] = answer, used
    return out, shocks


def knn(train_x, train_y, test_x, k):
    mu, sd = train_x.mean(0), train_x.std(0) + 1e-9
    a, b = (train_x - mu) / sd, (test_x - mu) / sd
    out = np.empty(len(test_x), dtype=int)
    for i in range(len(b)):
        d = np.sqrt(((a - b[i]) ** 2).sum(1))
        idx = np.argpartition(d, k)[:k]
        vals, counts = np.unique(train_y[idx], return_counts=True)
        out[i] = vals[np.argmax(counts)]
    return out


def per_class(pred, y):
    return {int(c): round(float((pred[y == c] == c).mean()), 3) for c in np.unique(y)}


def run_world(seed, n_past=400, n_val=200, n_test=400):
    rng = np.random.default_rng(seed)
    seen = np.array([0, 1, 2, 3, 5])
    unseen = np.array([4])
    past_x, past_y = make_cases(rng, n_past, seen)
    val_x, val_y = make_cases(rng, n_val, seen)
    tx = {"seen": make_cases(rng, n_test, seen),
          "unseen": make_cases(rng, n_test, unseen)}

    kc = [(knn(past_x, past_y, val_x, k) == val_y).mean() for k in K_LIST]
    k_best = K_LIST[int(np.argmax(kc))]
    wc = [(chain_rule(val_x, w, True)[0] == val_y).mean() for w in WIN_LIST]
    w_best = WIN_LIST[int(np.argmax(wc))]
    wc_any = [(chain_rule(val_x, w, False)[0] == val_y).mean() for w in WIN_LIST]

    res = {"k_best": k_best, "w_best": w_best,
           "k_curve": [round(s, 3) for s in kc],
           "w_curve": [round(s, 3) for s in wc],
           "w_curve_any": [round(s, 3) for s in wc_any]}
    for name, (xs, ys) in tx.items():
        mo = muscle_only(xs)
        res[f"muscle_only_{name}"] = float((mo == ys).mean())
        res[f"muscle_only_noanswer_{name}"] = float((mo == -1).mean())
        tb = knn(past_x, past_y, xs, k_best)
        res[f"table_{name}"] = float((tb == ys).mean())
        ca, sa = chain_rule(xs, w_best, False)
        res[f"chain_any_{name}"] = float((ca == ys).mean())
        co, so = chain_rule(xs, w_best, True)
        res[f"chain_onchain_{name}"] = float((co == ys).mean())
        res[f"shocks_chain_{name}"] = float(so.mean())
        res[f"shocks_table_{name}"] = float(N_STATIONS)
        if name == "seen":
            res["byclass_table"] = per_class(tb, ys)
            res["byclass_chain_any"] = per_class(ca, ys)
            res["byclass_chain_onchain"] = per_class(co, ys)
    return res


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    seeds = [int(s) for s in (sys.argv[1:] or ["1", "2", "3", "4", "5"])]
    rows = [run_world(s) for s in seeds]
    print("k list      :", K_LIST)
    print("k chosen    :", [r["k_best"] for r in rows])
    print("k curve w1  :", rows[0]["k_curve"])
    print("window list :", WIN_LIST)
    print("window kept :", [r["w_best"] for r in rows])
    print("win curve w1:", rows[0]["w_curve"], " (on-chain rule)")
    print("win curve w1:", rows[0]["w_curve_any"], " (any-response rule)")
    print()
    skip = ("k_best", "w_best", "k_curve", "w_curve", "w_curve_any",
            "byclass_table", "byclass_chain_any", "byclass_chain_onchain")
    print(f"{'arm':30s} {'mean':>7s} {'sd':>7s}   per-world")
    for key in [k for k in rows[0] if k not in skip]:
        v = np.array([r[key] for r in rows])
        print(f"{key:30s} {v.mean():7.3f} {v.std(ddof=1):7.3f}   "
              + " ".join(f"{x:.3f}" for x in v))
    print()
    print("per-class accuracy, SEEN cases, world 1 "
          "(0 nothing blocked, 1 muscle, 2 junction, 3 forearm, 5 root):")
    for key in ("byclass_table", "byclass_chain_any", "byclass_chain_onchain"):
        print(f"  {key:24s}", rows[0][key])
