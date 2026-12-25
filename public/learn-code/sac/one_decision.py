"""One decision, an amount of salt a in [-1, 1]. The actor's step, two humps, two critics.

    python one_decision.py            # about half a minute
    python one_decision.py 200        # 200 data sets instead of 2,000
"""
import os
os.environ.setdefault("OMP_NUM_THREADS", "1")
import math
import sys

import numpy as np

from squashed_gaussian import LOG_2PI, log_pi, log_slope, over_u

GRID = np.linspace(-1, 1, 401)
STEP = GRID[1] - GRID[0]
taste = lambda a: 1 - 2 * (a - 0.3) ** 2
humps = lambda a: np.exp(-((a - 0.6) / 0.2) ** 2) + 0.9 * np.exp(-((a + 0.6) / 0.2) ** 2)


# ---------------------------------------------------------------- the actor's step
def pulls(xi, m, sigma, tau):
    """Slope of Q(a) - tau log pi(a) for m and for log sigma, through the draw a = tanh(m + sigma xi)."""
    u = m + sigma * xi
    a = np.tanh(u)
    through = (1 - a * a) * -4 * (a - 0.3) - 2 * tau * a          # d/du of taste(tanh u) + tau log(1 - tanh^2 u)
    return through, sigma * xi * through + tau                    # + tau: the entropy asks for more spread


def soft_score(m, sigma, tau, q=taste):
    return over_u(lambda u: q(np.tanh(u)) - tau * log_pi(u, m, sigma), m, sigma, 4001)


def actor_step():
    m, sigma, tau, h = 0.2, 0.5, 0.2, 1e-4
    exact = ((soft_score(m + h, sigma, tau) - soft_score(m - h, sigma, tau)) / (2 * h),
             (soft_score(m, sigma * math.exp(h), tau) - soft_score(m, sigma * math.exp(-h), tau)) / (2 * h))
    xi = np.random.default_rng(0).normal(size=2_000_000)
    print("the actor's step: m 0.2, sigma 0.5, temperature 0.2")
    print("  one draw, xi = 1: pull on m {:.3f}, on log sigma {:.3f}".format(*pulls(1.0, m, sigma, tau)))
    print("  mean of 2,000,000 draws: {:.3f}, {:.3f}".format(*(p.mean() for p in pulls(xi, m, sigma, tau))))
    print("  exact, by moving m and log sigma: {:.3f}, {:.3f}".format(*exact))
    print("  spread of one estimate of the pull on m[0], with n action numbers")
    rng, base = np.random.default_rng(1), soft_score(m, sigma, tau)
    for n in (1, 4, 16):
        xi = rng.normal(size=(200_000, n))
        u = m + sigma * xi
        total = (taste(np.tanh(u)) - tau * log_pi(u, m, sigma)).sum(1)
        print(f"    n = {n:2d}: score {((total - n * base) * xi[:, 0] / sigma).std():.2f}, through the draw {pulls(xi[:, 0], m, sigma, tau)[0].std():.2f}")


# ---------------------------------------------------------------- two humps
def climb_humps(tau, m, sigma, steps=4000, step=0.02):
    """Exact gradient steps on m and log sigma."""
    z = np.linspace(-6, 6, 1201)
    w = np.exp(-0.5 * z * z) / math.sqrt(2 * math.pi) * (z[1] - z[0])
    d = lambda a: -2 * (a - 0.6) / 0.04 * np.exp(-((a - 0.6) / 0.2) ** 2) - 1.8 * (a + 0.6) / 0.04 * np.exp(-((a + 0.6) / 0.2) ** 2)
    log_sigma = math.log(sigma)
    for _ in range(steps):
        s = math.exp(log_sigma)
        a = np.tanh(m + s * z)
        g = (1 - a * a) * d(a) - 2 * tau * a
        m, log_sigma = m + step * (w * g).sum(), log_sigma + step * ((w * s * z * g).sum() + tau)
    return m, math.exp(log_sigma)


def two_humps():
    print("\ntwo humps: the best free policy and what a Gaussian stand-in reaches from three starts")
    a = np.linspace(-1, 1, 200_001)
    for tau in (0.1, 0.2, 0.4):
        p = np.exp((humps(a) - 1) / tau)
        free, right = 1 + tau * math.log(np.trapezoid(p, a)), np.trapezoid(p * (a > 0), a) / np.trapezoid(p, a)
        ends = [climb_humps(tau, *start) for start in ((0.7, 0.2), (-0.7, 0.2), (0.0, 1.0))]
        print(f"  temperature {tau}: free {free:.3f} ({right:.0%} on the right hump);  " +
              ";  ".join(f"centre {math.tanh(m):.2f} sigma {s:.2f} score {soft_score(m, s, tau, humps):.3f}" for m, s in ends))


# ---------------------------------------------------------------- two critics
def critic(rng, a, y, units=30):
    """A smooth curve through the answers: random tanh units, only their weights are fitted."""
    w, b = rng.normal(0, 4, units), rng.uniform(-4, 4, units)
    layer = lambda x: np.tanh(np.outer(x, w) + b)
    f = layer(a)
    return layer(GRID) @ np.linalg.solve(f.T @ f + 0.1 * np.eye(units), f.T @ y)


def two_critics(sets):
    truth = taste(GRID)
    print(f"\ntwo critics: 30 answers, {sets:,} data sets. Mean of (value used - truth)")
    print("answers         temperature   one critic   smaller in target   smaller in both   true taste: actor on first, on smaller")
    for name, shared, noise in (("shared", True, 1), ("own", False, 1), ("shared, exact", True, 0)):
        rng, taus = np.random.default_rng(5), (0, 0.1, 0.3, 1)
        rows, even, alike = {t: [] for t in taus}, [], []
        for _ in range(sets):
            fits = []
            for i in range(2):
                if i == 0 or not shared:
                    a = rng.uniform(-1, 1, 30)
                    y = taste(a) + noise * rng.normal(size=30)
                fits.append(critic(rng, a, y))
            q1, low = fits[0], np.minimum(*fits)
            even.append([(q1 - truth).mean(), (low - truth).mean()])
            alike.append(np.corrcoef(fits[0] - truth, fits[1] - truth)[0, 1])
            for t in taus:
                pi = []
                for f in (q1, low):
                    p = (np.arange(len(GRID)) == f.argmax()).astype(float) if t == 0 else np.exp((f - f.max()) / t)
                    pi.append(p / p.sum())
                rows[t].append([pi[0] @ (q1 - truth), pi[0] @ (low - truth), pi[1] @ (low - truth), pi[0] @ truth, pi[1] @ truth])
        for t in taus:
            r = np.array(rows[t])
            print(f"{name:14s}  {t:11g}   " + "{:10.2f}   {:17.2f}   {:15.2f}   {:25.2f}, {:.2f}".format(*r.mean(0))
                  + f"   (standard error at most {(r[:, :3].std(0) / sets**0.5).max():.3f})")
        print(f"{'':14s}  even random amount: one critic {np.mean(even, 0)[0]:.2f}, smaller {np.mean(even, 0)[1]:.2f}; "
              f"correlation of the two errors along the amounts {np.mean(alike):.2f}")


if __name__ == "__main__":
    actor_step()
    two_humps()
    two_critics(int(sys.argv[1]) if len(sys.argv) > 1 else 2000)
