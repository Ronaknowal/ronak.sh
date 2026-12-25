"""The quadratic step and the check, small enough to follow by hand.

A skier with two weights:

    logit of riding fast = logit(0.2) + w1            on snow
    logit of riding fast = logit(0.2) + w1 + w2       on ice
"""
import numpy as np

from promise_and_result import surrogate_gain
from snow_ice import CARE, FAST, J, chance, exact, kl, logit, slope

X = np.array([[1.0, 0.0], [1.0, 1.0]])                # which weights act on snow, on ice


def policy(w):
    return chance(logit(0.2) + X @ w)


def slope_and_fisher(w):
    pi = policy(w)
    _, A, d = exact(*pi)
    share, spread = d / d.sum(), pi * (1 - pi)
    g = X.T @ (d * spread * (A[:, FAST] - A[:, CARE]))
    F = X.T @ np.diag(share * spread) @ X             # average over the visits
    return g, F


def compare(name, w):
    old, new = policy(np.zeros(2)), policy(w)
    share = exact(*old)[2] / 10
    per_state = kl(old, new)
    print(f"{name:12s}{new[0]:7.3f}{new[1]:7.3f}   {per_state[0]:.4f}  {per_state[1]:.4f}"
          f"   {share @ per_state:.4f}  {J(*new) - J(*old):+8.3f}")


def search(old, limit, shrink=0.8, tries=10, show=True):
    """One habit everywhere: tries the full quadratic step, then shorter ones."""
    full = np.sign(slope(old)) * np.sqrt(2 * limit / (old * (1 - old)))
    for k in range(tries):
        new = chance(logit(old) + shrink**k * full)
        ok = kl(old, new) <= limit and surrogate_gain(old, new) > 0
        if show:
            print(f"  try {k + 1}: {shrink**k:.2f} of the step, new chance {new:.3f}, KL {kl(old, new):.4f},"
                  f" surrogate gain {surrogate_gain(old, new):+.2f}: {'keep' if ok else 'shorten'}")
        if ok:
            return new
    return old


if __name__ == "__main__":
    limit = 0.01
    g, F = slope_and_fisher(np.zeros(2))
    print("g =", g.round(3), "  F =", F.round(5).tolist())
    x, r = np.zeros(2), g.copy()                      # conjugate gradient: two weights, two rounds
    p = r.copy()
    for k in (1, 2):
        Fp = F @ p
        amount = r @ r / (p @ Fp)
        x, new_r = x + amount * p, r - amount * Fp
        p, r = new_r + (new_r @ new_r) / (r @ r) * p, new_r
        print(f"round {k}: x = ({x[0]:.2f}, {x[1]:.2f}), left over {np.linalg.norm(r):.4f}")
    print("\ndirection    snow    ice   KL snow  KL ice  average   true change")
    for name, D in (("slope g", g), ("F^-1 g", x)):
        w = np.sqrt(2 * limit / (D @ F @ D)) * D
        print(f"  step ({w[0]:+.3f}, {w[1]:+.3f})")
        compare(name, w)

    print("\nActual KL divided by the limit, one habit, full quadratic step")
    print("old chance   up, 0.01  down, 0.01   up, 0.1   down, 0.1")
    for old in (0.5, 0.2, 0.05, 0.01):
        row = [kl(old, chance(logit(old) + s * np.sqrt(2 * m / (old * (1 - old))))) / m
               for m in (0.01, 0.1) for s in (1, -1)]
        print(f"{old:10.2f}" + "".join(f"{v:11.2f}" for v in row))

    print("\nSearch from 0.05, limit 0.05")
    search(0.05, 0.05)
    print("Search from 0.47, limit 0.05")
    new = search(0.47, 0.05)
    print(f"  true change in return: {J(new) - J(0.47):+.2f}")

    print("\nA throw aimed at 0: spread 1, mean 0.05, reward -(landing point)^2, limit 0.01")
    mean, full = 0.05, np.sqrt(2 * limit)             # KL of a shift m at spread 1 is m^2/2
    for k in range(3):
        new = mean - 0.8**k * full
        print(f"  {0.8**k:.2f} of the step: mean {new:+.4f}, KL {(new - mean)**2 / 2:.4f},"
              f" change in average reward {mean**2 - new**2:+.4f}")

    print("\nThe same limit in two sets of coordinates: old chance 0.05, limit 0.05")
    size = np.sqrt(2 * 0.05 * 0.05 * 0.95)
    for name, new in (("step in the chance", 0.05 + size), ("step in the logit", chance(logit(0.05) + size / (0.05 * 0.95)))):
        print(f"  {name:19s} new chance {new:.3f}, actual KL / limit {kl(0.05, new) / 0.05:.2f}")

    print("\nUpdates with limit 0.01 and the check, one habit")
    for start in (0.2, 0.9):
        path = [start]
        while len(path) < 31:
            path.append(search(path[-1], 0.01, show=False))
        reached = next(n for n, p in enumerate(path) if (p >= 0.5) == (start < 0.5))
        print(f"  from {start}: passes 0.5 after {reached} updates; updates 21 to 30 stay between"
              f" {min(path[21:]):.2f} and {max(path[21:]):.2f}")
