"""Fit one normal q to the three-route distribution p under two objectives:
forward KL(p || q), which maximum likelihood minimises, and reverse KL(q || p)."""
import numpy as np
from scipy.optimize import minimize

from commute_common import TRUE_MEANS, TRUE_SDS, TRUE_WEIGHTS, mixture_logpdf, normal_logpdf

grid = np.linspace(-40, 140, 36_001)
step = grid[1] - grid[0]
log_p = mixture_logpdf(grid, TRUE_WEIGHTS, TRUE_MEANS, TRUE_SDS)
p = np.exp(log_p)


def forward_kl(mu, sd):
    """sum over the grid of p log(p / q): large wherever p has mass and q has little."""
    return float(np.sum(p * (log_p - normal_logpdf(grid, mu, sd))) * step)


def reverse_kl(mu, sd):
    """sum over the grid of q log(q / p): large wherever q has mass and p has little."""
    log_q = normal_logpdf(grid, mu, sd)
    return float(np.sum(np.exp(log_q) * (log_q - log_p)) * step)


def fit(objective, start):
    res = minimize(lambda t: objective(t[0], np.exp(t[1])), [start[0], np.log(start[1])],
                   method="Nelder-Mead", options={"xatol": 1e-6, "fatol": 1e-10, "maxiter": 4000})
    return res.x[0], float(np.exp(res.x[1]))


mean = float(np.sum(TRUE_WEIGHTS * TRUE_MEANS))
var = float(np.sum(TRUE_WEIGHTS * (TRUE_SDS ** 2 + TRUE_MEANS ** 2))) - mean ** 2
print(f"mean and sd of p: {mean:.3f} min, {np.sqrt(var):.3f} min")
entropy = float(-np.sum(p * log_p) * step)
print(f"entropy of p: {entropy:.3f} nats, so the best possible expected log-likelihood is {-entropy:.3f}")

mu, sd = fit(forward_kl, (30, 10))
print(f"forward KL optimum: mean {mu:.3f}, sd {sd:.3f}   "
      f"forward {forward_kl(mu, sd):.3f} nats, reverse {reverse_kl(mu, sd):.3f} nats")

print("reverse KL, started near each route:")
for start in ((18, 3), (34, 4), (52, 5), (30, 10)):
    mu, sd = fit(reverse_kl, start)
    print(f"  start {start}: mean {mu:.3f}, sd {sd:.3f}   "
          f"reverse {reverse_kl(mu, sd):.3f} nats, forward {forward_kl(mu, sd):.3f} nats")
