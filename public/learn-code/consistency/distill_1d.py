"""Two ways to distil a deterministic sampler before consistency models, on the two bumps.

Direct distillation (Luhman and Luhman, 2021): run the teacher's sampler to the end from
many starting noises, then train a student to jump from each start to its end point in
one call. Here the exact ODE map stands in for a converged teacher run, which in one
dimension costs nothing; on images every training pair costs a full sampler run.

Progressive distillation (Salimans and Ho, 2022): a student denoiser learns to make one
DDIM step do the work of two teacher steps; the student then becomes the teacher, and the
number of steps halves every round. The first teacher here is the DDIM sampler with the
exact denoiser on 64 steps of the paper's noise grid.
"""
import copy
import math

import numpy as np
import torch
from scipy.special import ndtri
from torch import nn

import two_bumps as tb

torch.manual_seed(0)
torch.set_num_threads(1)  # the tensors are tiny; one thread is fastest
SD = tb.SIGMA_DATA


def mlp(inputs, hidden=64, depth=3):
    sizes = [inputs] + [hidden] * depth
    layers = []
    for a, b in zip(sizes[:-1], sizes[1:]):
        layers += [nn.Linear(a, b), nn.SiLU()]
    return nn.Sequential(*layers, nn.Linear(hidden, 1))


n_eval = 4000
u = (np.arange(n_eval) + 0.5) / n_eval
x_T = tb.SIGMA_MAX * ndtri(u)  # evenly spaced quantiles of N(0, 80^2)
exact_end = tb.exact_map(x_T, tb.SIGMA_MAX)


def fit(net, make_batch, steps, lr=1e-3, seed=0):
    """Adam with a cosine-decaying learning rate on a squared error. make_batch returns
    (inputs, goal), where inputs is a tuple of the network's arguments."""
    g = torch.Generator().manual_seed(seed)
    opt = torch.optim.Adam(net.parameters(), lr=lr)
    for k in range(1, steps + 1):
        for group in opt.param_groups:
            group["lr"] = lr * 0.5 * (1 + math.cos(math.pi * k / steps))
        inputs, goal = make_batch(g)
        loss = ((net(*inputs) - goal) ** 2).mean()
        opt.zero_grad()
        loss.backward()
        opt.step()
    return net


# ---------------------------------------------------------------- direct distillation
print("direct distillation: a student maps the starting noise z (x_T = 80 z) to the teacher's end point")
print("pairs   training steps   mean |error|      W1")
for pairs in (100, 1000, 10000):
    z_train = torch.randn(pairs, 1, generator=torch.Generator().manual_seed(pairs))
    end = torch.tensor(tb.exact_map(80 * z_train.numpy()[:, 0], tb.SIGMA_MAX), dtype=torch.float32).view(-1, 1)

    def batch(g):
        idx = torch.randint(0, pairs, (512,), generator=g)
        return (z_train[idx],), end[idx]

    student = fit(mlp(1), batch, 6000, seed=1)
    with torch.no_grad():
        out = student(torch.tensor(ndtri(u), dtype=torch.float32).view(-1, 1)).numpy()[:, 0]
    print(f"{pairs:5d}   {6000:14d}   {np.abs(out - exact_end).mean():12.4f}  {tb.w1(out):7.4f}")


# ---------------------------------------------------------------- progressive distillation
class Denoiser(nn.Module):
    """D(x, sigma) = c_skip x + c_out F(c_in x, log sigma), the EDM parameterisation."""

    def __init__(self):
        super().__init__()
        self.net = mlp(3)

    def forward(self, x, s):
        s = s.view(-1, 1)
        feats = torch.cat([x / torch.sqrt(s**2 + SD**2), torch.sin(0.25 * torch.log(s)), torch.cos(0.25 * torch.log(s))], 1)
        return SD**2 / (s**2 + SD**2) * x + s * SD / torch.sqrt(s**2 + SD**2) * self.net(feats)


def ddim(D, x, grid):
    """DDIM (Euler) steps down a grid of noise levels, from grid[0] to grid[-1]."""
    for s, s_next in zip(grid[:-1], grid[1:]):
        x = tb.euler_step(x, s, s_next, D)
    return x


def as_numpy(model):
    def D(x, s):
        with torch.no_grad():
            x = np.atleast_1d(x)
            xt = torch.tensor(x, dtype=torch.float32).view(-1, 1)
            st = torch.tensor(np.broadcast_to(s, x.shape).copy(), dtype=torch.float32)
            return model(xt, st).numpy()[:, 0]
    return D


print("\nprogressive distillation: each round halves the number of DDIM steps")
print("steps   teacher                  mean |error|      W1")
grid = tb.karras_sigmas(65)[::-1]  # 64 steps from 80 down to 0.002
teacher = tb.denoiser
out = ddim(teacher, x_T, grid)
print(f"{64:5d}   exact denoiser           {np.abs(out - exact_end).mean():12.4f}  {tb.w1(out):7.4f}")
student, name = Denoiser(), "exact denoiser"
for rnd in range(6):
    K = len(grid) - 1  # teacher steps; the student takes K / 2
    pairs = torch.tensor(np.stack([grid[0:-2:2], grid[1:-1:2], grid[2::2]], 1), dtype=torch.float64)

    def batch(g, teacher=teacher):
        i = torch.randint(0, K // 2, (512,), generator=g)
        s, s1, s2 = pairs[i, 0], pairs[i, 1], pairs[i, 2]
        left = torch.rand(512, generator=g) < 0.35
        z0 = torch.randn(512, generator=g)
        x0 = torch.where(left, -1.0 + 0.12 * z0, 0.8 + 0.2 * z0).double()
        x = (x0 + s * torch.randn(512, generator=g, dtype=torch.float64)).numpy()
        two = tb.euler_step(tb.euler_step(x, s.numpy(), s1.numpy(), teacher), s1.numpy(), s2.numpy(), teacher)
        r = (s2 / s).numpy()
        goal = (two - r * x) / (1 - r)  # the denoised value that makes one step land on `two`
        return (torch.tensor(x, dtype=torch.float32).view(-1, 1), s.float()), torch.tensor(goal, dtype=torch.float32).view(-1, 1)

    new = fit(copy.deepcopy(student), batch, 4000, seed=10 + rnd)  # each student starts from the previous one
    grid = grid[::2]
    out = ddim(as_numpy(new), x_T, grid)
    print(f"{K // 2:5d}   {name:<22}   {np.abs(out - exact_end).mean():12.4f}  {tb.w1(out):7.4f}")
    teacher, student, name = as_numpy(new), new, f"student of round {rnd + 1}"
print(f"\nthe exact map itself: W1 to the data {tb.w1(exact_end):.4f}")
