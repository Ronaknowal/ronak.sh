"""N1 pilot: can a chain model beat a table of past cases at locating a block?

World ("the arm that will not lift the mug"): a five-station chain from the
muscle out to the root.  A case has at most one blocked station.  A test = a
single shock delivered at one station; we record whether the muscle answered
and, if it did, how long it took.

The honest trap built into the world: a shock meant for the nerve can also
reach the muscle directly (current spread).  A response therefore does not
prove that the chain above the muscle is intact.  The latency gives it away.

Arms
  muscle_only   : shock the muscle, stop.  Answers only "muscle" or abstains.
  table_knn     : k-nearest past cases over the full measurement vector, k tuned.
  chain_naive   : lowest station with no response = the fault.  Ignores latency.
  chain_fixed   : same rule, but a short-latency response is not counted as
                  proof that the chain transmitted.
  oracle        : knows the generator.  A limit, not a rival.

Stations: 1 muscle, 2 junction, 3 nerve-forearm, 4 nerve-upper-arm, 5 root.
Label 0 = no fault.
"""
import numpy as np

N_STATIONS = 5
THETA = 0.25          # detection threshold on response amplitude (arbitrary units)
A0 = 1.0
SIGMA_LOG = 0.35      # multiplicative noise on amplitude
LAT_BASE = 1.0        # ms, through-chain latency at station 1
LAT_STEP = 1.2        # ms added per station further out
LAT_DIRECT = 0.8      # ms, latency of a directly activated muscle
LAT_NOISE = 0.15      # ms
P_SPREAD = 0.35       # chance a shock at station >=3 also reaches the muscle
BLOCK_HI = 0.15       # a blocked station passes at most this fraction


def make_cases(rng, n, labels):
    """Return (features, y).  features = [det_1..det_5, lat_1..lat_5]."""
    y = rng.choice(labels, size=n)
    feats = np.zeros((n, 2 * N_STATIONS))
    for i in range(n):
        t = np.ones(N_STATIONS + 1)          # t[1..5], t[0] unused
        if y[i] > 0:
            t[y[i]] = rng.uniform(0.0, BLOCK_HI)
        for k in range(1, N_STATIONS + 1):
            through = A0 * np.prod(t[1:k + 1]) * np.exp(rng.normal(0, SIGMA_LOG))
            direct = 0.0
            if k >= 3 and rng.random() < P_SPREAD:
                # the shock reaches the muscle itself; only the muscle must work
                direct = A0 * t[1] * np.exp(rng.normal(0, SIGMA_LOG))
            amp = max(through, direct)
            if amp >= THETA:
                feats[i, k - 1] = 1.0
                if direct > through:
                    lat = LAT_DIRECT
                else:
                    lat = LAT_BASE + LAT_STEP * (k - 1)
                feats[i, N_STATIONS + k - 1] = lat + rng.normal(0, LAT_NOISE)
            else:
                feats[i, N_STATIONS + k - 1] = 0.0   # no response, no latency
    return feats, y


def muscle_only(feats):
    """Shock the muscle and stop.  -1 means 'no answer'."""
    out = np.full(len(feats), -1)
    out[feats[:, 0] == 0.0] = 1          # muscle silent -> the muscle is at fault
    return out


def chain_rule(feats, use_latency):
    """Lowest station with no (credible) response is the fault."""
    out = np.zeros(len(feats), dtype=int)
    for i, f in enumerate(feats):
        answer = 0
        for k in range(1, N_STATIONS + 1):
            det = f[k - 1] == 1.0
            if det and use_latency and k >= 2:
                expected = LAT_BASE + LAT_STEP * (k - 1)
                # a response far too early cannot have come through the chain
                if f[N_STATIONS + k - 1] < expected - 2 * LAT_STEP:
                    det = False
            if not det:
                answer = k
                break
        out[i] = answer
    return out


def knn(train_x, train_y, test_x, k):
    mu, sd = train_x.mean(0), train_x.std(0) + 1e-9
    a = (train_x - mu) / sd
    b = (test_x - mu) / sd
    out = np.empty(len(test_x), dtype=int)
    for i in range(len(b)):
        d = np.sqrt(((a - b[i]) ** 2).sum(1))
        idx = np.argpartition(d, k)[:k]
        vals, counts = np.unique(train_y[idx], return_counts=True)
        out[i] = vals[np.argmax(counts)]
    return out


def oracle(feats, y):
    return y.copy()


def run_world(seed, n_past=400, n_val=200, n_test=400):
    rng = np.random.default_rng(seed)
    seen = np.array([0, 1, 2, 3, 5])
    unseen = np.array([4])

    past_x, past_y = make_cases(rng, n_past, seen)
    val_x, val_y = make_cases(rng, n_val, seen)
    test_seen_x, test_seen_y = make_cases(rng, n_test, seen)
    test_unseen_x, test_unseen_y = make_cases(rng, n_test, unseen)

    # tune k for the table on a validation split drawn from the SAME case mix
    ks = [1, 3, 5, 9, 15, 25, 41]
    scores = [(knn(past_x, past_y, val_x, k) == val_y).mean() for k in ks]
    k_best = ks[int(np.argmax(scores))]

    res = {"k_best": k_best, "k_curve": dict(zip(ks, [round(s, 3) for s in scores]))}
    for name, xs, ys in (("seen", test_seen_x, test_seen_y),
                         ("unseen", test_unseen_x, test_unseen_y)):
        mo = muscle_only(xs)
        res[f"muscle_only_{name}"] = float((mo == ys).mean())
        res[f"muscle_only_noanswer_{name}"] = float((mo == -1).mean())
        res[f"table_{name}"] = float((knn(past_x, past_y, xs, k_best) == ys).mean())
        res[f"chain_naive_{name}"] = float((chain_rule(xs, False) == ys).mean())
        res[f"chain_fixed_{name}"] = float((chain_rule(xs, True) == ys).mean())
        res[f"oracle_{name}"] = 1.0
    return res


if __name__ == "__main__":
    import sys, json
    sys.stdout.reconfigure(encoding="utf-8")
    seeds = [int(s) for s in (sys.argv[1:] or ["1", "2", "3", "4", "5"])]
    rows = [run_world(s) for s in seeds]
    keys = [k for k in rows[0] if k not in ("k_best", "k_curve")]
    print("k chosen per world:", [r["k_best"] for r in rows])
    print("k curve, world 1  :", rows[0]["k_curve"])
    print()
    print(f"{'arm':28s} {'mean':>7s} {'sd':>7s}   per-world")
    for k in keys:
        v = np.array([r[k] for r in rows])
        print(f"{k:28s} {v.mean():7.3f} {v.std(ddof=1):7.3f}   "
              + " ".join(f"{x:.3f}" for x in v))
