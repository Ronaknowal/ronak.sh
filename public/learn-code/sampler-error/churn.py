"""Heun's sampler with churn: what added noise repairs and what it does not.

Before each step the level is raised from sigma to sigma (1 + gamma) by adding noise, as in Algorithm 2
of Karras et al. (2022) with S_noise = 1; gamma = min(S_churn / steps, sqrt(2) - 1). Here the count of
steps is the number of steps at which churn is switched on.
"""
import numpy as np
from scipy.special import ndtri
from samplers import GRIDS, grid, spaced
from two_bumps import denoiser, quantile, sample_data

N = 40000
u = (np.arange(N) + 0.5) / N
truth = quantile(u, 0.0)
w1 = lambda x: np.mean(np.abs(np.sort(x) - truth))


def churned(D, x, sigmas, s_churn, rng, below=np.inf):
    on = [s < below for s in sigmas[:-1]]
    gamma = min(s_churn / sum(on), np.sqrt(2) - 1)
    for s, s1, active in zip(sigmas[:-1], sigmas[1:], on):
        up = s * (1 + gamma * active)
        x = x + np.sqrt(up**2 - s**2) * rng.standard_normal(len(x))
        d = (x - D(x, up)) / up
        x_new = x + (s1 - up) * d
        if s1 > 0:
            x_new = x + (s1 - up) * 0.5 * (d + (x_new - D(x_new, s1)) / s1)
        x = x_new
    return x


def biased(size, low, high):
    """The exact denoiser plus a constant at noise levels between low and high."""
    return lambda x, s: denoiser(x, s) + size * (low <= s <= high)


if __name__ == "__main__":
    floor = [w1(sample_data(N, np.random.default_rng(100 + k))) for k in range(8)]
    print(f"W1 of {N} fresh draws of the data: mean {np.mean(floor):.4f}, largest {max(floor):.4f}")
    amounts = (0, 2, 5, 10, 20)
    print("\nW1 to the data, mean over 3 noise seeds (largest minus smallest)")
    print(("S_churn                                  " + "".join(f"{a:<18d}" for a in amounts)).rstrip())
    wide = grid("karras 7", 64)
    cases = [
        ("exact denoiser, 16 steps", denoiser, grid("karras 7", 16), np.inf),
        ("exact denoiser, 64 steps", denoiser, wide, np.inf),
        ("start too low (sigma 2), 64 steps", denoiser, spaced(64, *GRIDS["karras 7"], smax=2.0), np.inf),
        ("+0.3 at levels 2 to 8, churn everywhere", biased(0.3, 2, 8), wide, np.inf),
        ("+0.3 at levels 2 to 8, churn below 2", biased(0.3, 2, 8), wide, 2.0),
        ("+0.1 at levels 1 to 4, churn below 1", biased(0.1, 1, 4), wide, 1.0),
        ("+0.1 at 0.1 to 0.4, churn everywhere", biased(0.1, 0.1, 0.4), wide, np.inf),
    ]
    for name, D, sigmas, below in cases:
        start = sigmas[0] * ndtri(u)
        row = f"{name:41s}"
        for a in amounts:
            v = [w1(churned(D, start, sigmas, a, np.random.default_rng(k), below)) for k in range(1 if a == 0 else 3)]
            row += f"{f'{np.mean(v):.4f} ({np.ptp(v):.4f})':18s}"
        print(row.rstrip(), flush=True)
