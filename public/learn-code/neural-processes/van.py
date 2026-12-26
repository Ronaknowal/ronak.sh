"""The cool van: nights of 41 temperature readings, with exact answers.

A night is a list of 41 numbers, one every 15 minutes over 10 hours, stored as
degrees Celsius minus 5. A belief about a night is a dictionary:
    lw (n, J)         log weight of each of J kinds of night
    M  (n, J, 41)     the average night of each kind, after the readings
    C  (n, J, 41, 41) or (n, 1, 41, 41): how the places vary together
"""
import numpy as np

T = np.linspace(0, 10, 41)
G = len(T)
NOISE = 0.2
LIMIT, ALLOWED = 1.0, 2.0          # lost: above 6 degrees for more than 2 hours in total


def rbf(swing, length):
    return swing ** 2 * np.exp(-0.5 * ((T[:, None] - T[None]) / length) ** 2)


MOMENTS = (np.arange(200) + 0.5) / 20                         # 200 possible moments of the fault
STEPS = np.where(T[None] < MOMENTS[:, None], -1.0, 2.0)       # 4 degrees before, 7 after
WORLDS = {                                                     # average nights, covariance of one reading set
    'steady': (np.zeros((1, G)), rbf(1.5, 1.5) + NOISE ** 2 * np.eye(G)),
    'fault': (STEPS, rbf(1.0, 1.5) + NOISE ** 2 * np.eye(G)),
    'small wobble': (STEPS, rbf(0.3, 1.5) + NOISE ** 2 * np.eye(G)),
    'quick': (np.zeros((1, G)), rbf(1.5, 0.75) + NOISE ** 2 * np.eye(G)),
}


def nights(rng, n, world):
    means, cov = WORLDS[world]
    z = rng.normal(size=(n, G))
    return means[rng.integers(0, len(means), n)] + z @ np.linalg.cholesky(cov).T


def pick_readings(rng, n, k):
    """k different places for each of n nights, in random order."""
    return np.argsort(rng.random((n, G)), axis=1)[:, :k]


def condition(idx, y, means, covs, log_share=None):
    """Belief after the readings y (n, k) at places idx (n, k), for J kinds of night."""
    n, k = idx.shape
    J = len(means)
    M = np.empty((n, J, G))
    lw = np.empty((n, J))
    rows = np.arange(n)[:, None]
    shared = len(covs) == 1
    C = np.empty((n, len(covs), G, G))
    for c, K in enumerate(covs):
        kinds = slice(None) if shared else slice(c, c + 1)
        A = K[idx[:, :, None], idx[:, None, :]]
        B = K[idx]                                             # (n, k, 41)
        W = np.linalg.solve(A, B)
        C[:, c] = K - np.swapaxes(B, 1, 2) @ W
        miss = y[:, None] - means[kinds][:, idx].transpose(1, 0, 2)
        M[:, kinds] = means[kinds][None] + miss @ W
        fit = (miss * np.linalg.solve(A, np.swapaxes(miss, 1, 2)).swapaxes(1, 2)).sum(-1)
        lw[:, kinds] = -0.5 * fit - 0.5 * np.linalg.slogdet(A)[1][:, None]
    if log_share is not None:
        lw = lw + log_share
    lw -= np.logaddexp.reduce(lw, axis=1, keepdims=True)
    return dict(lw=lw, M=M, C=C)


def exact(idx, y, world):
    means, cov = WORLDS[world]
    return condition(idx, y, means, cov[None])


def spread2(b):
    return np.maximum(np.einsum('njii->nji', b['C']), 1e-6)


def one_bell(b):
    """Best single bell for each place: average and spread of the mixture."""
    w = np.exp(b['lw'])[..., None]
    m = (w * b['M']).sum(1)
    return m, np.sqrt((w * (spread2(b) + (b['M'] - m[:, None]) ** 2)).sum(1))


def log_bell(y, m, s):
    return -0.5 * ((y - m) / s) ** 2 - np.log(s) - 0.5 * np.log(2 * np.pi)


def log_shape(y, b):
    """Log score of the full shape at each place."""
    return np.logaddexp.reduce(b['lw'][..., None] + log_bell(y[:, None], b['M'], np.sqrt(spread2(b))), axis=1)


def whole_nights(rng, b, draws):
    """Draw complete nights, so that places move together."""
    n, J = b['lw'].shape
    u = rng.random((n, draws, 1))
    kind = (np.exp(b['lw']).cumsum(1)[:, None] < u).sum(-1).clip(max=J - 1)
    L = np.linalg.cholesky(b['C'] + 1e-6 * np.eye(G))
    z = rng.normal(size=(n, draws, G))
    out = np.empty((n, draws, G))
    for i in range(n):
        for j in np.unique(kind[i]):
            r = kind[i] == j
            out[i, r] = b['M'][i, j] + z[i, r] @ L[i, min(j, L.shape[1] - 1)].T
    return out


def hours_above(curves):
    return (curves > LIMIT).sum(-1) * 0.25


def lost(curves):
    return hours_above(curves) > ALLOWED


def hidden(idx):
    h = np.ones((len(idx), G), bool)
    np.put_along_axis(h, idx, False, 1)
    return h
