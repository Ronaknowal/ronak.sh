"""Shaded puzzles: the pieces of a picture have no centre, they form a band. Which untrained rule can sort them?

python puzzles.py tune      settings, on tuning cards
python puzzles.py final     five fresh sets of cards (the ones that ears.py uses too)
"""
import os
import sys
import time
import json
os.environ.setdefault("OMP_NUM_THREADS", "1")
os.environ.setdefault("OPENBLAS_NUM_THREADS", "1")
import numpy as np
import rules as r
from cards import same_of_each, uneven, one_kind

SIZES = (1, 5, 10, 20)
GRID = {
    "renewed": [dict(tau=t, weight=w) for t in (.1, .3, 1, 3, 10) for w in (.03, .1, .3, 1)],
    "renewed, told equal": [dict(tau=t, weight=w, equal=True) for t in (.3, 1, 3, 10, 30) for w in (.03, .1, .3, 1)],
    "spreading": [dict(tau=t, alpha=a, near=k) for t in (.03, .1, .3, 1, 3) for a, k in ((.5, 5), (.65, 5), (.8, 5), (.95, 3), (.95, 5), (.95, 8), (.99, 5))],
}
RULE = {"renewed": r.renewed, "renewed, told equal": r.renewed, "spreading": r.spreading}


def bands(rng, counts, K=1, noise=.3):
    """counts [cards, 3]: unnamed pieces of every picture. A picture is a wavy band in the plane of two colours.
    Place, direction, spacing and wave are new on every card. But the three bands of a card run side by side."""
    T, N = counts.shape
    most, M = counts.max(), counts.sum(1)[0]
    n = K + most
    t = rng.uniform(-5, 5, (T, N, n))
    f, p = rng.uniform(.4, .8, (T, 1, 1)), rng.uniform(0, 2 * np.pi, (T, 1, 1))
    apart, high = rng.uniform(2.5, 4, (T, 1, 1)), rng.uniform(.5, 2, (T, 1, 1))
    across = high * np.sin(f * t + p) + apart * (np.arange(N) - (N - 1) / 2)[None, :, None]
    P = np.stack([t, across], -1) + rng.normal(0, noise, (T, N, n, 2))
    a = rng.uniform(0, 2 * np.pi, T)
    P = P @ np.stack([np.cos(a), -np.sin(a), np.sin(a), np.cos(a)], -1).reshape(T, 1, 2, 2)
    P = P + rng.normal(0, 3, (T, 1, 1, 2))
    order = np.argsort(rng.random((T, N)), 1)
    P = P[np.arange(T)[:, None], order]
    keep = np.arange(most) < counts[..., None]
    truth = np.broadcast_to(np.arange(N)[None, :, None], keep.shape)[keep].reshape(T, M)
    return P[:, :, :K], P[:, :, K:][keep].reshape(T, M, 2), truth


def piece_by_piece(X, Q):
    """No setting. The loose piece that lies nearest to any named piece takes its name and is named from then on."""
    T, M, _ = Q.shape
    N = X.shape[1]
    out = np.zeros((T, M, N))
    to_named, to_loose, card = r.gaps(Q, X[:, :, 0]), r.gaps(Q, Q), np.arange(T)
    free = np.ones((T, M), bool)
    for _ in range(M):
        g = np.where(free, to_named.min(-1), np.inf)
        i = g.argmin(1)
        name = to_named[card, i].argmin(1)
        out[card, i, name] = 1
        free[card, i] = False
        to_named[card, :, name] = np.minimum(to_named[card, :, name], to_loose[card, i])
    return out


def side_by_side(X, Q, directions=36):
    """Told one thing: the pictures run side by side. Look along every direction; keep the one from which
    the pieces fall into the narrowest groups around the named ones."""
    T, M, _ = Q.shape
    N = X.shape[1]
    best, out = np.full(T, np.inf), np.zeros((T, M, N))
    for angle in np.arange(directions) * np.pi / directions:
        u = np.array([np.cos(angle), np.sin(angle)])
        x, q = X[:, :, 0] @ u, Q @ u
        middle = x
        for _ in range(10):
            mine = ((q[..., None] - middle[:, None]) ** 2).argmin(-1)[..., None] == np.arange(N)
            middle = (x + (mine * q[..., None]).sum(1)) / (1 + mine.sum(1))
        g = (q[..., None] - middle[:, None]) ** 2
        width = (g.min(-1).sum(1) + ((x - middle) ** 2).sum(1)) / (q.var(1) + 1e-9)
        better = width < best
        best[better], out[better] = width[better], -g[better]
    return out


def exams(T, seed):
    g = np.random.default_rng(seed)
    e = {f"{n} of each": same_of_each(T, 3, n) for n in SIZES}
    e["uneven"] = uneven(g, T, 3, 30, .5, 20)
    e["one kind"] = one_kind(g, T, 3, 20)
    return e


def tune(seeds=(1, 2), T=200):
    a = {k: [] for k in GRID}
    for seed in seeds:
        for j, n in enumerate(SIZES):
            X, Q, y = bands(np.random.default_rng([seed, 7, j]), same_of_each(T, 3, n))
            for rule, settings in GRID.items():
                a[rule].append([float(r.right(RULE[rule](X, Q, **s), y).mean()) for s in settings])
    chosen = {k: GRID[k][int(np.mean(v, 0).argmax())] for k, v in a.items()}
    json.dump({"seeds": seeds, "cards": T, "sizes": SIZES, "grid": GRID, "scores": a, "chosen": chosen}, open("runs/puzzle-tuning.json", "w", newline="\n"), indent=0)
    print(chosen, {k: round(float(np.mean(v, 0).max()), 4) for k, v in a.items()})


def final(seeds=(11, 12, 13, 14, 15), T=200):
    chosen = json.load(open("runs/puzzle-tuning.json"))["chosen"]
    out = {}
    for seed in seeds:
        for j, (exam, counts) in enumerate(exams(T, seed).items()):
            X, Q, y = bands(np.random.default_rng([seed, 7, j]), counts)
            s = {"average": r.average(X, Q), "piece by piece": piece_by_piece(X, Q), "side by side": side_by_side(X, Q)}
            s.update({k: RULE[k](X, Q, **c) for k, c in chosen.items()})
            for k, v in s.items():
                out.setdefault(exam, {}).setdefault(k, []).append(float(r.right(v, y).mean()))
    json.dump({"seeds": seeds, "cards": T, "right": out}, open("runs/puzzle-final.json", "w", newline="\n"), indent=0)


if __name__ == "__main__":
    start = time.process_time()
    {"tune": tune, "final": final}[sys.argv[1]]()
    print(sys.argv[1], "processor seconds", round(time.process_time() - start, 1), flush=True)
