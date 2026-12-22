"""Consistency distillation and consistency training on the two bumps.

The teacher is the probability-flow ODE of the two bumps with their exact denoiser, so
the right answer, the exact consistency function, is known and every error can be
measured. Three teachers take one step down the grid: Euler (the DDIM step), Heun, and the
exact ODE map. Consistency training uses no teacher at all. Each student is a small
network trained for the same number of steps on fresh draws from the data.
Writes cd-1d-students.json, the trained students, for the lesson's lab.
"""
import json

import numpy as np
import torch
from scipy.special import ndtri

import two_bumps as tb
from cm_core import ConsistencyNet, multistep, to_json_layers, train

torch.manual_seed(0)
torch.set_num_threads(1)  # the tensors are tiny; one thread is fastest
STEPS, BATCH = 12000, 512


W, M, SD = (torch.tensor(a, dtype=torch.float64) for a in (tb.WEIGHTS, tb.MEANS, tb.SDS))


def denoiser(x, s):
    """two_bumps.denoiser on tensors (float64): the best guess of the clean value."""
    var = SD**2 + s.view(-1, 1) ** 2
    logp = torch.log(W) - 0.5 * torch.log(var) - 0.5 * (x.view(-1, 1) - M) ** 2 / var
    r = torch.softmax(logp, dim=1)
    return (r * (M + SD**2 / var * (x.view(-1, 1) - M))).sum(1)


def cdf(x, s):
    return (W * torch.special.ndtr((x.view(-1, 1) - M) / torch.sqrt(SD**2 + s.view(-1, 1) ** 2))).sum(1)


def exact_step(x, s, s_next):
    """two_bumps.exact_map on tensors: the same quantile of p at s_next, by bisection."""
    u, reach = cdf(x, s), 12 * torch.sqrt(1 + s_next**2)
    lo, hi = -reach, reach.clone()
    for _ in range(60):
        mid = 0.5 * (lo + hi)
        below = cdf(mid, s_next) < u
        lo, hi = torch.where(below, mid, lo), torch.where(below, hi, mid)
    return 0.5 * (lo + hi)


def tensor_step(step):
    """Run a step in float64 on the exact denoiser; take and return float32 columns."""
    def teacher(x, s, s_next):
        return step(x.double().view(-1), s.double(), s_next.double(), denoiser).float().view(-1, 1)
    return teacher


teachers = {"Euler": tensor_step(tb.euler_step), "Heun": tensor_step(tb.heun_step),
            "exact": tensor_step(lambda x, s, s_next, D: exact_step(x, s, s_next))}


def data(n, g):
    """n fresh draws from the two bumps."""
    left = torch.rand(n, generator=g) < float(tb.WEIGHTS[0])
    z = torch.randn(n, generator=g)
    return torch.where(left, tb.MEANS[0] + tb.SDS[0] * z, tb.MEANS[1] + tb.SDS[1] * z).float().view(-1, 1)


n_eval = 4000
x_T = torch.tensor(tb.SIGMA_MAX * ndtri((np.arange(n_eval) + 0.5) / n_eval), dtype=torch.float32).view(-1, 1)
exact_end = tb.exact_map(x_T.numpy()[:, 0], tb.SIGMA_MAX)
probe = np.random.default_rng(7)


def map_error(model, levels):
    """Mean |f_theta(x_sigma, sigma) - f(x_sigma, sigma)| over points of p_sigma, averaged over the
    student's own grid levels above sigma_min (where Theorem 1 speaks; at sigma_min it is exact)."""
    errs = []
    for s in levels:
        x = tb.sample_data(2000, probe) + s * probe.standard_normal(2000)
        with torch.no_grad():
            got = model(torch.tensor(x, dtype=torch.float32).view(-1, 1), torch.full((2000,), float(s))).numpy()[:, 0]
        errs.append(np.abs(got - tb.exact_map(x, s)).mean())
    return float(np.mean(errs))


def sample_w1(model, taus, seed):
    out = multistep(model, x_T, tb.SIGMA_MAX, taus, torch.Generator().manual_seed(seed)).numpy()[:, 0]
    return tb.w1(out)


def choose_taus(model, k, candidates):
    """Greedy choice of the re-noising levels for k-step sampling, judged on validation noise (seed 100)."""
    taus = []
    for _ in range(k - 1):
        options = sorted((c for c in candidates if not taus or c < taus[-1]), reverse=True)
        options = options[:len(options) - (k - 2 - len(taus))]  # leave room for the later steps
        taus.append(min(options, key=lambda c: sample_w1(model, taus + [c], 100)))
    return taus


candidates = [float(c) for c in tb.karras_sigmas(30)[1:-1]]
saved, rows = {}, []
print(f"noise levels: sigma from {tb.SIGMA_MIN} to {tb.SIGMA_MAX:g}, Karras grid with N points; "
      f"{STEPS} training steps of {BATCH} fresh data points; target network EMA 0.95")
print("the exact consistency function: W1 to the data 0.0016 (one step, the same 4,000 starts)\n")
print("method       N   map error on the grid   one-step error at sigma_max   W1: 1 step   2 steps   4 steps")
for N in (6, 18, 60):
    sigmas = torch.tensor(tb.karras_sigmas(N), dtype=torch.float32)
    for name in ("Euler", "Heun", "exact", "CT"):
        student = ConsistencyNet(1, tb.SIGMA_MIN, hidden=64, depth=3, n_freq=4)
        model = train(student, data, sigmas, STEPS, teacher=teachers.get(name), batch=BATCH, mu=0.95, seed=N)
        with torch.no_grad():
            one = model(x_T, torch.full((n_eval,), tb.SIGMA_MAX)).numpy()[:, 0]
        t2, t4 = choose_taus(model, 2, candidates), choose_taus(model, 4, candidates)
        w = [tb.w1(one), sample_w1(model, t2, 1), sample_w1(model, t4, 1)]
        label = "CD " + name if name != "CT" else "CT"
        print(f"{label:<10} {N:3d}   {map_error(model, tb.karras_sigmas(N)[1:]):21.4f}   {np.abs(one - exact_end).mean():27.4f}   "
              f"{w[0]:10.4f}   {w[1]:7.4f}   {w[2]:7.4f}")
        saved[f"{name}-{N}"] = {"layers": to_json_layers(model), "taus2": [round(t, 4) for t in t2],
                                "taus4": [round(t, 4) for t in t4]}

with open("cd-1d-students.json", "w") as f:
    json.dump({"sigma_min": tb.SIGMA_MIN, "sigma_max": tb.SIGMA_MAX, "sigma_data": tb.SIGMA_DATA, "n_freq": 4,
               "students": saved}, f, separators=(",", ":"))
print("saved cd-1d-students.json")
