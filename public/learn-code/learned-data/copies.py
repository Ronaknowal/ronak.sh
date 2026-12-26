"""Changed copies that keep the weight: rules, two dials, twelve dials, random policies.

Each change is a fixed matrix T, so endless copies enter the fit only through
T A T' and T b (A and b are the averages over the slips). Nothing is drawn.

python copies.py practice | final
"""
import json, sys, time
from henhouse import *

KINDS = ("turn round", "step aside", "smear", "one silent", "halves swapped", "shake", "louder or quieter", "louder")
HONEST = 6                                   # the last two change what the reading says about the weight
STRENGTH = (0.1, 0.25, 0.5, 0.75, 1.0)
SHARE = np.array((0, 0.25, 0.5, 1.0, 2.0))   # copies of one kind for each slip
TOTAL = (0, 1, 2, 4, 8, 16)                  # copies for each slip, spread evenly over the kinds
TRIES = (1, 5, 25, 100, 1000)


def grow(m):
    t = np.eye(9); t[:8, :8] = m; return t


def changes(s):
    """The equally likely matrices of every kind at strength s."""
    e = np.eye(8); up, down = np.eye(8, k=1), np.eye(8, k=-1)
    return ([grow(e[::-1])], [grow((1 - s) * e + s * up), grow((1 - s) * e + s * down)],
            [grow((1 - s) * e + s * (up + down) / 2)], [grow(e - s * np.outer(e[j], e[j])) for j in range(8)],
            [grow((1 - s) * e + s * np.roll(e, 4, 0))], None,
            [grow((1 + 0.4 * s) * e), grow((1 - 0.4 * s) * e)], [grow((1 + 0.4 * s) * e)])


def averages(x, y):
    """A and b of the slips, and of every kind at every strength: [strength, kind, flock]."""
    n = y.shape[1]; a = x.swapaxes(1, 2) @ x / n; b = (x * y[..., None]).sum(1) / n; aa, bb = [], []
    for s in STRENGTH:
        p, q = [], []
        for ts in changes(s):
            if ts is None: p.append(a + (0.3 * s) ** 2 * np.diag([1.0] * 8 + [0])); q.append(b)
            else: p.append(sum(t @ a @ t.T for t in ts) / len(ts)); q.append(sum(b @ t.T for t in ts) / len(ts))
        aa.append(p); bb.append(q)
    return a, b, np.array(aa), np.array(bb)


def solve(a, b): return np.linalg.solve(a + RIDGE * PULL, b[..., None])[..., 0]


def two_dials(av, kinds, s, total):
    a, b, aa, bb = av; h = total / len(kinds)
    return solve(a + h * aa[s][kinds].sum(0), b + h * bb[s][kinds].sum(0))


def policy(av, s, h):
    """s and h: one strength number and one share for each kind, for each flock or for all."""
    a, b, aa, bb = av; r = np.arange(len(a)); a, b = a.copy(), b.copy()
    for k in range(s.shape[-1]):
        a += h[..., k, None, None] * aa[s[..., k], k, r]; b += h[..., k, None] * bb[s[..., k], k, r]
    return solve(a, b)


grams = lambda m: 1000 * np.sqrt(np.maximum(m - NOISE ** 2, 0))   # the judge's score without its own noise
GRID = [(s, t) for s in range(len(STRENGTH)) for t in TOTAL]
SETS = (("six kinds", list(range(HONEST))), ("all eight kinds", list(range(8))), ("two named kinds", [0, 1]))
one = lambda s, n: np.tile(np.array(s), (n, 1))


def shared_policy(flocks, seed):
    """One policy of twelve dials for everybody: best average judge score of 1,000 random ones."""
    x, y, _, cx, cy = slips(np.random.default_rng(seed), flocks, 20, 0, 12); av = averages(x, y); g = np.random.default_rng(seed + 1); best = (9e9,)
    for _ in range(1000):
        s = g.integers(0, 5, HONEST); h = SHARE[g.integers(0, 5, HONEST)]
        v = says(policy(av, one(s, flocks), one(h, flocks)), cx, cy).mean()
        if v < best[0]: best = (v, s.tolist(), h.tolist())
    return best[1:]


if __name__ == "__main__":
    if sys.argv[1] == "practice":
        x, y, *_ = slips(np.random.default_rng(511), 900, 20, 0, 12); av = averages(x, y); before = {}
        print("no copies %.1f" % miss(solve(*av[:2])).mean())
        for k, name in enumerate(KINDS): print("  only %-18s" % name, " ".join("%.0f" % miss(two_dials(av, [k], s, 1)).mean() for s in range(5)), "| most copies, by strength", " ".join("%.0f" % miss(two_dials(av, [k], s, 16)).mean() for s in range(5)))
        for name, ks in SETS:
            g = {z: miss(two_dials(av, ks, *z)).mean() for z in GRID}; b = min(g, key=g.get); before[name] = b
            print("%-16s best strength %.2f, copies %d: %.1f" % (name, STRENGTH[b[0]], b[1], g[b]))
            for s in range(5): print("     strength %.2f:" % STRENGTH[s], " ".join("%.0f" % g[s, t] for t in TOTAL))
        g = {t: miss(two_dials(av, [0], 0, t)).mean() for t in (.5, 1, 2, 4, 8, 16)}; print("turn round only", {k: round(v, 1) for k, v in g.items()}); before["turn only"] = min(g, key=g.get)
        for n in (10, 40): before[f"policy from {n}"] = shared_policy(n, 512 + n); print("policy from", n, before[f"policy from {n}"])
        json.dump(before, open("settings-copies.json", "w"), indent=1)
    else:
        before = json.load(open("settings-copies.json")); n = 1000; res = {}
        x, y, _, cx, cy = slips(np.random.default_rng(605), n, 20, 0, 200); av = averages(x, y); r = {"no copies": miss(solve(*av[:2]))}
        for name, ks in SETS: r[f"before: two dials, {name}"] = miss(two_dials(av, ks, *before[name]))
        r["before: turn round only"] = miss(two_dials(av, [0], 0, before["turn only"]))
        for m in (10, 40): s, h = before[f"policy from {m}"]; r[f"before: one policy from {m} flocks"] = miss(policy(av, one(s, n), one(h, n)))
        for c in (12, 48, 200):
            for name, ks in SETS:
                t = [two_dials(av, ks, *z) for z in GRID]; j = np.array([says(z, cx[:, :c], cy[:, :c]) for z in t]); k = j.argmin(0)
                r[f"judge of {c}: two dials, {name}"] = miss(np.array(t)[k, np.arange(n)])
        curves = {}
        for name, K in (("six kinds", 6), ("all eight kinds", 8)):
            g = np.random.default_rng(606 + K); best = {c: np.full(n, np.inf) for c in (12, 48, 200)}; true = {c: np.zeros(n) for c in best}
            for i in range(1, TRIES[-1] + 1):
                s = g.integers(0, 5, (n, K)); h = SHARE[g.integers(0, 5, (n, K))]; t = policy(av, s, h); z = miss(t)
                if i == 1: r[f"a random policy, {name}"] = z
                for c in best:
                    j = says(t, cx[:, :c], cy[:, :c]); w = j < best[c]; best[c][w] = j[w]; true[c][w] = z[w]
                    if i in TRIES:
                        curves.setdefault(f"{name}, judge of {c}", []).append(dict(tries=i, says=float(grams(best[c].mean())), true=float(true[c].mean())))
                        r[f"judge of {c}: {2 * K} dials, {i} tries"] = true[c].copy(); r[f"  says, {c}, {2 * K} dials, {i} tries"] = grams(best[c])
        res["mean"] = {k: float(v.mean()) for k, v in r.items() if "says" not in k}; res["curves"] = curves; G = res["gaps"] = {}
        for a, b in (("judge of 12: 12 dials, 25 tries", "judge of 12: two dials, six kinds"), ("before: two dials, two named kinds", "before: one policy from 40 flocks"), ("before: two dials, two named kinds", "judge of 12: 12 dials, 25 tries"), ("before: two dials, six kinds", "before: one policy from 40 flocks"),
                     ("judge of 12: 12 dials, 1000 tries", "judge of 12: 12 dials, 25 tries"), ("judge of 200: 12 dials, 1000 tries", "judge of 200: 12 dials, 25 tries"), ("a random policy, six kinds", "judge of 12: two dials, six kinds"), ("a random policy, all eight kinds", "no copies")): G[f"{a} minus {b}"] = gap(r[a], r[b])
        for c in (12, 48, 200):   # promise minus true gain, from 25 to 1,000 tries, flock by flock on the mean squared scale is noisy: grams per flock
            p = r[f"  says, {c}, 12 dials, 25 tries"] - r[f"  says, {c}, 12 dials, 1000 tries"]; q = r[f"judge of {c}: 12 dials, 25 tries"] - r[f"judge of {c}: 12 dials, 1000 tries"]
            G[f"judge of {c}: promised minus arrived, 25 to 1000 tries"] = gap(p, q); G[f"judge of {c}: promised"] = float(p.mean()); G[f"judge of {c}: arrived"] = float(q.mean())
        for k, v in res["mean"].items(): print("%-46s %.1f" % (k, v))
        for k, v in curves.items(): print(k, " ".join("%d: %.0f/%.0f" % (z["tries"], z["says"], z["true"]) for z in v))
        for k, v in G.items(): print("   ", k, v)
        json.dump(res, open("results-copies.json", "w"), indent=1); json.dump({k: np.round(v, 2).tolist() for k, v in r.items()}, open("scores-copies.json", "w"))
    print("processor seconds %.0f" % time.process_time(), file=sys.stderr)
