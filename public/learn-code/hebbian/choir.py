"""The choir: twelve voices heard by a new singer. Every number is invented.

Voices (inputs x_i, notes per bar, never below 0):
  altos   0-3   mean 2, SD 1, correlation .6 among them
  tenors  4-7   mean 2, SD 1, correlation .3 among them (and `cross` with each alto)
  soloist 8     mean 2, SD 1.5, on her own
  drone   9-11  mean 6, SD 0.3, each on its own (organ pipes: loud and steady)
The new singer sings y = w . x (a linear rate neuron).

Songs (for the sliding-threshold rule): four songs, each sung loudly by a different set of voices.
"""
import numpy as np

N_IN = 12
ALTO, TENOR, SOLO, DRONE = list(range(0, 4)), list(range(4, 8)), [8], [9, 10, 11]
GROUPS = {'altos': ALTO, 'tenors': TENOR, 'soloist': SOLO, 'drone': DRONE}


def world(rho_alto=0.6, rho_tenor=0.3, cross=0.0):
    """Mean vector mu_x and covariance C_x of the voices before clipping at 0."""
    mu = np.array([2.0] * 8 + [2.0] + [6.0] * 3)
    sd = np.array([1.0] * 8 + [1.5] + [0.3] * 3)
    R = np.eye(N_IN)
    for g, r in ((ALTO, rho_alto), (TENOR, rho_tenor)):
        for i in g:
            for j in g:
                if i != j:
                    R[i, j] = r
    for i in ALTO:
        for j in TENOR:
            R[i, j] = R[j, i] = cross
    return mu, R * np.outer(sd, sd)


def bars(rng, n, mu, C):
    """n bars of the twelve voices: correlated Gaussian notes per bar, clipped at 0."""
    L = np.linalg.cholesky(C)
    return np.maximum(mu + rng.standard_normal((n, N_IN)) @ L.T, 0.0)


def truth(mu, C, n=400000, seed=999):
    """Moments of the clipped voices from a long sample: second moment Q_x, covariance C_x,
    their top eigenvectors (signs chosen to sum positive) and eigenvalues (largest first)."""
    X = bars(np.random.default_rng(seed), n, mu, C)
    Q = X.T @ X / n
    Cs = np.cov(X.T)
    out = {}
    for name, M in (('Q', Q), ('C', Cs)):
        val, vec = np.linalg.eigh(M)
        u = vec[:, -1] * np.sign(vec[:, -1].sum())
        out[name] = dict(u1=u, eig=val[::-1])
    out['mean'] = X.mean(0)
    return out


SONGS = np.full((4, N_IN), 0.5)
SONGS[0, [0, 1, 2, 3, 8]] += 3
SONGS[1, [4, 5, 6, 7, 8]] += 3
SONGS[2, [0, 1, 4, 5, 9]] += 3
SONGS[3, [2, 3, 6, 7, 10]] += 3


def song_bars(rng, n, noise=0.3):
    """n bars, each one of the four songs at random, with noise; returns (bars, song numbers)."""
    k = rng.integers(0, 4, n)
    return np.maximum(SONGS[k] + noise * rng.standard_normal((n, N_IN)), 0.0), k


def selectivity(w):
    """1 - mean response to the other three songs / response to the best song (responses >= 0)."""
    r = np.maximum(SONGS @ w, 0.0)
    if r.max() <= 0:
        return 0.0, r
    return float(1 - (r.sum() - r.max()) / (3 * r.max())), r
