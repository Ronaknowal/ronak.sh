"""The most even explanation: three routes by hand, then the whole path."""
import numpy as np
from scipy.optimize import brentq, minimize
from mountain_path import CHANGED, GAMMA, MountainPath, best, outcome, value, visits

NAMES = ["path", "grass", "mud", "hut", "ravine"]


def entropy(p):
    p = np.asarray(p, float)
    return float(-(p[p > 0] * np.log(p[p > 0])).sum())


def shares(psi, x):
    e = np.exp(psi * x)
    return e / e.sum()


def features(world):
    """x(s, a): one 1 for the ground under the step, and the chances to arrive and to fall."""
    ground = np.array([[world.rows[i][j] == c for c in "pgm"] for i, j in world.places], float)
    return np.concatenate([np.repeat(ground[:, None], 4, 1), world.P[:, :, world.n:]], 2)


def soft(world, r):
    """Soft value iteration with temperature 1: v is the soft maximum of q, the policy is e^(q - v)."""
    v = np.zeros(world.n)
    for _ in range(1000):
        q = r + GAMMA * world.P[:, :, :world.n] @ v
        m = q.max(1, keepdims=True)
        new = m[:, 0] + np.log(np.exp(q - m).sum(1))
        if abs(new - v).max() < 1e-10:
            break
        v = new
    return new, np.exp(q - new[:, None])


def counts(world, pi):
    """Expected counts of the features, a count k steps later weighted by gamma^k."""
    return np.einsum("s,sa,sak->k", visits(world, pi), pi, features(world))


def fit(world, target, pull):
    """Reward weights psi. The gradient is 'porter's counts minus mine', with a small pull towards 0."""
    x = features(world)

    def loss(psi):
        v, pi = soft(world, x @ psi)
        return v[world.start] - psi @ target + pull / 2 * psi @ psi, counts(world, pi) - target + pull * psi
    return minimize(loss, np.zeros(5), jac=True, method="L-BFGS-B", options=dict(maxiter=2000, ftol=1e-15, gtol=1e-9)).x


if __name__ == "__main__":
    x, mean = np.array([0.0, 1.0, 2.0]), 0.5
    psi = 0.0
    print("three routes with 0, 1 and 2 muddy places; the porter's average is 0.5")
    for k in range(4):
        p = shares(psi, x)
        print(f"  weight {psi:7.3f}  shares {np.round(p, 3)}  average {p @ x:.3f}  porter minus mine {mean - p @ x:+.3f}")
        psi += mean - p @ x
    psi = brentq(lambda w: shares(w, x) @ x - mean, -9, 9)
    print(f"  at the end: weight {psi:.3f}, shares {np.round(shares(psi, x), 3)}, entropy {entropy(shares(psi, x)):.3f}")
    print(f"  shares 0.7, 0.1, 0.2 have the same average and entropy {entropy([0.7, 0.1, 0.2]):.3f}")

    old, changed = MountainPath(), MountainPath(CHANGED)
    true = np.array([-1, -2, -6, 20, -40.0])
    strays = soft(old, features(old) @ true)[1]
    faultless = best(old)[2]
    print("weights found on the old path      " + "".join(f"{n:>9}" for n in NAMES) + "   hut old, true value on the changed path")

    def row(name, psi):
        a, b = best(old, features(old) @ psi)[2], best(changed, features(changed) @ psi)[2]
        print(f"{name:35}" + "".join(f"{w:9.2f}" for w in psi) + f"   {outcome(old, a)[0]:.4f}   {value(changed, b)[changed.start]:7.2f}")
    row("true", true)
    row("porter who sometimes strays", fit(old, counts(old, strays), 0.0))
    for pull in (1e-3, 1e-4):
        row(f"faultless porter, pull {pull:g}", fit(old, counts(old, faultless), pull))
    print(f"the straying porter reaches the hut with chance {outcome(old, strays)[0]:.3f}")
