"""Pilot P4: slow drifts. Two INDEPENDENT AR(1) series (a neuron's rate, a behaviour);
how often does each test call their correlation significant at 5%?
Tests: naive Pearson; Bartlett effective-n correction (both series' fitted AR(1));
linear shift (Harris 2020): correlate x[t] with y[t+s] for shifts s in a range,
p = rank of the zero-shift |r| among all shifts. Pilot seeds 11..; finals other seeds."""
import sys
import numpy as np
from scipy import stats

rng = np.random.default_rng(11)
n = 1000
reps = int(sys.argv[1]) if len(sys.argv) > 1 else 300


def ar1(n, phi):
    e = rng.standard_normal(n)
    x = np.empty(n)
    x[0] = e[0]
    s = np.sqrt(1 - phi ** 2)
    for t in range(1, n):
        x[t] = phi * x[t - 1] + s * e[t]
    return x


def lag1(x):
    x = x - x.mean()
    return (x[:-1] @ x[1:]) / (x @ x)


def bartlett_p(x, y):
    r = np.corrcoef(x, y)[0, 1]
    p1, p2 = lag1(x), lag1(y)
    neff = len(x) * (1 - p1 * p2) / (1 + p1 * p2)
    neff = max(neff, 4)
    t = r * np.sqrt((neff - 2) / (1 - r ** 2))
    return 2 * stats.t.sf(abs(t), neff - 2)


def shift_p(x, y, half=None):
    """Harris's linear shift: drop `half` points at each end of x; slide y."""
    n = len(x)
    if half is None:
        half = n // 4
    xs = x[half:n - half]
    m = len(xs)
    rs = []
    for s in range(-half, half + 1):
        ys = y[half + s: half + s + m]
        rs.append(abs(np.corrcoef(xs, ys)[0, 1]))
    rs = np.array(rs)
    r0 = rs[half]
    return (np.sum(rs >= r0)) / len(rs)


for tau in [0, 5, 20, 100]:
    phi = 0.0 if tau == 0 else np.exp(-1 / tau)
    fp = {"naive": 0, "bartlett": 0, "shift": 0}
    for _ in range(reps):
        x, y = ar1(n, phi), ar1(n, phi)
        if stats.pearsonr(x, y)[1] < 0.05:
            fp["naive"] += 1
        if bartlett_p(x, y) < 0.05:
            fp["bartlett"] += 1
        if shift_p(x, y) <= 0.05:
            fp["shift"] += 1
    print(f"tau {tau:>3} bins (phi {phi:.3f}), n {n}, {reps} pairs: " +
          "; ".join(f"{k} {v / reps:.3f}" for k, v in fp.items()))


# Scenario 2: both series fall over the session (the clock is the shared cause), plus AR(1).
# Session permutation: 6 sessions; statistic = mean r of matched pairs; null = all 720 pairings
# (Harris 2020 needs at least 5 sessions).
import itertools
print("-- both series drift down over every session (independent otherwise), tau 20 --")
phi = np.exp(-1 / 20)
trend = np.linspace(1, -1, n)
k = 6
perms = list(itertools.permutations(range(k)))
fp = {"naive": 0, "bartlett": 0, "shift": 0, "session perm": 0}
reps2 = reps // 3
for _ in range(reps2):
    X = [ar1(n, phi) + 1.0 * trend for _ in range(k)]
    Y = [ar1(n, phi) + 1.0 * trend for _ in range(k)]
    x, y = X[0], Y[0]
    fp["naive"] += stats.pearsonr(x, y)[1] < 0.05
    fp["bartlett"] += bartlett_p(x, y) < 0.05
    fp["shift"] += shift_p(x, y) <= 0.05
    R = np.array([[np.corrcoef(X[i], Y[j])[0, 1] for j in range(k)] for i in range(k)])
    stat = [np.mean(R[np.arange(k), list(p)]) for p in perms]
    fp["session perm"] += (np.sum(np.array(stat) >= stat[0]) / len(stat)) <= 0.05
print(f"{reps2} sets: " + "; ".join(f"{kk} {v / reps2:.3f}" for kk, v in fp.items()))
