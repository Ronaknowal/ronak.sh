"""Inpainting on an "image" of two pixels, where the right answer is known exactly.

Pixels a and b are standard normal with correlation rho. Pixel a is known; b must be filled in.
The true conditional is b | a ~ N(rho a, 1 - rho^2). The sampler has the exact score of the noisy
pairs, so nothing here is a network error: at each step a is replaced by a freshly noised copy of
its known value and b takes a DDPM step. Everything is linear and Gaussian, so the mean and the
variance of the filled b follow exactly from a recursion; a simulation checks them.

Resampling (RePaint): after every `jump` steps down, noise the pair back up by `jump` steps and
come down again, until each stretch has been walked `r` times.
"""
import math

import numpy as np


def visits(S, jump, r):
    """The list of steps the sampler visits, from S to 0; going up means noising again."""
    path, t = [S], S
    left = {k: r - 1 for k in range(0, S - jump + 1, jump)}
    while t > 0:
        t -= 1
        path.append(t)
        if left.get(t, 0) > 0 and r > 1:
            left[t] -= 1
            for _ in range(jump):
                t += 1
                path.append(t)
    return path


def schedule(S):
    """alpha_bar of the 1,000-step linear schedule at S evenly spaced steps (entry 0 is clean)."""
    full = np.concatenate([[1.0], np.cumprod(1 - np.linspace(1e-4, 0.02, 1000))])
    return full[np.round(np.linspace(0, 1000, S + 1)).astype(int)]


def step_down(ab, ab_prev, rho):
    """b_prev = B b + A a + sd z: a DDPM step for b with the exact score of the noisy pair.

    The noisy pair has covariance [[1, c], [c, 1]] with c = alpha_bar rho, so the score of b is
    (c a - b) / (1 - c^2)."""
    alpha, beta, c = ab / ab_prev, 1 - ab / ab_prev, ab * rho
    B = (1 - beta / (1 - c * c)) / math.sqrt(alpha)
    A = beta * c / (1 - c * c) / math.sqrt(alpha)
    return A, B, math.sqrt(beta * (1 - ab_prev) / (1 - ab))


def fill_exact(rho, a0, S=250, jump=10, r=1):
    """Mean and standard deviation of the filled pixel b, and the number of model calls."""
    ab, path, mean, var, calls = schedule(S), visits(S, jump, r), 0.0, 1.0, 0
    for t, to in zip(path[:-1], path[1:]):
        if to < t:
            A, B, sd = step_down(ab[t], ab[to], rho)
            mean, var = B * mean + A * math.sqrt(ab[t]) * a0, B * B * var + A * A * (1 - ab[t]) + sd * sd
            calls += 1
        else:
            keep = ab[to] / ab[t]
            mean, var = math.sqrt(keep) * mean, keep * var + 1 - keep
    return mean, math.sqrt(var), calls


def fill_simulated(rho, a0, n, S=250, jump=10, r=1, seed=0):
    rng, ab, path = np.random.default_rng(seed), schedule(S), visits(S, jump, r)
    b = rng.standard_normal(n)
    for t, to in zip(path[:-1], path[1:]):
        if to < t:
            a = math.sqrt(ab[t]) * a0 + math.sqrt(1 - ab[t]) * rng.standard_normal(n)  # the known pixel, noised afresh
            A, B, sd = step_down(ab[t], ab[to], rho)
            b = B * b + A * a + sd * rng.standard_normal(n)
        else:
            keep = ab[to] / ab[t]
            b = math.sqrt(keep) * b + math.sqrt(1 - keep) * rng.standard_normal(n)
    return b.mean(), b.std()


if __name__ == "__main__":
    a0 = 1.5
    print("known pixel a = 1.5; the filled pixel b, 250 steps, exact score")
    print("  rho     true mean    sd    replacement mean    sd    simulated mean    sd")
    for rho in (0.0, 0.5, 0.9, 0.99):
        m, s, _ = fill_exact(rho, a0)
        ms, ss = fill_simulated(rho, a0, 200_000)
        print(f"  {rho:<4}     {rho * a0:6.3f}   {math.sqrt(1 - rho * rho):.3f}       {m:6.3f}     {s:.3f}      {ms:6.3f}     {ss:.3f}")

    print("\nrho = 0.9 (true mean 1.350, sd 0.436): more steps, or resampling?")
    print("steps   r   model calls    mean     sd")
    for S, r in ((250, 1), (1000, 1), (250, 2), (250, 4), (1000, 4), (250, 10), (250, 30)):
        m, s, calls = fill_exact(0.9, a0, S=S, r=r)
        print(f"{S:5}  {r:2}   {calls:8,}     {m:.3f}   {s:.3f}")
