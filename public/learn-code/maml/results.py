"""Compare the learners on the 600 fixed tasks: first the settings, then the result.

  python results.py settings     chooses every setting on the validation tasks -> settings.json
  python results.py final        scores the final runs with those settings     -> results.json
  python results.py show         prints the tables from results.json

`final --split validation` is a rehearsal that leaves the test tasks alone.
"""
import argparse
import json
import math
import os

for name in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS", "MKL_NUM_THREADS"):
    os.environ.setdefault(name, "1")
import numpy as np
import torch

import sine_tasks as st

torch.set_num_threads(1)
CARD = "cuda" if torch.cuda.is_available() else "cpu"
OUTER = [0.001, 0.003, 0.01]
ALPHAS = [0.001, 0.002, 0.005, 0.01, 0.02, 0.03, 0.05, 0.1]
POINTS, STEPS, LONG = [5, 10], [0, 1, 5, 10, 100], 1000
TRAINED, SETTING_SEEDS, FINAL_SEEDS = ["maml", "first", "joint"], range(100, 105), range(10)
PAST, WIDTHS, CURVES = [100, 1_000, 10_000], [w / 2 for w in range(1, 11)], [1, 2, 3, 4, 5]
T975 = {5: 2.776, 10: 2.262}


def load(runs, learner, outer, seeds):
    if learner == "scratch":
        return st.init_params(seeds)
    groups = []  # train_sine.py was called for five seeds at a time
    for first in seeds[::5]:
        with np.load(os.path.join(runs, f"sine_{learner}_{outer}_{first}-{first + 4}.npz")) as f:
            groups.append([f[k] for k in f.files])
    return [st.tensor(np.concatenate(p)) for p in zip(*groups)]


def past_tasks(n, seed):
    """n past tasks with 20 points each: what the learned curves are learned from."""
    rng = np.random.default_rng([66, seed])
    A, b = st.sample_tasks(rng, (n,))
    return st.sample_points(rng, A, b, 20)


def evaluate(theta, tasks, alpha, steps_list):
    """What st.evaluate does, with all tasks at once and on the graphics card if there is one."""
    xs, ys, xq = (st.tensor(tasks[k])[None].expand(theta[0].shape[0], -1, -1, -1).to(CARD) for k in ("xs", "ys", "xq"))
    phi, done, rows = st.spread([p.detach().to(CARD) for p in theta], xs.shape[1]), 0, []
    for s in steps_list:
        phi, done = st.fine_tune(phi, xs, ys, alpha, s - done), s
        with torch.no_grad():
            rows.append(st.curve_errors(st.forward(phi, xq)[..., 0].cpu().numpy(), tasks))
    return np.stack(rows, 1)


def summary(errors):
    mean, capped = st.score(errors)
    return {"mean": mean.tolist(), "capped": capped.tolist()}


def settings(runs):
    out = {"trained": {}, "smooth": {}, "curves": {}}
    tasks = {K: st.fixed_tasks("validation", K) for K in POINTS}
    for learner in TRAINED + ["scratch"]:
        cells = {}
        for outer in OUTER if learner != "scratch" else [0]:
            theta = load(runs, learner, outer, SETTING_SEEDS)
            cells[outer] = {K: [st.score(evaluate(theta, tasks[K], a, STEPS))[0].mean(0).tolist()
                                for a in ALPHAS] for K in POINTS}
        # One outer step per learner: lowest error after 10 steps, added up over 5 and 10 points.
        at10 = {o: sum(min(row[STEPS.index(10)] for row in c[K]) for K in POINTS) for o, c in cells.items()}
        outer = min(at10, key=at10.get)
        chosen = {str(K): {str(s): ALPHAS[int(np.argmin([row[i] for row in cells[outer][K]]))]
                           for i, s in enumerate(STEPS) if s} for K in POINTS}
        theta = load(runs, learner, outer, SETTING_SEEDS)
        long = {}
        for K in POINTS:  # 1,000 steps: only the step sizes near the choice for 100
            near = ALPHAS.index(chosen[str(K)]["100"])
            tried = ALPHAS[max(0, near - 1):near + 2]
            long[K] = {a: float(st.score(evaluate(theta, tasks[K], a, [LONG]))[0].mean()) for a in tried}
            chosen[str(K)][str(LONG)] = min(long[K], key=long[K].get)
        out["trained"][learner] = {"outer": outer, "by_outer": at10, "alpha": chosen, "cells": cells, "long": long}
        print(learner, "outer step", {o: round(v, 3) for o, v in at10.items()}, "->", outer, "| step sizes", chosen, flush=True)
    for K in POINTS:
        e = [st.score(st.smooth_fit(tasks[K], w))[0].item() for w in WIDTHS]
        out["smooth"][K] = {"width": WIDTHS[int(np.argmin(e))], "errors": e}
        print("smooth curve", K, "points: width", out["smooth"][K]["width"], np.round(e, 3))
        for n in PAST:
            x, y = past_tasks(n, 100)
            e = [st.score(st.curves_fit(tasks[K], st.learn_curves(x, y, k)))[0].item() for k in CURVES]
            out["curves"][f"{K},{n}"] = {"curves": CURVES[int(np.argmin(e))], "errors": e}
            print("learned curves", K, "points,", n, "past tasks:", out["curves"][f"{K},{n}"]["curves"], np.round(e, 3))
    json.dump(out, open("settings.json", "w"), indent=1)


def interval(d):
    d = np.asarray(d, float)
    half = T975.get(len(d), 1.964) * d.std(ddof=1) / math.sqrt(len(d))
    return [d.mean() - half, d.mean() + half]


def movement(theta, alpha=0.01):
    """Ask for one unit more at one place x0, take one real step, look at the whole curve.
    Returns the share of the change that is itself a sum of sin x and cos x (all 101 places
    pooled), the change for a push at x = 2, and the curve before the step."""
    grid = st.tensor(st.GRID).view(1, 1, -1, 1).expand(theta[0].shape[0], -1, -1, -1)
    base = np.stack([np.sin(st.GRID), np.cos(st.GRID)], -1)
    with torch.no_grad():
        before = st.forward(theta, grid)[:, 0, :, 0]
    x = grid.transpose(1, 2).expand(-1, -1, -1, 1)          # 101 one-point tasks
    phi = st.fine_tune(st.spread(theta, len(st.GRID)), x, before[:, :, None, None] + 1, alpha, 1)
    with torch.no_grad():
        after = st.forward(phi, grid.expand(-1, len(st.GRID), -1, -1))[..., 0]
    change = (after - before[:, None]).double().numpy()     # runs, pushed place, place
    fitted = change @ base @ np.linalg.inv(base.T @ base) @ base.T
    share = 1 - ((change - fitted) ** 2).sum((1, 2)) / (change ** 2).sum((1, 2))
    return share, change[:, int(np.argmin(abs(st.GRID - 2)))], before.double().numpy()


def final(runs, split):
    chosen = json.load(open("settings.json"))
    out, per_task = {"split": split, "table": {}, "difference": {}, "movement": {}}, {}
    for K in POINTS:
        tasks = st.fixed_tasks(split, K)
        for learner in TRAINED + ["scratch"]:
            c = chosen["trained"][learner]
            theta = load(runs, learner, c["outer"], FINAL_SEEDS)
            for s in STEPS + [LONG]:
                a = c["alpha"][str(K)][str(max(s, 1))]
                e = evaluate(theta, tasks, a, [s])[:, 0]
                per_task[learner, K, s] = np.minimum(e, st.RUNAWAY)
                out["table"][f"{learner},{K},{s}"] = {"alpha": a, **summary(e), "median": np.median(e, -1).tolist()}
            if learner == "maml":
                for s in STEPS[1:]:
                    e = evaluate(theta, tasks, 0.01, [s])[:, 0]
                    out["table"][f"maml at its own 0.01,{K},{s}"] = {"alpha": 0.01, **summary(e)}
            if K == 5:
                e = evaluate(theta, tasks, 0.02, [10])[:, 0]
                out["table"][f"{learner} at 0.02,5,10"] = {"alpha": 0.02, **summary(e)}
        simple = {"smooth": st.smooth_fit(tasks, chosen["smooth"][str(K)]["width"]),
                  "average": st.curve_errors(np.tile(st.average_curve(st.GRID), (len(tasks["A"]), 1)), tasks),
                  "family": st.family_fit(tasks)}
        for name, e in simple.items():
            per_task[name, K] = np.minimum(e, st.RUNAWAY)[None]
            out["table"][f"{name},{K}"] = summary(e[None])
        for n in PAST:  # ten draws of past tasks: these are its runs
            k = chosen["curves"][f"{K},{n}"]["curves"]
            e = np.stack([st.curves_fit(tasks, st.learn_curves(*past_tasks(n, s), k)) for s in FINAL_SEEDS])
            per_task[f"curves{n}", K] = np.minimum(e, st.RUNAWAY)
            out["table"][f"curves{n},{K}"] = {"curves": k, **summary(e)}
        left = st.fixed_tasks(split, K, side="left")
        for learner in ("maml", "joint"):
            c = chosen["trained"][learner]
            e = evaluate(load(runs, learner, c["outer"], FINAL_SEEDS), left, c["alpha"][str(K)]["10"], [10])[:, 0]
            out["table"][f"{learner} left,{K},10"] = summary(e)
        out["table"][f"smooth left,{K}"] = summary(st.smooth_fit(left, chosen["smooth"][str(K)]["width"])[None])
        x, y = past_tasks(1_000, 0)
        out["table"][f"curves1000 left,{K}"] = summary(st.curves_fit(left, st.learn_curves(x, y, chosen["curves"][f"{K},1000"]["curves"]))[None])

        def compare(name, a, b):
            d = a - b
            out["difference"][f"{name},{K}"] = {"mean": float(d.mean()), "over_runs": interval(d.mean(1)), "over_tasks": interval(d.mean(0))}
        for s in (1, 10, 100, 1000):
            compare(f"maml-joint,{s}", per_task["maml", K, s], per_task["joint", K, s])
            compare(f"maml-first,{s}", per_task["maml", K, s], per_task["first", K, s])
        for rival in ("smooth", "curves100", "curves1000"):
            compare(f"maml-{rival},10", per_task["maml", K, 10], per_task[rival, K])
    for learner in TRAINED + ["scratch"]:
        theta = load(runs, learner, chosen["trained"][learner]["outer"], FINAL_SEEDS)
        share, push, before = movement(theta)
        gap = np.sqrt(((before - st.average_curve(st.GRID)) ** 2).mean(-1))
        middle = int(np.argsort(out["table"][f"{learner},5,10"]["mean"])[5])  # a run in the middle of the ten
        out["movement"][learner] = {"share": share.tolist(), "gap": gap.tolist(), "middle": middle,
                                    "push": push[middle].tolist(), "before": before[middle].tolist()}
    json.dump(out, open("results.json" if split == "test" else "rehearsal.json", "w"), indent=1)


def show(name):
    r = json.load(open(name))
    print(f"mean squared error on the {len(st.GRID)} grid places, mean over ten runs, {r['split']} tasks")
    for K in POINTS:
        print(f"\n{K} points          " + "".join(f"{s:>9}" for s in STEPS + [LONG]) + "   steps")
        for learner in TRAINED + ["scratch"]:
            cells = [r["table"][f"{learner},{K},{s}"] for s in STEPS + [LONG]]
            print(f"{learner:<18}" + "".join(f"{np.mean(c['mean']):9.3f}" for c in cells))
            print(f"{'  capped of 6000':<18}" + "".join(f"{sum(c['capped']):9d}" for c in cells))
        for name in ["average", "smooth"] + [f"curves{n}" for n in PAST] + ["family"]:
            print(f"{name:<18}{np.mean(r['table'][f'{name},{K}']['mean']):9.3f}")
        for name in ("maml left", "joint left"):
            c = r["table"][f"{name},{K},10"]
            print(f"{name:<18}{np.mean(c['mean']):9.3f}  capped {sum(c['capped'])}")
        for name in ("smooth left", "curves1000 left"):
            print(f"{name:<18}{r['table'][f'{name},{K}']['mean'][0]:9.3f}")
    print("\ndifference, 95% interval over runs, 95% interval over tasks")
    for name, d in r["difference"].items():
        print(f"{name:<24}{d['mean']:8.3f}  [{d['over_runs'][0]:.3f}, {d['over_runs'][1]:.3f}]  [{d['over_tasks'][0]:.3f}, {d['over_tasks'][1]:.3f}]")
    print("\none push at one place: share of the movement that is a curve of the family (lowest, mean, highest run)")
    for name, m in r["movement"].items():
        print(f"{name:<10}{min(m['share']):.2f} {np.mean(m['share']):.2f} {max(m['share']):.2f}   gap to the average curve {min(m['gap']):.2f} to {max(m['gap']):.2f}")


if __name__ == "__main__":
    a = argparse.ArgumentParser()
    a.add_argument("part", choices=["settings", "final", "show"])
    a.add_argument("--runs", default="runs")
    a.add_argument("--split", choices=["test", "validation"], default="test")
    o = a.parse_args()
    if o.part == "settings":
        settings(o.runs)
    elif o.part == "final":
        final(o.runs, o.split)
    else:
        show("results.json" if o.split == "test" else "rehearsal.json")
