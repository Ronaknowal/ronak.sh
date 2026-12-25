"""a = a_max tanh(u), u normal: its density, its entropy, and three ways to compute the correction."""
import os
os.environ.setdefault("OMP_NUM_THREADS", "1")
import math

import numpy as np

LOG2, LOG_2PI = math.log(2), math.log(2 * math.pi)
softplus = lambda x: np.logaddexp(0, x)


def log_slope(u):
    """log(1 - tanh(u)^2) without a loss of digits."""
    return 2 * (LOG2 - u - softplus(-2 * u))


def log_normal(u, m, sigma):
    return -0.5 * ((u - m) / sigma) ** 2 - np.log(sigma) - 0.5 * LOG_2PI


def log_pi(u, m, sigma, a_max=1.0):
    """Log-probability of a = a_max tanh(u), one action number."""
    return log_normal(u, m, sigma) - math.log(a_max) - log_slope(u)


def over_u(f, m, sigma, n=20_001):
    """Average of f(u) over the bell curve (trapezoid rule over 10 spreads each way)."""
    u = np.linspace(m - 10 * sigma, m + 10 * sigma, n)
    return np.trapezoid(f(u) * np.exp(log_normal(u, m, sigma)), u)


def entropy(m, sigma):
    return -over_u(lambda u: log_pi(u, m, sigma), m, sigma)


def main():
    u, m, sigma = 1.2, 0.5, 0.6
    print(f"by hand: u {u}, m {m}, sigma {sigma}: a {math.tanh(u):.4f}, bell curve {log_normal(u, m, sigma):.4f}, "
          f"correction {log_slope(u):.4f}, log pi {log_pi(u, m, sigma):.4f}, density {math.exp(log_pi(u, m, sigma)):.3f} "
          f"(without the correction {math.exp(log_normal(u, m, sigma)):.3f})")

    worst = 0
    for mm in (0, 0.5, 2):
        for ss in (0.3, 0.6, 1.5):
            uu = np.linspace(mm - 10 * ss, mm + 10 * ss, 400_001)
            a = np.tanh(uu)
            worst = max(worst, abs(np.trapezoid(np.exp(log_pi(uu, mm, ss)), a) - 1))
    print(f"\narea under nine densities: at most {worst:.0e} away from 1")
    rng, edges = np.random.default_rng(0), np.linspace(-1, 1, 21)
    share = np.histogram(np.tanh(m + sigma * rng.normal(size=2_000_000)), edges)[0] / 2_000_000
    exact = np.array([over_u(lambda x: (np.tanh(x) > lo) & (np.tanh(x) <= hi), m, sigma, 400_001) for lo, hi in zip(edges, edges[1:])])
    print(f"2,000,000 draws in 20 bars: density off by at most {np.abs(share - exact).max() / 0.1:.4f}")

    print("\n  u     exact      direct, 32 bit   + 0.000001   safe, 32 bit")
    one = np.float32(1)
    with np.errstate(divide="ignore"):
        for x in (3, 7, 8, 10, 20):
            t, f = np.tanh(np.float32(x)), np.float32(x)
            safe = np.float32(2) * (np.float32(LOG2) - f - np.logaddexp(np.float32(0), -2 * f))
            print(f"{x:3d}  {log_slope(float(x)):9.3f}  {np.log(one - t * t):12.3f}  {np.log(one - t * t + np.float32(1e-6)):12.3f}  {safe:12.3f}")

    print("\nentropy of the squashed action, m = 0")
    print("  " + ",  ".join(f"sigma {s:g}: {entropy(0, s):.3f}" for s in (0.05, 0.1, 0.3, 0.5, 0.874, 1, 2, 3)))
    grid = np.linspace(0.8, 0.95, 151)
    h = [entropy(0, s) for s in grid]
    print(f"  largest: {max(h):.4f} at sigma {grid[int(np.argmax(h))]:.3f}; an even draw has log 2 = {LOG2:.4f}")
    print("an even draw over a stretch of width w has entropy log w: " +
          ", ".join(f"{t:g} -> {math.exp(t):.3f}" for t in (0, -1, -2, -3)))

    m, sigma = 1, 0.5
    u = np.linspace(m - 5, m + 5, 1_000_001)
    print(f"\nm 1, sigma 0.5: centre tanh(m) {math.tanh(m):.3f}, average action {over_u(np.tanh, m, sigma):.3f}, "
          f"highest density at {math.tanh(u[np.argmax(log_pi(u, m, sigma))]):.3f}")


if __name__ == "__main__":
    main()
