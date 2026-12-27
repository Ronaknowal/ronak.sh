"""The lantern and the ring of light meters: a population code in numpy.

N meters face directions phi_i around a ring. A lantern stands at direction theta.
Meter i counts clicks in a window of T seconds; its mean rate is
    f_i(theta) = base + peak * exp(kappa * (cos(theta - phi_i) - 1))      [clicks/s]
Noise kinds (all [choice]):
    own   : the counts are Poisson given the rate (independent across meters)
    mist  : one shared gain G per trial multiplies every rate (lognormal, sd of log = sig_g)
    sway  : the pole turns by delta ~ N(0, sig_d) per trial; every meter sees theta + delta
Readouts, named after what they compute:
    brightest   : facing direction of the meter with most clicks (ties: random among them)
    vector sum  : angle of sum_i (n_i - base*T) * exp(i phi_i)
    likelihood  : argmax over a 720-point grid of sum_i n_i log f_i - T f_i (independent Poisson,
                  tuning known, gain 1, no sway)
    fitted line : least squares from counts to (cos theta, sin theta) on past trials (ridge on a
                  validation split), angle of the prediction
    fixed guess : always the same direction (the no-model rival): mean |error| 90 deg
"""
import numpy as np

DEG = np.pi / 180.0
GRID = np.linspace(-np.pi, np.pi, 720, endpoint=False)


def wrap(x):
    return (x + np.pi) % (2 * np.pi) - np.pi


def faces(N, uneven=0.0, rng=None):
    """Facing directions. uneven=0: evenly spaced. uneven>0: density proportional to
    1 + uneven*cos(phi) (bunched towards 0), placed by the inverse distribution at even quantiles."""
    q = (np.arange(N) + 0.5) / N
    if uneven == 0.0:
        return wrap(2 * np.pi * q - np.pi)
    x = np.linspace(-np.pi, np.pi, 20001)
    cdf = (x + np.pi + uneven * (np.sin(x) - np.sin(-np.pi))) / (2 * np.pi)
    return np.interp(q, cdf, x)


def rates(theta, phi, kappa=1.0, base=2.0, peak=40.0):
    d = np.subtract.outer(theta, phi)
    return base + peak * np.exp(kappa * (np.cos(d) - 1.0))


def drates(theta, phi, kappa=1.0, base=2.0, peak=40.0):
    d = np.subtract.outer(theta, phi)
    return -peak * kappa * np.sin(d) * np.exp(kappa * (np.cos(d) - 1.0))


def fisher(theta, phi, T, **kw):
    """Fisher information about theta (rad^-2) of independent Poisson counts in a window T."""
    f = rates(theta, phi, **kw)
    fp = drates(theta, phi, **kw)
    return T * np.sum(fp ** 2 / f, axis=-1)


def simulate(theta, phi, T, rng, noise="own", sig_g=0.3, sig_d=3 * DEG, **kw):
    M = len(theta)
    th = theta.copy()
    gain = np.ones(M)
    if noise in ("sway", "both"):
        th = theta + rng.normal(0, sig_d, M)
    if noise in ("mist", "both"):
        gain = np.exp(rng.normal(-sig_g ** 2 / 2, sig_g, M))
    lam = rates(th, phi, **kw) * gain[:, None] * T
    return rng.poisson(lam)


def dec_brightest(n, phi, rng):
    mx = n.max(axis=1, keepdims=True)
    ties = (n == mx).astype(float)
    pick = np.argmax(ties * rng.random(n.shape), axis=1)
    return phi[pick]


def dec_vector(n, phi, T, base=2.0):
    w = n - base * T
    return np.angle(w @ np.exp(1j * phi))


def loglik(n, phi, T, kappa=1.0, base=2.0, peak=40.0):
    F = rates(GRID, phi, kappa, base, peak) * T          # grid x N
    return n @ np.log(F).T - F.sum(axis=1)[None, :]       # trials x grid


def dec_likelihood(n, phi, T, **kw):
    return GRID[np.argmax(loglik(n, phi, T, **kw), axis=1)]


def dec_posterior_mean(n, phi, T, **kw):
    L = loglik(n, phi, T, **kw)
    L -= L.max(axis=1, keepdims=True)
    p = np.exp(L)
    return np.angle(p @ np.exp(1j * GRID))


class FittedLine:
    def fit(self, n, theta, rng, ridges=(1e-3, 1e-2, 1e-1, 1, 10, 100, 1e3, 1e4)):
        m = len(theta)
        idx = rng.permutation(m)
        tr, va = idx[: int(0.75 * m)], idx[int(0.75 * m):]
        best = None
        for r in ridges:
            W = self._solve(n[tr], theta[tr], r)
            e = np.mean(np.abs(wrap(self._pred(n[va], W) - theta[va])))
            if best is None or e < best[0]:
                best = (e, r)
        self.ridge = best[1]
        self.W = self._solve(n, theta, self.ridge)
        return self

    @staticmethod
    def _X(n):
        return np.hstack([np.ones((len(n), 1)), n])

    def _solve(self, n, theta, r):
        X = self._X(n)
        Y = np.stack([np.cos(theta), np.sin(theta)], 1)
        A = X.T @ X + r * np.eye(X.shape[1])
        A[0, 0] -= r
        return np.linalg.solve(A, X.T @ Y)

    def _pred(self, n, W):
        Y = self._X(n) @ W
        return np.arctan2(Y[:, 1], Y[:, 0])

    def predict(self, n):
        return self._pred(n, self.W)


def errors(est, theta):
    return np.abs(wrap(est - theta)) / DEG


def summary(e):
    return dict(rms=float(np.sqrt(np.mean(e ** 2))), median=float(np.median(e)),
                big=float(np.mean(e > 45.0)), mean=float(np.mean(e)))
