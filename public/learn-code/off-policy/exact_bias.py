"""The exact average and spread of both estimators, for a log of N episodes. No simulation."""
import numpy as np

from pump_world import PI, GOOD, all_episodes, values

episodes = all_episodes()
chance = np.array([float(c) for c, _, _, _ in episodes])
G = np.array([float(sum(rewards)) for _, _, rewards, _ in episodes])
W = np.array([float(np.prod(ratios)) for _, _, _, ratios in episodes])
truth = float(values(PI)[1][0][GOOD])


def ordinary_exact(N):
    mean = (chance * W * G).sum()
    return mean, np.sqrt(((chance * (W * G) ** 2).sum() - mean ** 2) / N)


def weighted_exact(N):
    """1/x is the integral of exp(-u x) over u > 0, so the sum of ratios leaves the denominator.

    With u = exp(x) the integral becomes a sum over evenly spaced x.
    """
    step = 0.01
    u = np.exp(np.arange(-25, 12, step))
    fade = np.exp(-np.outer(u, W))
    one, first, second = fade @ chance, fade @ (chance * W * G), fade @ (chance * (W * G) ** 2)
    mean = step * (u * N * first * one ** (N - 1)).sum()
    pairs = N * (N - 1) * first ** 2 * one ** (N - 2) if N > 1 else 0
    square = step * (u ** 2 * (N * second * one ** (N - 1) + pairs)).sum()
    return mean, np.sqrt(square - mean ** 2)


if __name__ == "__main__":
    print("   N   weighted: average    bias  spread   ordinary: average  spread")
    for N in (1, 2, 5, 10, 20, 50, 100, 200):
        (m, s), (mo, so) = weighted_exact(N), ordinary_exact(N)
        print(f"{N:4d}{m:20.3f}{m - truth:8.3f}{s:8.3f}{mo:20.3f}{so:8.3f}")
    two = sum(chance[i] * chance[j] * (W[i] * G[i] + W[j] * G[j]) / (W[i] + W[j])
              for i in range(len(G)) for j in range(len(G)))
    print(f"\nN = 2 again, by adding up all {len(G)**2} pairs of episodes: {two:.6f} (integral: {weighted_exact(2)[0]:.6f})")
    print(f"average ratio {(chance * W).sum():.6f}, average squared ratio {(chance * W * W).sum():.4f}")
