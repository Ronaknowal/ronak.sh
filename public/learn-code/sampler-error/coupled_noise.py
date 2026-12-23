"""Compare step counts of a stochastic sampler with the added noise held fixed, then without.

One reverse step from sigma to sigma' keeps a share r = sigma'^2 / sigma^2 of x, takes the rest from D,
and adds noise. Euler-Maruyama adds sigma sqrt(1 - r) z; the ancestral (DDPM) step adds sigma' sqrt(1 - r) z.
"""
import numpy as np
from scipy.special import ndtri
from samplers import grid
from two_bumps import MEANS, SDS, WEIGHTS, denoiser, quantile

N, FINE = 20000, 1024
u = (np.arange(N) + 0.5) / N
start = 80.0 * ndtri(u)
truth = quantile(u, 0.0)
square = float(np.sum(WEIGHTS * (MEANS**2 + SDS**2)))  # exact mean of x^2
levels = grid("karras 7", FINE, zero=False)
keep = (levels[1:] / levels[:-1]) ** 2


def fine_noise(seed, kind):
    z = np.random.default_rng(seed).standard_normal((FINE, N))
    outer = levels[:-1] if kind == "euler-maruyama" else levels[1:]
    return z * (outer * np.sqrt(1 - keep))[:, None]


def group(noise, k, kind):
    """The noise a step of k fine steps must add so that both runs see the same random path."""
    out = np.zeros((FINE // k, N))
    for i in range(FINE // k):
        for j in range(i * k, i * k + k):
            weight = 1.0 if kind == "euler-maruyama" else (levels[i * k + k] / levels[j + 1]) ** 2
            out[i] += weight * noise[j]
    return out


def run(sigmas, noise):
    x = start
    for s, s1, e in zip(sigmas[:-1], sigmas[1:], noise):
        r = (s1 / s) ** 2
        x = r * x + (1 - r) * denoiser(x, s) + e
    return denoiser(x, sigmas[-1])


if __name__ == "__main__":
    print(f"exact mean of x^2: {square:.4f}")
    for kind in ("euler-maruyama", "ancestral"):
        same, other = fine_noise(0, kind), fine_noise(1, kind)
        ref = run(levels, same)
        print(f"\n{kind}, against {FINE} steps with noise path A")
        print("steps   same path: median   mean     path B: mean    W1 to data   mean of x^2 (std error)")
        for k in (128, 64, 32, 16, 8):
            a = run(levels[::k], group(same, k, kind))
            b = run(levels[::k], group(other, k, kind))
            print(f"{FINE // k:<8d}{np.median(np.abs(a - ref)):<20.4f}{np.mean(np.abs(a - ref)):<9.4f}{np.mean(np.abs(b - ref)):<16.4f}"
                  f"{np.mean(np.abs(np.sort(a) - truth)):<13.4f}{np.mean(a**2):.4f} ({np.std(a**2) / np.sqrt(N):.4f})", flush=True)
