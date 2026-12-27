"""The lantern and the ring of light meters: a population code in numpy.

N meters face directions xi_i around a ring. A lantern stands at direction xi.
Meter i counts clicks K_i in a window of dt seconds; its mean rate is
    R_i(xi) = R0 + Rmax_i * exp(nu * (cos(xi - xi_i) - 1))        clicks per second
with R0 = 2, Rmax = 40 and nu = 1 unless a run says otherwise (all invented numbers).

Noise, three kinds:
    own  : the counts are Poisson given the rate, independently for every meter
    mist : one gain G per trial multiplies every rate (log G normal, SD sig_mist, mean of G = 1)
    sway : the pole turns by an angle drawn from N(0, sig_sway) on each trial; every meter
           sees the lantern at xi + that angle

Readouts, each named after what it computes:
    brightest   facing direction of the meter with most clicks (ties: a random one of them)
    vector sum  angle of sum_i (K_i - R0*dt) * exp(1j*xi_i)
    likelihood  peak, over 720 directions, of sum_i K_i log R_i - dt sum_i R_i
                (independent Poisson counts, tuning known, gain 1, no sway)
    fitted line least squares from the counts to (cos xi, sin xi) on past trials,
                ridge strength chosen on a quarter of those trials held out
    fixed guess always the same direction
"""
import numpy as np

DEG = np.pi / 180.0
GRID = np.linspace(-np.pi, np.pi, 720, endpoint=False)
R0, RMAX = 2.0, 40.0
RIDGES = (1e-3, 1e-2, 1e-1, 1.0, 10.0, 100.0, 1e3, 1e4, 1e5, 1e6, 1e7, 1e8)
CHUNK = 4000


def wrap(x):
    return (x + np.pi) % (2 * np.pi) - np.pi


def faces(N, uneven=0.0):
    """Facing directions at even quantiles of a density proportional to 1 + uneven*cos(phi)."""
    q = (np.arange(N) + 0.5) / N
    if uneven == 0.0:
        return wrap(2 * np.pi * q - np.pi)
    x = np.linspace(-np.pi, np.pi, 20001)
    cdf = (x + np.pi + uneven * np.sin(x)) / (2 * np.pi)
    return np.interp(q, cdf, x)


def density(phi, uneven):
    return 1.0 + uneven * np.cos(phi)


class Ring:
    def __init__(self, phi, nu=1.0, peaks=None):
        self.phi = np.asarray(phi, float)
        self.nu = nu
        self.peaks = np.full(len(self.phi), RMAX) if peaks is None else np.asarray(peaks, float)

    def rates(self, xi):
        d = np.subtract.outer(np.atleast_1d(xi), self.phi)
        return R0 + self.peaks * np.exp(self.nu * (np.cos(d) - 1.0))

    def slopes(self, xi):
        d = np.subtract.outer(np.atleast_1d(xi), self.phi)
        return -self.peaks * self.nu * np.sin(d) * np.exp(self.nu * (np.cos(d) - 1.0))

    def J(self, xi, dt):
        """Fisher information (rad^-2) of independent Poisson counts in a window of dt seconds."""
        xi = np.atleast_1d(xi)
        return np.concatenate([dt * np.sum(self.slopes(xi[a:a + CHUNK]) ** 2 / self.rates(xi[a:a + CHUNK]), axis=-1)
                               for a in range(0, len(xi), CHUNK)])

    def counts(self, xi, dt, rng, noise="own", sig_mist=0.3, sig_sway=3 * DEG, give=False):
        m = len(xi)
        turn = rng.normal(0.0, sig_sway, m) if noise == "sway" else np.zeros(m)
        gain = np.exp(rng.normal(-sig_mist ** 2 / 2, sig_mist, m)) if noise == "mist" else np.ones(m)
        out = np.empty((m, len(self.phi)), dtype=np.int32)
        for a in range(0, m, CHUNK):
            b = min(m, a + CHUNK)
            out[a:b] = rng.poisson(self.rates(xi[a:b] + turn[a:b]) * gain[a:b, None] * dt)
        return (out, turn, gain) if give else out

    # ------------------------------------------------------------- readouts
    def brightest(self, K, rng=None):
        if rng is None:                       # ties: the first meter in the list
            return self.phi[np.argmax(K, axis=1)]
        ties = (K == K.max(axis=1, keepdims=True))
        return self.phi[np.argmax(ties * rng.random(K.shape), axis=1)]

    def _loglik(self, K, dt, gain=None):
        F = self.rates(GRID) * dt
        out = np.empty((len(K), len(GRID)))
        for a in range(0, len(K), CHUNK):
            k = K[a:a + CHUNK].astype(float)
            if gain is None:
                out[a:a + CHUNK] = k @ np.log(F).T - F.sum(1)[None, :]
            elif isinstance(gain, str):               # best shared gain for each candidate direction
                G = k.sum(1)[:, None] / F.sum(1)[None, :]
                out[a:a + CHUNK] = k @ np.log(F).T + k.sum(1)[:, None] * np.log(np.maximum(G, 1e-300)) - G * F.sum(1)[None, :]
            else:                             # the trial's true gain (a limit)
                g = gain[a:a + CHUNK][:, None]
                out[a:a + CHUNK] = k @ np.log(F).T - g * F.sum(1)[None, :]
        return out

    def likelihood(self, K, dt, gain=None):
        return np.concatenate([GRID[np.argmax(self._loglik(K[a:a + CHUNK], dt, None if gain is None else (gain if isinstance(gain, str) else gain[a:a + CHUNK])), axis=1)]
                               for a in range(0, len(K), CHUNK)])

    def posterior_mean(self, K, dt):
        res = []
        for a in range(0, len(K), CHUNK):
            L = self._loglik(K[a:a + CHUNK], dt)
            p = np.exp(L - L.max(axis=1, keepdims=True))
            res.append(np.angle(p @ np.exp(1j * GRID)))
        return np.concatenate(res)


def vector_sum(K, phi, dt, weights=None):
    unit = np.exp(1j * phi) * (1.0 if weights is None else weights)
    return np.concatenate([np.angle((K[a:a + CHUNK] - R0 * dt) @ unit) for a in range(0, len(K), CHUNK)])


class FittedLine:
    """Least squares from counts to (cos xi, sin xi), ridge on the weights (not the intercept)."""

    def fit(self, K, xi, rng):
        m = len(xi)
        idx = rng.permutation(m)
        tr, va = idx[: int(0.75 * m)], idx[int(0.75 * m):]
        scores = []
        for r in RIDGES:
            W = self._solve(K[tr], xi[tr], r)
            scores.append(float(np.sqrt(np.mean(wrap(self._pred(K[va], W) - xi[va]) ** 2))))
        self.ridge = RIDGES[int(np.argmin(scores))]
        self.scores = scores
        self.W = self._solve(K, xi, self.ridge)
        return self

    @staticmethod
    def _X(K):
        return np.hstack([np.ones((len(K), 1)), K.astype(float)])

    def _solve(self, K, xi, r):
        X = self._X(K)
        Y = np.stack([np.cos(xi), np.sin(xi)], 1)
        A = X.T @ X + r * np.eye(X.shape[1])
        A[0, 0] -= r
        return np.linalg.solve(A, X.T @ Y)

    def _pred(self, K, W):
        Y = self._X(K) @ W
        return np.arctan2(Y[:, 1], Y[:, 0])

    def predict(self, K):
        return np.concatenate([self._pred(K[a:a + CHUNK], self.W) for a in range(0, len(K), CHUNK)])


def err_deg(est, xi):
    return np.abs(wrap(est - xi)) / DEG


def score(e):
    return {"rms": float(np.sqrt(np.mean(e ** 2))), "median": float(np.median(e)),
            "big": float(np.mean(e > 45.0)), "mean": float(np.mean(e))}


def bias_deg(est, xi0):
    return float(np.degrees(np.angle(np.mean(np.exp(1j * wrap(est - xi0))))))
