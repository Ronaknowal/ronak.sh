"""Compare the starts on 600 fixed tasks: first the settings, then the result.

  python results.py settings   chooses every setting on the validation tasks -> settings.json
  python results.py final      scores the final runs with those settings     -> results.json
  python results.py drawing    makes only the example curve anew
  python results.py show       prints the tables from results.json

`final --split validation` is a rehearsal that leaves the test tasks alone.
"""
import argparse
import glob
import json
import math
import os
import re

os.environ.setdefault("OMP_NUM_THREADS", "1")
import numpy as np
import torch

import sine_tasks as st
import train_walk as tw

ALPHAS = [0.001, 0.002, 0.005, 0.01, 0.02, 0.03, 0.05]
POINTS, STEPS, FINAL_SEEDS = [5, 10], [0, 1, 10, 100], range(10)
PAST, WIDTHS, CURVES = [100, 1_000, 10_000], [w / 2 for w in range(1, 11)], [1, 2, 3, 4, 5]
T975 = 2.262                     # ten runs


def load(files):
    return [st.tensor(np.stack(p)) for p in zip(*([v for v in np.load(f).values()] for f in files))]


def evaluate(theta, tasks, alpha, steps_list):
    """st.evaluate with all tasks at once and on the graphics card if there is one."""
    xs, ys, xq = (st.tensor(tasks[k])[None].expand(theta[0].shape[0], -1, -1, -1).to(tw.CARD) for k in ("xs", "ys", "xq"))
    phi, done, rows = st.spread([p.detach().to(tw.CARD) for p in theta], xs.shape[1]), 0, []
    for s in steps_list:
        phi, done = st.fine_tune(phi, xs, ys, alpha, s - done), s
        with torch.no_grad():
            rows.append(st.curve_errors(st.forward(phi, xq)[..., 0].cpu().numpy(), tasks))
    return np.stack(rows, 1)


def past_tasks(n, seed):
    """n past tasks with 20 points each: what the learned curves are learned from."""
    rng = np.random.default_rng([66, seed])
    return st.sample_points(rng, *st.sample_tasks(rng, (n,)), 20)


def errors(runs, calls, arm, outer, alpha, steps):
    """Validation error of one setting, mean over its runs: [points][number of steps][step size]. Kept in a file."""
    kept = f"{runs}/errors_{arm}_{outer}_{alpha}_{calls}_{'-'.join(map(str, steps))}.json"
    if not os.path.exists(kept):
        theta = st.init_params(tw.SETTING_SEEDS) if arm == "untrained" else load([f"{runs}/{arm}_outer{outer}_alpha{alpha}_calls{calls}_seed{s}.npz" for s in tw.SETTING_SEEDS])
        rows = {K: np.array([st.score(evaluate(theta, st.fixed_tasks("validation", K), a, steps))[0].mean(0) for a in ALPHAS]).T for K in POINTS}
        json.dump({K: dict(zip(map(str, steps), v.tolist())) for K, v in rows.items()}, open(kept + ".part", "w"))
        os.replace(kept + ".part", kept)
    return json.load(open(kept))


def settings(runs, calls, arms):
    out = {"calls": calls, "step_sizes": ALPHAS, "arms": {}, "smooth": {}, "curves": {}}
    tasks = {K: st.fixed_tasks("validation", K) for K in POINTS}
    for arm in arms or list(tw.CALLS) + ["untrained"]:
        found = sorted({re.search(r"outer(\S+?)_alpha(\S+?)_", f).groups() for f in glob.glob(f"{runs}/{arm}_*_calls{calls}_seed100.npz")}, key=lambda c: (float(c[1]), float(c[0])))
        if arm != "untrained" and not found:
            print(f"{arm:<10} no runs yet")
            continue
        cells = {c: errors(runs, calls, arm, *c, STEPS[:3]) for c in found or [("0", "0")]}
        # One setting per arm: lowest error after 10 steps, added up over 5 and 10 points.
        total = {c: sum(min(e[str(K)]["10"]) for K in POINTS) for c, e in cells.items()}
        best = min(total, key=total.get)
        long = errors(runs, calls, arm, *best, STEPS[3:])
        cells = {",".join(c): e for c, e in cells.items()}
        chosen = {K: {s: ALPHAS[int(np.argmin(v))] for s, v in {**cells[",".join(best)][str(K)], **long[str(K)]}.items()} for K in POINTS}
        out["arms"][arm] = {"outer": float(best[0]), "alpha": float(best[1]), "test_alpha": chosen, "total": {",".join(c): v for c, v in total.items()}, "cells": cells, "long": long}
        print(f"{arm:<10}", {",".join(c): round(v, 3) for c, v in total.items()}, "->", best, "| 10 steps:",
              " ".join(f"{K} points {min(cells[','.join(best)][str(K)]['10']):.3f}" for K in POINTS), "| step sizes", chosen, flush=True)
    if arms:
        return                                # only fills the files, so that several arms can be scored at the same time
    for K in POINTS:
        e = [st.score(st.smooth_fit(tasks[K], w))[0].item() for w in WIDTHS]
        out["smooth"][K] = WIDTHS[int(np.argmin(e))]
        for n in PAST:
            x, y = past_tasks(n, 100)
            e = [st.score(st.curves_fit(tasks[K], st.learn_curves(x, y, k)))[0].item() for k in CURVES]
            out["curves"][f"{K},{n}"] = CURVES[int(np.argmin(e))]
    print("width of the smooth curve", out["smooth"], "| number of learned curves", out["curves"])
    json.dump(out, open("settings.json", "w"), indent=1)


def interval(d):
    half = (T975 if len(d) == 10 else 1.964) * np.std(d, ddof=1) / math.sqrt(len(d))
    return [float(np.mean(d) - half), float(np.mean(d) + half)]


def another_batch(theta, alpha=0.01, n=300):
    """One step on batch 1 of a fresh task: what does it do to the error on batch 2 of the same task?"""
    g = np.random.default_rng(4242)
    x, y = (st.tensor(v)[None].expand(theta[0].shape[0], -1, -1, -1) for v in st.sample_points(g, *st.sample_tasks(g, (n,)), 20))
    start, (x1, x2), (y1, y2) = st.spread(theta, n), x.split(10, 2), y.split(10, 2)
    flat = lambda gs: torch.cat([z.reshape(*z.shape[:2], -1) for z in gs], -1)
    g1, g2 = tw.slope(start, x1, y1), tw.slope(start, x2, y2)
    with torch.no_grad():
        before, after = st.task_loss(start, x2, y2), st.task_loss(tw.move(start, alpha, g1), x2, y2)
    u, v = flat(g1), flat(g2)
    row = {"before": before, "after": after, "cosine": (u * v).sum(-1) / (u.norm(dim=-1) * v.norm(dim=-1)), "length": u.norm(dim=-1)}
    return {k: v.mean(1).tolist() for k, v in row.items()}


def final_starts(runs, chosen):
    return {arm: st.init_params(FINAL_SEEDS) if arm == "untrained" else
            load([f"{runs}/{tw.name(arm, c['outer'], c['alpha'], s, chosen['calls'])}" for s in FINAL_SEEDS]) for arm, c in chosen["arms"].items()}


def drawing(starts, chosen, table, split):
    """One task for a picture: the one whose height stands in the middle of the 600, with the run in the middle of the ten."""
    tasks = st.fixed_tasks(split, 5)
    n = int(np.argsort(tasks["A"])[len(tasks["A"]) // 2])
    x, y, xq = (st.tensor(tasks[k][n:n + 1])[None] for k in ("xs", "ys", "xq"))
    out = {"task": n, "A": float(tasks["A"][n]), "b": float(tasks["b"][n]), "x": tasks["xs"][n, :, 0].tolist(), "y": tasks["ys"][n, :, 0].tolist()}
    for arm in ("joint", "reptile2"):
        middle = int(np.argsort(table[f"{arm},5,10"]["mean"])[5])
        alpha = chosen["arms"][arm]["test_alpha"]["5"]["10"]
        phi, curves = st.spread([p[middle:middle + 1] for p in starts[arm]], 1), {}
        for s in range(11):
            if s in (0, 1, 10):
                curves[s] = st.forward(phi, xq)[0, 0, :, 0].detach().tolist()
            phi = st.fine_tune(phi, x, y, alpha, 1)
        out[arm] = {"run": middle, "alpha": alpha, "curves": curves}
    return out


def final(runs, split):
    chosen = json.load(open("settings.json"))
    out, task = {"split": split, "table": {}, "difference": {}, "another_batch": {}}, {}
    starts = final_starts(runs, chosen)

    def keep(key, e):                         # e: (runs, tasks)
        mean, capped = st.score(e)
        task[key] = np.minimum(e, st.RUNAWAY)
        out["table"][key] = {"mean": mean.tolist(), "capped": capped.tolist(), "median": np.median(e, -1).tolist()}
    for K in POINTS:
        tasks = st.fixed_tasks(split, K)
        for arm, c in chosen["arms"].items():
            for s in STEPS:
                keep(f"{arm},{K},{s}", evaluate(starts[arm], tasks, c["test_alpha"][str(K)][str(s)], [s])[:, 0])
        keep(f"average,{K}", st.curve_errors(np.tile(st.average_curve(st.GRID), (len(tasks["A"]), 1)), tasks)[None])
        keep(f"smooth,{K}", st.smooth_fit(tasks, chosen["smooth"][str(K)])[None])
        for n in PAST:                        # ten draws of past tasks: these are its runs
            keep(f"curves{n},{K}", np.stack([st.curves_fit(tasks, st.learn_curves(*past_tasks(n, s), chosen["curves"][f"{K},{n}"])) for s in FINAL_SEEDS]))
        for one, two in (("reptile2", "joint"), ("reptile2", "other"), ("other", "joint"), ("reptile2", "first"), ("reptile5", "first"),
                         ("reptile5", "maml"), ("maml", "first"), ("reptile5", "reptile2"), ("reptile10", "reptile5")):
            for s in STEPS[1:]:
                d = task[f"{one},{K},{s}"] - task[f"{two},{K},{s}"]
                out["difference"][f"{one}-{two},{K},{s}"] = {"mean": float(d.mean()), "over_runs": interval(d.mean(1)), "over_tasks": interval(d.mean(0))}
        for arm in ("reptile2", "reptile5"):
            for rival in ("smooth", "curves1000"):
                d = task[f"{arm},{K},10"] - task[f"{rival},{K}"]
                out["difference"][f"{arm}-{rival},{K},10"] = {"mean": float(d.mean()), "over_runs": interval(d.mean(1)), "over_tasks": interval(d.mean(0))}
    for arm in starts:
        out["another_batch"][arm] = another_batch(starts[arm])
    out["example"] = drawing(starts, chosen, out["table"], split)
    json.dump(out, open("results.json" if split == "test" else "rehearsal.json", "w"), indent=1)


def show(file):
    r, c = json.load(open(file)), json.load(open("settings.json"))
    print(f"mean squared error on {len(st.GRID)} places, mean over ten runs, {r['split']} tasks; {c['calls']:,} gradient calls for each run")
    for K in POINTS:
        print(f"\n{K} points   " + "".join(f"{s:>8}" for s in STEPS) + "  steps | errors counted as 25, of 6,000 | past tasks")
        for arm in c["arms"]:
            cells = [r["table"][f"{arm},{K},{s}"] for s in STEPS]
            seen = c["calls"] // (tw.TASKS * tw.CALLS[arm]) * tw.TASKS if arm in tw.CALLS else 0
            print(f"{arm:<11}" + "".join(f"{np.mean(v['mean']):8.3f}" for v in cells) + "        | " + " ".join(str(sum(v["capped"])) for v in cells) + f" | {seen:,}")
        for name in ["average", "smooth"] + [f"curves{n}" for n in PAST]:
            print(f"{name:<11}{np.mean(r['table'][f'{name},{K}']['mean']):8.3f}")
    print("\ndifference: mean, 95% interval over runs, 95% interval over tasks")
    for name, d in r["difference"].items():
        print(f"{name:<24}{d['mean']:8.3f}  [{d['over_runs'][0]:.3f}, {d['over_runs'][1]:.3f}]  [{d['over_tasks'][0]:.3f}, {d['over_tasks'][1]:.3f}]")
    print("\none step of 0.01 on ten points of a fresh task: error on ten other points of it before and after, cosine and length of the slopes")
    for arm, v in r["another_batch"].items():
        print(f"{arm:<11}" + "  ".join(f"{k} {np.mean(z):.2f} ({min(z):.2f} to {max(z):.2f})" for k, z in v.items()))


if __name__ == "__main__":
    a = argparse.ArgumentParser()
    a.add_argument("part", choices=["settings", "final", "drawing", "show"])
    a.add_argument("--runs", default="runs")
    a.add_argument("--calls", type=int, default=600_000)
    a.add_argument("--arms", nargs="*")
    a.add_argument("--split", choices=["test", "validation"], default="test")
    o = a.parse_args()
    if o.part == "settings":
        settings(o.runs, o.calls, o.arms)
    elif o.part == "final":
        final(o.runs, o.split)
    elif o.part == "drawing":                 # only the picture; the scores stay as they are
        r, c = json.load(open("results.json")), json.load(open("settings.json"))
        r["example"] = drawing(final_starts(o.runs, c), c, r["table"], "test")
        json.dump(r, open("results.json", "w"), indent=1)
    else:
        show("results.json" if o.split == "test" else "rehearsal.json")
