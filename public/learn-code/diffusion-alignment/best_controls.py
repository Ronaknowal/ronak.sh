"""The best that any tuned model can do on the two-bump data when it may only shift the mean of each
random jump and pays lam per nat, found by dynamic programming on a grid instead of by training.

Going backwards from the finished sample, value[x] is the best (reward - lam * KL still to pay)
from state x. At every state each shift u, in units of the jump's spread, costs lam * u^2 / 2.
"""
import numpy as np
import torch

import mixture_1d as data
from align_core import Steps
from two_bumps import load_reference, sched, target

torch.set_num_threads(1)
reference = load_reference()
grid = np.linspace(-6, 6, 1201)
shifts = np.linspace(-3, 3, 241)
nodes, weights = np.polynomial.hermite_e.hermegauss(15)               # averages over a normal draw
weights = weights / weights.sum()

print("price  jumps    reward  left share   path KL")
for lam in (1.0, 0.5):
    for S in (25, 100):
        steps = Steps(sched, S)
        x = torch.tensor(grid, dtype=torch.float32)[:, None]
        with torch.no_grad():
            means = [steps.mean(reference, x, torch.full((grid.size,), j)).numpy().ravel() for j in range(S)]
        value, choices = -means[-1], []                               # reward -x after the last, noise-free jump
        for j in range(steps.decisions - 1, -1, -1):
            sigma = float(steps.sigma[j])
            landing = means[j][:, None, None] + sigma * (shifts[None, :, None] + nodes)
            total = (np.interp(landing, grid, value) * weights).sum(-1) - lam * shifts ** 2 / 2
            best = total.argmax(1)
            choices.insert(0, shifts[best])
            value = total.max(1)
        rng = np.random.default_rng(0)
        x, cost = rng.standard_normal(200_000), 0.0
        for j in range(steps.decisions):
            u, sigma = np.interp(x, grid, choices[j]), float(steps.sigma[j])
            cost += (u ** 2 / 2).mean()
            x = np.interp(x, grid, means[j]) + sigma * (u + rng.standard_normal(x.size))
        x = np.interp(x, grid, means[-1])
        print(f"{lam:5}  {S:5d}  {-x.mean():8.3f}  {np.mean(x < 0):10.3f}  {cost:8.3f}", flush=True)
    w, m = target(lam)
    tilt = data.WEIGHTS * np.exp(-data.MEANS / lam + data.SDS ** 2 / (2 * lam ** 2))
    reward = -(w * m).sum()
    print(f"{lam:5}  exact  {reward:8.3f}  {w[0]:10.3f}  {reward / lam - np.log(tilt.sum()):8.3f}")
