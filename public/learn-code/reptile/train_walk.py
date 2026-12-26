"""Train a start for the sine tasks in seven ways, all paid with the same number of gradient calls.

  python train_walk.py reptile2 --outer 0.003 --alpha 0.01 --seeds 0 1 2 3 4 5 6 7 8 9
  python train_walk.py joint other reptile2 first --grid    every setting for the settings seeds, side by side
  python train_walk.py joint other reptile2 first --settings settings.json    the final runs, each arm with its chosen setting
  python train_walk.py reptile2 --quick         a short trial

One gradient call = one pass forward and back through 10 points of one task.
Every arm meets the same tasks in the same order. A task has 20 points: batch 1 and batch 2.

  joint     slope on batch 1 and slope on batch 2, both at the start
  other     the slope on batch 2 is taken after a step on ANOTHER task's batch 1
  reptile2  the slope on batch 2 is taken after a step on the same task's batch 1
  first     as reptile2, but only the second slope is used (first-order MAML)
  maml      as first, with the slope passed back through the step
  reptile5  a walk of five steps; from the third step on, batches are dealt again from the 20 points
  reptile10 a walk of ten steps
"""
import argparse
import json
import os
import time

os.environ.setdefault("OMP_NUM_THREADS", "1")
import numpy as np
import torch

import sine_tasks as st

torch.set_num_threads(1)
CARD = "cuda" if torch.cuda.is_available() else "cpu"
TASKS = 25                       # tasks in one outer step
CALLS = {"joint": 2, "other": 2, "reptile2": 2, "first": 2, "maml": 3, "reptile5": 5, "reptile10": 10}
WALK = {"reptile5": 5, "reptile10": 10}
# The arms with two slopes differ in three numbers: before the second slope, how much of the task's own step and of
# another task's step is taken; and the weight of the first slope in the result.
PAIR = {"joint": (0, 0, 0.5), "other": (0, 1, 0.5), "reptile2": (1, 0, 0.5), "first": (1, 0, 0)}
OUTER, ALPHAS, SETTING_SEEDS = (0.001, 0.003, 0.01), (0.01, 0.02), (100, 101, 102)


def slope(phi, x, y):
    phi = [p.detach().requires_grad_() for p in phi]
    return torch.autograd.grad(st.task_loss(phi, x, y).sum(), phi)


def move(phi, alpha, g):
    return [p - alpha * d for p, d in zip(phi, g)]


def outer_slope(arm, theta, xs, ys, alpha):
    """What each task asks of the start: a list of tensors (runs, tasks, ...).
    xs, ys: one batch for each step. arm: a name, or the three numbers of PAIR with one entry per run.
    A walk hands over (start - end) / (alpha * steps); with two steps that is the mean of its two slopes."""
    start = [p.detach() for p in st.spread(theta, xs[0].shape[1])]
    if isinstance(arm, str) and arm in WALK:
        phi = start
        for x, y in zip(xs, ys):
            phi = move(phi, alpha, slope(phi, x, y))
        return [(s - p) / (alpha * len(xs)) for s, p in zip(start, phi)]
    if isinstance(arm, str) and arm == "maml":
        start = [s.requires_grad_() for s in start]
        phi = st.step(start, [alpha] * 6, xs[0], ys[0], st.task_loss, create_graph=True)
        return torch.autograd.grad(st.task_loss(phi, xs[1], ys[1]).sum(), start)
    own, other, weight = PAIR[arm] if isinstance(arm, str) else arm
    g1 = slope(start, xs[0], ys[0])
    g2 = slope(move(start, alpha, [own * g + other * g.roll(1, 1) for g in g1]), xs[1], ys[1])
    return [weight * a + (1 - weight) * b for a, b in zip(g1, g2)]


class Adam:
    """Adam with one step size for each run, so that many settings can share one tensor."""
    def __init__(self, params, lr):
        self.lr, self.t = lr, 0
        self.m, self.v = ([torch.zeros_like(p) for p in params] for _ in range(2))

    def step(self, params, grads):
        self.t += 1
        out = []
        for i, (p, g) in enumerate(zip(params, grads)):
            self.m[i] = 0.9 * self.m[i] + 0.1 * g
            self.v[i] = 0.999 * self.v[i] + 0.001 * g * g
            m, v = self.m[i] / (1 - 0.9 ** self.t), self.v[i] / (1 - 0.999 ** self.t)
            out.append(p - self.lr * m / (v.sqrt() + 1e-8))
        return out


class Deal:
    """Tasks of one training run. The first two batches do not depend on the arm."""
    def __init__(self, seed):
        self.tasks, self.again = np.random.default_rng([55, seed]), np.random.default_rng([56, seed])

    def __call__(self, steps):
        A, b = st.sample_tasks(self.tasks, (TASKS,))
        x, y = st.sample_points(self.tasks, A, b, 20)
        rows = [np.arange(20)[None].repeat(TASKS, 0)]
        while 2 * len(rows) < steps:
            rows.append(self.again.permuted(rows[0], axis=1))
        rows = np.concatenate(rows, 1)[:, :10 * steps, None]
        return (np.take_along_axis(v, rows, 1).reshape(TASKS, steps, 10, 1).swapaxes(0, 1) for v in (x, y))


def train(arm, cells, calls, device=CARD):
    """cells: list of (outer, alpha, seed), trained side by side. Returns the weights, one run per cell.
    arm: one name for all cells, or for arms of PAIR one name for each cell."""
    outer, alpha, seeds = zip(*cells)
    column = lambda v: torch.tensor(v, dtype=torch.float32, device=device).view(-1, 1, 1, 1)
    outer, alpha, names = column(outer), column(alpha), sorted(set(seeds))
    place = torch.tensor([names.index(s) for s in seeds], device=device)
    theta = [p.detach().to(device) for p in st.init_params(seeds)]
    adam, deals = Adam(theta, outer), [Deal(s) for s in names]
    if not isinstance(arm, str):
        arm = [column(v) for v in zip(*(PAIR[a] for a in arm))]
    steps, price = (WALK.get(arm, 2), CALLS[arm]) if isinstance(arm, str) else (2, 2)
    for _ in range(calls // (TASKS * price)):
        x, y = (st.tensor(np.stack(v, 1)).to(device)[:, place] for v in zip(*(d(steps) for d in deals)))
        g = outer_slope(arm, theta, list(x), list(y), alpha)
        theta = adam.step(theta, [v.mean(1, keepdim=True) for v in g])
    return [p.cpu() for p in theta]


def name(arm, outer, alpha, seed, calls):
    return f"{arm}_outer{outer}_alpha{alpha}_calls{calls}_seed{seed}.npz"


if __name__ == "__main__":
    a = argparse.ArgumentParser()
    a.add_argument("arms", nargs="+", choices=CALLS)
    a.add_argument("--outer", type=float, nargs="+", default=[0.003])
    a.add_argument("--alpha", type=float, nargs="+", default=[0.01])
    a.add_argument("--seeds", type=int, nargs="+", default=list(range(10)))
    a.add_argument("--calls", type=int, default=600_000)
    a.add_argument("--runs", default="runs")
    a.add_argument("--grid", action="store_true")
    a.add_argument("--settings", help="file with the chosen outer step and alpha of every arm")
    a.add_argument("--quick", action="store_true")
    o = a.parse_args()
    if o.grid:
        o.outer, o.alpha, o.seeds = OUTER, ALPHAS, SETTING_SEEDS
    if o.quick:
        o.calls = 30_000
    groups = [[a for a in o.arms if a in PAIR]] + [[a] for a in o.arms if a not in PAIR]
    os.makedirs(o.runs, exist_ok=True)
    chosen = json.load(open(o.settings))["arms"] if o.settings else {}

    def pairs(arm):
        if chosen:
            return [(chosen[arm]["outer"], chosen[arm]["alpha"])]
        # Joint training takes no inner step, so one alpha is enough for it.
        return [(e, q) for e in o.outer for q in (o.alpha if arm != "joint" else o.alpha[:1])]
    for group in filter(None, groups):
        cells = [(a, e, q, s) for a in group for e, q in pairs(a) for s in o.seeds]
        t = time.time()
        theta = train(group[0] if len(group) == 1 else [c[0] for c in cells], [c[1:] for c in cells], o.calls)
        for i, (a, e, q, s) in enumerate(cells):
            np.savez(os.path.join(o.runs, name(a, e, q, s, o.calls)), *[p[i].numpy() for p in theta])
        updates = o.calls // (TASKS * CALLS[group[0]])
        print(f"{' '.join(group)}: {len(cells)} runs, {updates:,} outer steps, {o.calls:,} gradient calls each, "
              f"{TASKS * updates:,} tasks, {time.time() - t:.0f} s on {CARD}", flush=True)
