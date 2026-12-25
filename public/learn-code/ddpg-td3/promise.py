"""One heater setting, noisy answers: how high is the promise where the actor stops?

True comfort 1 - 0.5 (a - 0.5)^2 for a from -2 to 2. A critic is fitted to n noisy answers.
"""
import sys

import numpy as np

GRID = np.linspace(-2, 2, 801)
CENTRES, WIDTH = np.linspace(-2.4, 2.4, 13), 0.4


def truth(a):
    return 1 - 0.5 * (np.asarray(a) - 0.5) ** 2


def answers(rng, n, noise):
    a = rng.uniform(-2, 2, n)
    return a, truth(a) + noise * rng.normal(size=n)


def ridge(features, a, y, weight):
    F, m = features(a), y.mean()
    return features(GRID) @ np.linalg.solve(F.T @ F + weight * np.eye(F.shape[1]), F.T @ (y - m)) + m


def bump_curve(a, y):
    return ridge(lambda x: np.exp(-(np.asarray(x)[:, None] - CENTRES) ** 2 / (2 * WIDTH**2)), a, y, 0.3)


def small_network(rng, a, y, units=30):
    """A hidden layer of random ReLU units; only the output weights are fitted."""
    w, b = 2 * rng.normal(size=units), rng.uniform(-4, 4, units)
    return ridge(lambda x: np.maximum(0, np.asarray(x)[:, None] * w + b) / np.sqrt(units), a, y, 0.03)


def climb(curve, i):
    """Walk uphill on the grid to the nearest top."""
    while True:
        if i + 1 < len(curve) and curve[i + 1] > curve[i]:
            i += 1
        elif i > 0 and curve[i - 1] > curve[i]:
            i -= 1
        else:
            return i


def smooth(curve, spread, cut=0.5):
    """Average over neighbours: noise of this spread, cut at `cut`, setting kept within the limits."""
    z = np.linspace(-6 * spread, 6 * spread, 121)
    w = np.exp(-z**2 / (2 * spread**2))
    z = np.clip(z, -cut, cut)
    return sum(wi * np.interp(np.clip(GRID + zi, -2, 2), GRID, curve) for wi, zi in zip(w / w.sum(), z))


def promise_table(n, noise, sets, seed=5):
    """Mean promise errors: random setting, actor's stop, second curve there; and the true comfort there."""
    rng, t, rows = np.random.default_rng(seed), truth(GRID), []
    for _ in range(sets):
        one, two = bump_curve(*answers(rng, n, noise)), bump_curve(*answers(rng, n, noise))
        start = rng.integers(len(GRID))
        i = climb(one, start)
        rows.append([one[start] - t[start], one[i] - t[i], two[i] - t[i], t[i],
                     smooth(one, 0.2)[i] - t[i], smooth(one, 0.4)[i] - t[i]])
    return np.mean(rows, 0)


def two_critics(shared, noise, sets, n=30, seed=3):
    rng, t, rows, middle = np.random.default_rng(seed), truth(GRID), [], []
    for _ in range(sets):
        data = answers(rng, n, noise)
        one = small_network(rng, *data)
        two = small_network(rng, *(data if shared else answers(rng, n, noise)))
        i = climb(one, rng.integers(len(GRID)))
        rows.append([one[i] - t[i], two[i] - t[i], min(one[i], two[i]) - t[i]])
        middle.append([one[400] - t[400], two[400] - t[400]])          # the fixed setting a = 0
    return np.mean(rows, 0), np.corrcoef(np.transpose(middle))[0, 1]


if __name__ == "__main__":
    sets = int(sys.argv[1]) if len(sys.argv) > 1 else 2000
    print(f"promise minus truth, mean of {sets:,} data sets")
    print("answers noise | random setting  actor's stop  second curve there | true comfort there | smoothed 0.2, 0.4")
    for n, noise in ((10, 1), (30, 1), (100, 1), (1000, 1), (30, 0)):
        r = promise_table(n, noise, sets).round(2) + 0.0
        print(f"{n:7,d} {noise:5d} | {r[0]:14.2f} {r[1]:13.2f} {r[2]:19.2f} | {r[3]:18.2f} | {r[4]:12.2f} {r[5]:5.2f}")
    print("\ntwo small networks, 30 answers: at the first one's stop")
    print("answers noise | first  second  smaller | errors together at a = 0 (correlation)")
    for shared in (False, True):
        for noise in (1, 0):
            r, c = two_critics(shared, noise, sets)
            r = r.round(2) + 0.0
            print(f"{'shared' if shared else 'own':7s} {noise:5d} | {r[0]:5.2f} {r[1]:7.2f} {r[2]:8.2f} | {c:.2f}")
    print("\nsmaller of N fair, unrelated guesses with spread 1:")
    x = np.linspace(-9, 9, 18_001)                               # exact: integrate over the bell curve
    bell = np.exp(-x**2 / 2) / np.sqrt(2 * np.pi)
    above = 1 - np.cumsum(bell) * (x[1] - x[0]) + bell * (x[1] - x[0]) / 2
    low = lambda n: (x * n * bell * above ** (n - 1)).sum() * (x[1] - x[0])
    print("  " + ", ".join(f"{n}: {low(n).round(2) + 0.0:.2f}" for n in (1, 2, 3, 5, 10)))
    print("smaller of two, correlation c, -sqrt((1-c)/pi): "
          + ", ".join(f"{c}: {-np.sqrt((1 - c) / np.pi):.2f}" for c in (0, 0.5, 0.8, 0.95)))
    print("a false spike, height 2, width 0.05, averaged: "
          + ", ".join(f"{s}: {2 * 0.05 / np.hypot(0.05, s):.2f}" for s in (0, 0.05, 0.1, 0.2)))
