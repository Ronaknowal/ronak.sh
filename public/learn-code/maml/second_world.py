"""A family with a third unknown: y = A sin(speed * x - b), speed even in [0.5, 2].
The two shared curves of the sine tasks no longer suffice; eight hold 99% of what varies.
Does MAML pay here?

Every learner gets the same search on 600 validation tasks and is scored once on 600 others.
Trained with:  python train_sine.py maml --speeds --outer 0.003 --seeds 100 101 102 103 104

  python second_world.py
"""
import json
import os
import sys

for name in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS", "MKL_NUM_THREADS"):
    os.environ.setdefault(name, "1")
import numpy as np
import torch

import sine_tasks as st
from results import ALPHAS, OUTER, interval

torch.set_num_threads(1)
G, POINTS, SEEDS = st.GRID, [5, 10], range(100, 105)
RUNS = sys.argv[1] if len(sys.argv) > 1 else "runs"


def draw(rng, n, K):
    A, b = st.sample_tasks(rng, (n,))
    speed = rng.uniform(0.5, 2.0, n)
    x = rng.uniform(*st.X_RANGE, (n, K, 1))
    return A, b, speed, x, A[:, None, None] * np.sin(speed[:, None, None] * x - b[:, None, None])


def task_list(seed, K):
    A, b, speed, x, y = draw(np.random.default_rng(seed), 600, st.MAX_K)
    xq = np.broadcast_to(G[None, :, None], (600, len(G), 1)).copy()
    yq = A[:, None, None] * np.sin(speed[:, None, None] * xq - b[:, None, None])
    return {"A": A, "b": b, "xs": x[:, :K], "ys": y[:, :K], "xq": xq, "yq": yq, "counted": np.ones(len(G), bool)}


def average(x):
    """Mean over all tasks: the average of cos(speed x) over the speeds, times -1.623."""
    x = np.where(np.abs(x) < 1e-9, 1e-9, x)
    return -(2 / np.pi) * 2.55 * (np.sin(2 * x) - np.sin(x / 2)) / (1.5 * x)


def curves_with_pull(tasks, curves, sizes, pull):
    """Least squares, with each weight pulled to 0; curves that past tasks used little are pulled harder."""
    drawn = []
    for xs, ys in zip(tasks["xs"][..., 0], tasks["ys"][..., 0]):
        F = np.stack([np.interp(xs, st.NODES, c) for c in curves], -1) * np.sqrt(sizes)
        if pull:
            w = F.T @ np.linalg.solve(F @ F.T + pull * np.eye(len(xs)), ys)
        else:
            w = np.linalg.lstsq(F, ys, rcond=None)[0]
        drawn.append(np.stack([np.interp(G, st.NODES, c) for c in curves], -1) * np.sqrt(sizes) @ w)
    return st.curve_errors(drawn, tasks)


def learn(n):
    """Twelve shared curves from n past tasks, and the mean square of their weights."""
    _, _, _, x, y = draw(np.random.default_rng(910_100), n, 20)
    curves = st.learn_curves(x, y, 12)
    near = np.rint((x[..., 0] - st.NODES[0]) / (st.NODES[1] - st.NODES[0])).astype(int)
    total, count = np.zeros((41, 41)), np.zeros((41, 41))
    for p in range(20):
        for q in range(20):
            if p != q:
                np.add.at(total, (near[:, p], near[:, q]), y[:, p, 0] * y[:, q, 0])
                np.add.at(count, (near[:, p], near[:, q]), 1)
    table = total / np.maximum(count, 1)
    return curves, np.array([c @ (table + table.T) / 2 @ c for c in curves])


if __name__ == "__main__":
    curves, sizes = learn(100_000)
    print("share of the variation in the first 2, 4, 6, 8 curves:", np.round(np.cumsum(sizes)[[1, 3, 5, 7]] / sizes.sum(), 3))
    out = {"sizes": sizes.tolist()}
    for K in POINTS:
        choose, test, picked = task_list(910_101, K), task_list(910_102, K), {}
        for learner in ("maml", "joint"):
            best = (np.inf,)
            for outer in OUTER:
                with np.load(os.path.join(RUNS, f"speeds_{learner}_{outer}_100-104.npz")) as f:
                    theta = [st.tensor(f[k]) for k in f.files]
                for a in ALPHAS:
                    e = st.score(st.evaluate(theta, choose, a, [10])[:, 0])[0].mean()
                    if e < best[0]:
                        best = (e, outer, a, theta)
            picked[learner] = (f"outer step {best[1]}, step size {best[2]}", best[0], st.evaluate(best[3], test, best[2], [10])[:, 0])
        tried = {(w, c): st.score(st.smooth_fit(choose, w, centre))[0] for w in np.arange(0.5, 5.01, 0.25)
                 for c, centre in (("average", average), ("zero", None))}
        w, c = min(tried, key=tried.get)
        picked["smooth"] = (f"width {w}, centre {c}", tried[w, c], st.smooth_fit(test, w, average if c == "average" else None)[None])
        tried = {(n, p): st.score(curves_with_pull(choose, curves[:n], sizes[:n], p))[0]
                 for n in range(1, 13) for p in (0, 1e-4, 1e-3, 1e-2, 0.1, 1)}
        n, p = min(tried, key=tried.get)
        picked["curves"] = (f"{n} curves, pull {p}", tried[n, p], curves_with_pull(test, curves[:n], sizes[:n], p)[None])
        maml = np.minimum(picked["maml"][2], st.RUNAWAY)
        print(f"\n{K} points, 10 steps   validation    test")
        for name, (how, before, e) in picked.items():
            mean, capped = st.score(e)
            row = {"how": how, "validation": float(before), "test": mean.tolist(), "capped": capped.tolist()}
            line = f"{name:<18}{before:11.3f}{mean.mean():9.3f}   {how}; capped {capped.sum()} of {e.size}"
            if name != "maml":
                d = maml - np.minimum(e, st.RUNAWAY)
                row["over_runs"], row["over_tasks"] = interval(d.mean(1)), interval(d.mean(0))
                line += "\n" + " " * 18 + "MAML minus this: runs [{:.3f}, {:.3f}], tasks [{:.3f}, {:.3f}]".format(*row["over_runs"], *row["over_tasks"])
            out[f"{name},{K}"] = row
            print(line)
    json.dump(out, open("second_world.json", "w"), indent=1)
