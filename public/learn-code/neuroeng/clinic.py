"""The clinic, rebuilt so that the clock carries the turn.

What an independent check found in the third clinic (wrong_world_round3.py), confirmed in that source:
`make_cases` wrote the direct reply and the on-chain reply into SEPARATE columns,
so the "on-chain" rule was reading the simulator's own label of where a reply came
from.  That label, with no clock test at all, scores .988 on these seeds.  The old
"no setting of its dial rescues it" was empty too: chain_rule never used `window`
on the any-response arm, which is why its curve was flat.

Here a shock at link j produces a TRACE: nothing but arrival times at the muscle,
sorted, with no mark saying which arrival was which.  Every arm reads the same
traces.  A reply can be faked, and only the clock can tell.

Links are numbered j = 1..5 from the muscle outwards:
  1 muscle, 2 junction, 3 forearm, 4 upper arm, 5 root.
Label 0 = nothing blocked.  We shock at a link and time the answer at the muscle.

Arms, all on the same traces:
  no_model        shock the muscle, stop.
  chart_answered  k nearest past cases, but the measurement is only "did it answer?"
  chart_times     k nearest past cases on the arrival times themselves.
  rule_predicted  a link carried the signal only if a reply lands near the time the
                  chain's own arithmetic predicts.  Its window is FIXED, not learned.
  rule_cut        a link carried the signal only if a reply lands later than one cut
                  learned from past cases.
  most_common     always answer the commonest past label.  The floor.
  oracle          reads the generator.  A limit, not a rival.
"""
import sys
import numpy as np

N_LINKS = 5
THETA = 0.25
A0 = 1.0
SIGMA_LOG = 0.35
LAT_BASE = 1.0          # ms, a reply that travelled from link 1
LAT_STEP = 1.2          # ms per further link, population value
LAT_DIRECT = 0.8        # ms, the muscle hit directly by the shock
LAT_NOISE = 0.15        # ms
BLOCK_HI = 0.15
SEEN = np.array([0, 1, 2, 3, 5])
UNSEEN = np.array([4])

K_LIST = [1, 3, 5, 9, 15, 25, 41, 61, 101, 161, 251]
CUT_LIST = [0.0, 0.4, 0.8, 0.9, 1.0, 1.1, 1.2, 1.4, 1.6, 2.0, 2.6]   # ms
FIXED_WINDOW = 0.45     # ms, what the predicted-time rule allows either side
T975 = {1: 12.706, 2: 4.303, 3: 3.182, 4: 2.776, 5: 2.571, 9: 2.262,
        14: 2.145, 19: 2.093, 29: 2.045}


def predicted_time(j, step=LAT_STEP):
    return LAT_BASE + step * (j - 1)


def make_cases(rng, n, labels, share, speed_cv):
    """share    - probability a shock at link >=3 also hits the muscle directly.
       speed_cv - between-person spread of the per-link delay (0 = everyone alike).

    Returns features [n_replies_j, t_first_j, t_last_j for j=1..5] and labels.
    No column says where a reply came from.
    """
    y = rng.choice(labels, size=n)
    feats = np.zeros((n, 3 * N_LINKS))
    for i in range(n):
        t = np.ones(N_LINKS + 1)
        if y[i] > 0:
            t[y[i]] = rng.uniform(0.0, BLOCK_HI)
        step = LAT_STEP * max(0.2, 1.0 + rng.normal(0, speed_cv)) if speed_cv else LAT_STEP
        for j in range(1, N_LINKS + 1):
            arrivals = []
            through = A0 * np.prod(t[1:j + 1]) * np.exp(rng.normal(0, SIGMA_LOG))
            if through >= THETA:
                arrivals.append(predicted_time(j, step) + rng.normal(0, LAT_NOISE))
            if j >= 3 and rng.random() < share:
                direct = A0 * t[1] * np.exp(rng.normal(0, SIGMA_LOG))
                if direct >= THETA:
                    arrivals.append(LAT_DIRECT + rng.normal(0, LAT_NOISE))
            arrivals.sort()
            b = 3 * (j - 1)
            feats[i, b] = len(arrivals)
            if arrivals:
                feats[i, b + 1] = arrivals[0]
                feats[i, b + 2] = arrivals[-1]
    return feats, y


def answered_only(feats):
    """The degraded measurement: five bits, did the muscle answer at all."""
    return (feats[:, 0::3] > 0).astype(float)


def no_model(feats):
    out = np.full(len(feats), -1)
    out[feats[:, 0] == 0] = 1
    return out


def walk(feats, accept):
    """Walk out from the muscle; the first link that did not carry it is the fault."""
    out = np.zeros(len(feats), dtype=int)
    shocks = np.zeros(len(feats), dtype=int)
    for i, f in enumerate(feats):
        answer, used = 0, 0
        for j in range(1, N_LINKS + 1):
            used += 1
            b = 3 * (j - 1)
            n, t_first, t_last = f[b], f[b + 1], f[b + 2]
            if not accept(j, n, t_first, t_last):
                answer = j
                break
        out[i], shocks[i] = answer, used
    return out, shocks


def rule_predicted(feats, window=FIXED_WINDOW):
    def accept(j, n, t_first, t_last):
        if n == 0:
            return False
        want = predicted_time(j)
        return abs(t_first - want) <= window or abs(t_last - want) <= window
    return walk(feats, accept)


def rule_cut(feats, cut):
    def accept(j, n, t_first, t_last):
        return n > 0 and t_last > cut
    return walk(feats, accept)


def _prep(train_x, test_x):
    mu, sd = train_x.mean(0), train_x.std(0) + 1e-9
    return (train_x - mu) / sd, (test_x - mu) / sd


def knn(train_x, train_y, test_x, k, max_dist=None):
    a, b = _prep(train_x, test_x)
    out = np.empty(len(test_x), dtype=int)
    for i in range(len(b)):
        d = np.sqrt(((a - b[i]) ** 2).sum(1))
        idx = np.argpartition(d, min(k, len(d) - 1))[:k]
        if max_dist is not None and d[idx].min() > max_dist:
            out[i] = -1
            continue
        vals, counts = np.unique(train_y[idx], return_counts=True)
        out[i] = vals[np.argmax(counts)]
    return out


def fair_refusal_distance(train_x, q=95.0):
    """A refusal rule that needs no sight of a new kind of case: refuse when the
    nearest past case is further off than the past cases are from each other.
    Fixed at the 95th percentile of their own leave-one-out nearest distances."""
    a, _ = _prep(train_x, train_x)
    n = len(a)
    nd = np.empty(n)
    for i in range(n):
        d = np.sqrt(((a - a[i]) ** 2).sum(1))
        d[i] = np.inf
        nd[i] = d.min()
    return float(np.percentile(nd, q))


def ci95(v):
    v = np.asarray(v, dtype=float)
    n = len(v)
    if n < 2:
        return 0.0
    df = n - 1
    t = T975.get(df, 2.093)
    return float(t * v.std(ddof=1) / np.sqrt(n))


def run_world(seed, share, speed_cv, n_past=400, n_val=200, n_test=400):
    rng = np.random.default_rng(seed)
    past_x, past_y = make_cases(rng, n_past, SEEN, share, speed_cv)
    val_x, val_y = make_cases(rng, n_val, SEEN, share, speed_cv)
    sx, sy = make_cases(rng, n_test, SEEN, share, speed_cv)
    ux, uy = make_cases(rng, n_test, UNSEEN, share, speed_cv)

    k_curve = [(knn(past_x, past_y, val_x, k) == val_y).mean() for k in K_LIST]
    k_best = K_LIST[int(np.argmax(k_curve))]
    pa, va = answered_only(past_x), answered_only(val_x)
    ka_curve = [(knn(pa, past_y, va, k) == val_y).mean() for k in K_LIST]
    ka_best = K_LIST[int(np.argmax(ka_curve))]
    cut_curve = [(rule_cut(val_x, c)[0] == val_y).mean() for c in CUT_LIST]
    cut_best = CUT_LIST[int(np.argmax(cut_curve))]
    dist = fair_refusal_distance(past_x)
    common = int(np.bincount(past_y).argmax())

    r = {"k_best": k_best, "ka_best": ka_best, "cut_best": cut_best,
         "refuse_dist": dist, "k_curve": [round(x, 3) for x in k_curve],
         "cut_curve": [round(x, 3) for x in cut_curve]}
    for tag, xs, ys in (("seen", sx, sy), ("unseen", ux, uy)):
        r[f"no_model_{tag}"] = float((no_model(xs) == ys).mean())
        r[f"chart_answered_{tag}"] = float(
            (knn(pa, past_y, answered_only(xs), ka_best) == ys).mean())
        r[f"chart_times_{tag}"] = float((knn(past_x, past_y, xs, k_best) == ys).mean())
        ref = knn(past_x, past_y, xs, k_best, max_dist=dist)
        r[f"chart_refuse_acc_{tag}"] = float((ref == ys).mean())
        r[f"chart_refused_share_{tag}"] = float((ref == -1).mean())
        p1, s1 = rule_predicted(xs)
        r[f"rule_predicted_{tag}"] = float((p1 == ys).mean())
        p2, s2 = rule_cut(xs, cut_best)
        r[f"rule_cut_{tag}"] = float((p2 == ys).mean())
        r[f"shocks_rule_{tag}"] = float(s2.mean())
        r[f"most_common_{tag}"] = float((ys == common).mean())
    return r


def table(rows, keys, title):
    print(title)
    print(f"  {'arm':26s} {'mean':>7s} {'95% t':>8s}   per-world")
    for k in keys:
        v = [r[k] for r in rows]
        print(f"  {k:26s} {np.mean(v):7.3f} {ci95(v):8.3f}   "
              + " ".join(f"{x:.3f}" for x in v))


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    seeds = [101, 102, 103, 104, 105]
    mode = sys.argv[1] if len(sys.argv) > 1 else "main"

    if mode == "main":
        share, cv = 0.35, 0.0
        rows = [run_world(s, share, cv) for s in seeds]
        print(f"direct-twitch share {share}, between-person speed spread {cv}")
        print("k kept (times) :", [r["k_best"] for r in rows],
              " k kept (answered only):", [r["ka_best"] for r in rows])
        print("cut kept (ms)  :", [r["cut_best"] for r in rows], " over", CUT_LIST)
        print("cut curve, w1  :", rows[0]["cut_curve"])
        print("k curve, w1    :", rows[0]["k_curve"])
        print("refusal distance:", [round(r["refuse_dist"], 2) for r in rows])
        print()
        for tag in ("seen", "unseen"):
            table(rows, [f"no_model_{tag}", f"most_common_{tag}",
                         f"chart_answered_{tag}", f"chart_times_{tag}",
                         f"chart_refuse_acc_{tag}", f"chart_refused_share_{tag}",
                         f"rule_predicted_{tag}", f"rule_cut_{tag}",
                         f"shocks_rule_{tag}"],
                  f"-- {'familiar kinds' if tag == 'seen' else 'the kind the records do NOT hold'} --")
            print()

    elif mode == "share":
        print("direct-twitch share swept, speed spread 0; mean over 5 worlds")
        print(f"{'share':>6s} {'answered-only chart':>20s} {'times chart':>12s} "
              f"{'predicted':>10s} {'learned cut':>12s}")
        for share in (0.0, 0.2, 0.35, 0.5, 0.8, 1.0):
            rows = [run_world(s, share, 0.0) for s in seeds]
            print(f"{share:6.2f} "
                  f"{np.mean([r['chart_answered_seen'] for r in rows]):20.3f} "
                  f"{np.mean([r['chart_times_seen'] for r in rows]):12.3f} "
                  f"{np.mean([r['rule_predicted_seen'] for r in rows]):10.3f} "
                  f"{np.mean([r['rule_cut_seen'] for r in rows]):12.3f}")

    elif mode == "speed":
        print("between-person speed spread swept, direct share 0.35; mean over 5 worlds")
        print(f"{'spread':>7s} {'times chart':>12s} {'predicted':>10s} {'learned cut':>12s}")
        for cv in (0.0, 0.1, 0.2, 0.3):
            rows = [run_world(s, 0.35, cv) for s in seeds]
            print(f"{cv:7.2f} "
                  f"{np.mean([r['chart_times_seen'] for r in rows]):12.3f} "
                  f"{np.mean([r['rule_predicted_seen'] for r in rows]):10.3f} "
                  f"{np.mean([r['rule_cut_seen'] for r in rows]):12.3f}")
