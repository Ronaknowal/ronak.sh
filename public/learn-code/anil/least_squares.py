"""Rivals without a network. Learned curves: average products of counts from past pools give the best few shapes; a new pool gets their mixture by least squares.
They see what the networks see: 100,000 past pools (4,000 updates of 25), 15 counts each. Number of curves and pull: chosen on the validation pools.
  python least_squares.py        writes rivals.json (ten draws of past pools; about a minute on one thread)"""
import json, os, time
import numpy as np
from pools import GRID, day, exam, pools
H = .25; EDGE = np.linspace(0, 10, 41); PULLS = (1e-5, 1e-4, 1e-3, .01, .03, .1, .3, 1.); HERE = os.path.dirname(os.path.abspath(__file__))


def read(B, x):
    """values at x of curves given at every quarter of an hour, straight lines between"""
    i = np.clip((x / H).astype(int), 0, 39); w = (x / H - i)[..., None]; return B[i] * (1 - w) + B[i + 1] * w


def learn(rng, region, past):
    n, total, cn, ct = np.zeros(1681), np.zeros(1681), np.zeros(41), np.zeros(41); pair = ~np.eye(15, dtype=bool)
    for lo in range(0, past, 5000):
        m = min(5000, past - lo); x = rng.uniform(0, 10, (m, 15)); y = day(region, pools(rng, region, (m,)), x); i = np.rint(x / H).astype(int)
        where = (i[:, :, None] * 41 + i[:, None, :])[:, pair].ravel(); n += np.bincount(where, minlength=1681); total += np.bincount(where, (y[:, :, None] * y[:, None, :])[:, pair].ravel(), minlength=1681)
        cn += np.bincount(i.ravel(), minlength=41); ct += np.bincount(i.ravel(), y.ravel(), minlength=41)
    C = (total / np.maximum(n, 1)).reshape(41, 41); v, V = np.linalg.eigh((C + C.T) / 2)
    return V[:, ::-1] * np.sqrt(np.maximum(v[::-1], 1e-9)), ct / np.maximum(cn, 1)


def fit(B, x, y, pull):
    A = read(B, x); At = A.swapaxes(1, 2); return np.linalg.solve(At @ A + pull * np.eye(B.shape[1]), At @ y[..., None])[..., 0] @ read(B, GRID).T


def knows_rule(region, x, y):
    """tries 81 by 81 pools and mixes those that fit the counts (spread .05)"""
    u = np.linspace(0, 1, 81); a, b = (z.ravel() for z in np.meshgrid(u, u)); P = (.5 + 5.5 * a, .5 + 5.5 * b) if region == "same" else (2 + 2 * a, 6 * b - 3); D = day(region, P, GRID); out = []
    for xs, ys in zip(x, y):
        m = ((day(region, P, xs[None]) - ys) ** 2).sum(1); w = np.exp(-(m - m.min()) / 2 / .05 ** 2); out.append(w / w.sum() @ D)
    return np.array(out)


if __name__ == "__main__":
    t0 = time.process_time(); res = {}
    for region in ("same", "own"):
        _, xv, yv, Yv = exam(region, "validation"); _, xt, yt, Yt = exam(region, "test"); r = res[region] = {}; e = lambda D, Y: np.minimum(((D - Y) ** 2).mean(1), 25)
        for past in (500, 100000):
            runs, pool, chosen, mean = [], [], [], []
            for seed in range(10):
                B, m = learn(np.random.default_rng([61, past, seed]), region, past)
                k, pull = min(((k, q) for k in range(1, 16) for q in PULLS), key=lambda c: e(fit(B[:, :c[0]], xv, yv, c[1]), Yv).mean())
                t = e(fit(B[:, :k], xt, yt, pull), Yt); runs.append(t.mean()); pool.append(t); chosen.append([k, pull]); mean.append(e(np.tile(read(m[:, None], GRID)[:, 0], (len(xt), 1)), Yt).mean())
            r[f"curves {past}"] = dict(runs=runs, pools=np.mean(pool, 0).round(4).tolist(), chosen=chosen); r[f"average {past}"] = mean
        t = e(knows_rule(region, xt, yt), Yt); r["knows the rule"] = dict(mean=t.mean(), median=float(np.median(t)))
        print(region, {k: (np.mean(v["runs"]).round(3) if "runs" in v else np.mean(v).round(3) if isinstance(v, list) else round(v["mean"], 3)) for k, v in r.items()}, "curves, pull:", r["curves 100000"]["chosen"][:3], flush=True)
    res["processor seconds"] = round(time.process_time() - t0, 1); json.dump(res, open(os.path.join(HERE, "rivals.json"), "w"), default=float); print(res["processor seconds"], "processor seconds")
