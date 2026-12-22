"""Why so many steps? On the two-bump data the true reverse step is known
exactly, so we can separate two sources of error: the network (removed here by
using the best possible noise prediction) and the Gaussian shape of each reverse
step. Every chain below uses a cosine schedule with T steps."""
import numpy as np

import mixture_1d as data
from ddpm_core import Schedule, cosine_betas, reverse_mean

GRID = np.linspace(-4, 4, 40001)
CDF = np.cumsum(data.density(GRID)) * (GRID[1] - GRID[0])


def wasserstein(samples):
    q = (np.arange(samples.size) + 0.5) / samples.size
    return np.mean(np.abs(np.sort(samples) - np.interp(q, CDF / CDF[-1], GRID)))


def gaussian_chain(sched, n, rng, variance="beta_tilde"):
    """DDPM's reverse step: a normal with the exactly right mean and a fixed variance."""
    x = rng.standard_normal(n)
    for t in range(sched.T, 0, -1):
        x = reverse_mean(sched, x, t, data.best_eps(x, float(sched.alpha_bar[t])))
        if t > 1:
            var = sched.beta[t] if variance == "beta" else sched.beta_tilde[t]
            x = x + np.sqrt(float(var)) * rng.standard_normal(n)
    return x


def exact_chain(sched, n, rng):
    """The true reverse step q(x_{t-1} | x_t), drawn from its two-part mixture."""
    x = rng.standard_normal(n)
    for t in range(sched.T, 0, -1):
        w, m, v = data.true_reverse(x, float(sched.alpha[t]), float(sched.alpha_bar[t - 1]))
        part = (rng.random(n) > w[:, 0]).astype(int)
        rows = np.arange(n)
        x = m[rows, part] + np.sqrt(v[rows, part]) * rng.standard_normal(n)
    return x


n = 20000
print("     T   Gaussian steps, sigma^2 = beta_tilde   Gaussian steps, sigma^2 = beta   true reverse steps")
print("         share < 0      W1                      share < 0      W1                share < 0      W1")
for T in (1, 2, 5, 10, 25, 100, 1000):
    sched = Schedule(cosine_betas(T))
    rng = np.random.default_rng(T)
    cells = []
    for x in (gaussian_chain(sched, n, rng), gaussian_chain(sched, n, rng, "beta"), exact_chain(sched, n, rng)):
        cells.append(f"{(x < 0).mean():9.3f}   {wasserstein(x):7.4f}")
    print(f"{T:6d}   " + "             ".join(cells))
print(f"data     {data.WEIGHTS[0]:9.3f}   {0:7.4f}")


# Over every step of each chain, the point x_t where the two parts weigh the same, and how far apart they sit.
# Two equal normals show two peaks only when their centres are more than 2 sds apart.
print("\nIn every step of each chain, the point x_t where the two parts weigh the same:")
print("     T   most two-peaked step   from x_t   parts apart (in sds)")
xs = np.linspace(-4, 4, 8001)
for T in (2, 5, 10, 25, 100, 1000):
    sched = Schedule(cosine_betas(T))
    worst = (-1.0, 0, 0.0)
    for t in range(1, T + 1):
        w, m, v = data.true_reverse(xs, float(sched.alpha[t]), float(sched.alpha_bar[t - 1]))
        i = int(np.argmin(np.abs(w[:, 0] - 0.5)))
        worst = max(worst, (abs(m[i, 1] - m[i, 0]) / np.sqrt(v[i, 0]), t, xs[i]))
    print(f"{T:6d}   {worst[1]:20d}   {worst[2]:8.3f}   {worst[0]:20.2f}")
sched = Schedule(cosine_betas(1))
w, m, v = data.true_reverse(0.0, float(sched.alpha[1]), 1.0)
print(f"T = 1: from x_1 = 0 the true step is the data itself, weights {w[0]:.3f} / {w[1]:.3f} "
      f"near {m[0]:+.3f} / {m[1]:+.3f}")
