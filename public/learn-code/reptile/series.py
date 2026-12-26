"""What the later steps of a walk add: two rides by hand, the exact sum, and how far the short formula reaches.

  python series.py            two rides, three lines, the exact sum: seconds
  python series.py networks   the short formula on small trained networks: minutes
"""
import itertools
import sys

import numpy as np
import torch

import sine_tasks as st
import train_walk as tw


def two_rides(angle, alpha, start=(0.0, 0.0), good=(4.0, -2.0)):
    """Ride i feels only the direction v_i of the two dials. Ride 1 feels dial 1. At 45 degrees ride 2 feels dial 1 + dial 2.
    Both rides are happy at `good`. Returns slopes and walks at `start`; walks are divided by -alpha."""
    t = np.radians(angle)
    v = np.array([[1.0, 0.0], [np.sqrt(2) * np.cos(t), np.sqrt(2) * np.sin(t)]])
    w, wish = np.array(start), v @ np.array(good)
    slope = lambda i, w: (v[i] @ w - wish[i]) * v[i]
    loss = lambda i, w: 0.5 * (v[i] @ w - wish[i]) ** 2
    g1, g2 = slope(0, w), slope(1, w)
    walks = [-(g1 + slope(1, w - alpha * g1)), -(g2 + slope(0, w - alpha * g2))]
    r = v @ w - wish
    slope_of_product = (v[0] @ v[1]) * (r[0] * v[1] + r[1] * v[0])      # g1 . g2 = r1 r2 (v1 . v2)
    return {"g1": g1, "g2": g2, "product": g1 @ g2, "predicted": -alpha * g1 @ g2, "true_change": loss(1, w - alpha * g1) - loss(1, w),
            "before": loss(1, w), "walks": walks, "mean_walk": np.mean(walks, 0), "formula": -(g1 + g2) + alpha / 2 * slope_of_product}


def three_lines(alpha=0.2):
    """Three tasks with two weights, each with a whole line of perfect settings: w1 = 4, w1 + w2 = 2, w2 = 0."""
    v, wish = np.array([[1.0, 0], [1, 1], [0, 1]]), np.array([4.0, 2, 0])
    rest = {}
    for steps in (1, 2, 5, 200):
        w = np.zeros(2)
        for _ in range(20000):
            phi = np.repeat(w[None], 3, 0)
            for _ in range(steps):
                phi = phi - alpha * ((phi * v).sum(1) - wish)[:, None] * v
            w = w + 0.3 * (phi.mean(0) - w)
        rest[steps] = w
    return rest


def flat(g):
    return torch.cat([z.reshape(z.shape[0], z.shape[1], -1) for z in g], -1)


def draw_tanh(params, x):
    W1, b1, W2, b2, W3, b3 = params
    return torch.tanh(torch.tanh(x @ W1 + b1) @ W2 + b2) @ W3 + b3


def reach(theta, steps, alphas=(0.01, 0.005, 0.0025, 0.00125), n=200):
    """The mean walk over all orders of the batches against (a) the joint slope and (b) joint slope and agreement term.
    Errors as a share of the length of the walk, for every run."""
    theta = [p.detach().double() for p in theta]
    g = np.random.default_rng(5)
    A, b = st.sample_tasks(g, (n,))
    x, y = st.sample_points(g, A, b, 10 * steps)
    x, y = (st.tensor(v, torch.float64)[None].expand(theta[0].shape[0], -1, -1, -1).split(10, 2) for v in (x, y))
    start = [t.detach().requires_grad_() for t in st.spread(theta, n)]
    slopes = [torch.autograd.grad(st.task_loss(start, x[j], y[j]).sum(), start, create_graph=True) for j in range(steps)]
    pairs = sum((u * v).sum() for i in range(steps) for j in range(i) for u, v in zip(slopes[i], slopes[j]))
    term, lead = flat(torch.autograd.grad(pairs, start)) / 2, sum(flat(s).detach() for s in slopes)
    rows = {}
    for alpha in alphas:
        walks = []
        for order in itertools.permutations(range(steps)):
            phi = start
            for j in order:
                phi = tw.move(phi, alpha, tw.slope(phi, x[j], y[j]))
            walks.append((flat(start).detach() - flat(phi).detach()) / alpha)
        walk = (sum(walks) / len(walks)).mean(1)
        off = lambda guess: ((walk - guess.mean(1)).norm(dim=-1) / walk.norm(dim=-1)).tolist()
        rows[alpha] = off(lead), off(lead - alpha * term)
    return rows


def lost_runs(theta):
    """Runs whose drawing before any step is worse than the zero line (mean over 600 validation tasks)."""
    tasks = st.fixed_tasks("validation", 5)
    nothing = st.curve_errors(np.zeros((600, 101)), tasks).mean()
    return int((st.score(st.evaluate(theta, tasks, 0.001, [0])[:, 0])[0] > nothing).sum())


def runs_lost(arm, alpha, seeds, calls=75_000):
    return lost_runs(tw.train(arm, [(0.003, alpha, s) for s in seeds], calls))


def train_on_formula(alpha, seeds, updates=1500):
    """Lower L1 + L2 - alpha/2 * g1 . g2 directly, with the tasks, batches and outer rule of the real walk of two steps."""
    theta, deals = st.init_params(seeds), [tw.Deal(s) for s in seeds]
    theta = [p.detach() for p in theta]
    adam = tw.Adam(theta, 0.003)
    for _ in range(updates):
        x, y = (st.tensor(np.stack(v, 1)) for v in zip(*(d(2) for d in deals)))
        theta = [p.requires_grad_() for p in theta]
        start = st.spread(theta, tw.TASKS)
        L = [st.task_loss(start, x[j], y[j]) for j in range(2)]
        g = [torch.autograd.grad(v.sum(), start, create_graph=True) for v in L]
        product = sum((u * v).sum((-1, -2)) for u, v in zip(*g))
        slope = torch.autograd.grad(((L[0] + L[1] - alpha / 2 * product) / 2).mean(1).sum(), theta)
        theta = [p.detach() for p in adam.step([p.detach() for p in theta], slope)]
    return lost_runs([p.detach() for p in theta])


if __name__ == "__main__":
    r = two_rides(45, 0.1)
    show = lambda v: "(" + ", ".join(f"{z + 0:.2f}" for z in v) + ")"
    print("two rides, step size 0.1")
    print("  slopes", show(r["g1"]), show(r["g2"]), " product", round(r["product"], 2))
    print(f"  ride 2 after a step on ride 1: {r['before']:.2f} -> {r['before'] + r['true_change']:.2f}, change {r['true_change']:.2f}, predicted {r['predicted']:.2f}")
    print("  walks", show(r["walks"][0]), show(r["walks"][1]), " mean", show(r["mean_walk"]), " formula", show(r["formula"]))
    print("three lines: rests at", ", ".join(f"{k} steps {show(v)}" for k, v in three_lines().items()))
    if "networks" in sys.argv:
        print("training on the formula instead of the walk, 1,500 outer steps: runs that end worse than drawing nothing")
        for alpha in (0.01, 0.002):
            lost = train_on_formula(alpha, range(100, 110))
            print(f"  step size {alpha}: {lost} of 10; with the real walk {runs_lost('reptile2', alpha, range(100, 110))} of 10")
        st.forward = draw_tanh                  # a network without kinks: the formula needs slopes that change smoothly
        seeds = range(100, 110)
        for arm, steps in (("joint", 2), ("joint", 3), ("reptile2", 2)):
            theta = tw.train(arm, [(0.003, 0.01, s) for s in seeds], 100_000)
            print(f"tanh networks trained with {arm}, a walk of {steps} steps: error of the prediction, median of ten runs (lowest to highest)")
            for alpha, (a, b) in reach(theta, steps).items():
                cell = lambda v: f"{np.median(v):.3f} ({min(v):.3f} to {max(v):.3f})"
                print(f"  step size {alpha:<8} joint slope only {cell(a)}   with the agreement term {cell(b)}   closer in {sum(q < p for p, q in zip(a, b))} of 10")
