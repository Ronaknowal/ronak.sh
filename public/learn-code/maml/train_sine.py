"""Train one learner on the sine tasks: MAML, its first-order version, or joint training.

  python train_sine.py maml --outer 0.003 --seeds 0 1 2          (one group of runs)
  python train_sine.py joint --quick                              (a short trial)

All runs of one call share a tensor and never mix. For the same seed every learner
meets the same tasks and the same points. The network after the last step is saved.
"""
import argparse
import os
import time

for name in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS", "MKL_NUM_THREADS"):
    os.environ.setdefault(name, "1")
import numpy as np
import torch

import sine_tasks as st

torch.set_num_threads(1)
ALPHA, K, TASKS_PER_STEP = 0.01, 10, 25


def draw(rng, speeds=False):
    """25 tasks with 20 points each. speeds=True adds a third unknown (section 8)."""
    A, b = st.sample_tasks(rng, (TASKS_PER_STEP,))
    if not speeds:
        return st.sample_points(rng, A, b, 2 * K)
    speed = rng.uniform(0.5, 2.0, TASKS_PER_STEP)
    x = rng.uniform(*st.X_RANGE, (TASKS_PER_STEP, 2 * K, 1))
    return x, A[:, None, None] * np.sin(speed[:, None, None] * x - b[:, None, None])


def outer_loss(learner, theta, x, y):
    if learner == "joint":                       # all 20 points, no inner step
        return st.task_loss(theta, x, y)
    phi = st.adapt(theta, x[:, :, :K], y[:, :, :K], ALPHA, 1, second_order=learner == "maml")
    return st.task_loss(phi, x[:, :, K:], y[:, :, K:])


def train(learner, seeds, outer, steps=15_000, speeds=False):
    theta = st.init_params(seeds)
    adam = torch.optim.Adam(theta, lr=outer)
    rngs = [np.random.default_rng([55, s]) for s in seeds]
    for _ in range(steps):
        x, y = (st.tensor(np.stack(v)) for v in zip(*(draw(r, speeds) for r in rngs)))
        adam.zero_grad()
        outer_loss(learner, theta, x, y).mean(1).sum().backward()
        adam.step()
    return [p.detach() for p in theta]


if __name__ == "__main__":
    a = argparse.ArgumentParser()
    a.add_argument("learner", choices=["maml", "first", "joint"])
    a.add_argument("--outer", type=float, default=0.003)
    a.add_argument("--seeds", type=int, nargs="+", default=[0])
    a.add_argument("--speeds", action="store_true")
    a.add_argument("--quick", action="store_true")
    a.add_argument("--out", default="runs")
    o = a.parse_args()
    began = time.time()
    theta = train(o.learner, o.seeds, o.outer, 1_000 if o.quick else 15_000, o.speeds)
    os.makedirs(o.out, exist_ok=True)
    world = "speeds" if o.speeds else "sine"
    name = f"{world}_{o.learner}_{o.outer}_{o.seeds[0]}-{o.seeds[-1]}" + ("_quick" if o.quick else "")
    np.savez(os.path.join(o.out, "tmp_" + name + ".npz"), *[p.numpy() for p in theta])
    os.replace(os.path.join(o.out, "tmp_" + name + ".npz"), os.path.join(o.out, name + ".npz"))
    print(f"{name}: {len(o.seeds)} runs, {time.time() - began:.0f} s")
