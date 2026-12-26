"""Rivals without a neural network. Each is fitted on 900 past nights; 100 others choose its setting."""
import numpy as np
from van import G, condition, log_bell, log_shape, one_bell, hidden, pick_readings, rbf


def tests(rng, past):
    """Three small exams on the 100 choosing nights: 3, 10 and 20 readings."""
    out = []
    for k in (3, 10, 20):
        idx = pick_readings(rng, len(past), k)
        out.append((past, idx, np.take_along_axis(past, idx, 1)))
    return out


def exam(predict, chosen):
    return np.mean([log_shape(Y, predict(idx, y))[hidden(idx)].mean() for Y, idx, y in chosen])


def fit_kernel(P):
    """One Gaussian process: average, swing, length and noise that make the past nights most likely."""
    from scipy.optimize import minimize
    S2, first, one = P.T @ P / len(P), P.mean(0), np.ones(G)

    def loss(q):
        K = rbf(np.exp(q[0]), np.exp(q[1])) + (np.exp(2 * q[2]) + 1e-9) * np.eye(G)
        R = S2 - q[3] * (np.outer(one, first) + np.outer(first, one)) + q[3] ** 2
        return np.log(np.diag(np.linalg.cholesky(K))).sum() + 0.5 * np.trace(np.linalg.solve(K, R))
    best = min((minimize(loss, [0, l, -1.5, 0], method='Nelder-Mead', options=dict(maxiter=300))
                for l in (0, 1)), key=lambda o: o.fun).x
    K = rbf(np.exp(best[0]), np.exp(best[1])) + np.exp(2 * best[2]) * np.eye(G)
    return lambda idx, y: condition(idx, y, np.full((1, G), best[3]), K[None])


def fit_kinds(P, J, pull, rng, rounds=20):
    """J kinds of night, each with its own average and covariance (a Gaussian mixture, fitted by EM).
    Each covariance is pulled towards the common one as if by `pull` extra nights."""
    n = len(P)
    centres = P[rng.choice(n, J, replace=False)]
    for _ in range(10):
        near = ((P[:, None] - centres[None]) ** 2).sum(-1).argmin(1)
        centres = np.stack([P[near == j].mean(0) if (near == j).any() else P[rng.integers(n)] for j in range(J)])
    R = np.eye(J)[near]
    for _ in range(rounds):
        size = R.sum(0) + 1e-9
        means = R.T @ P / size[:, None]
        S = np.stack([(R[:, j, None] * (P - means[j])).T @ (P - means[j]) for j in range(J)])
        common = S.sum(0) / n
        covs = (S + pull * common) / (size + pull)[:, None, None] + 1e-4 * np.eye(G)
        L = np.linalg.cholesky(covs)
        z = np.stack([np.linalg.solve(L[j], (P - means[j]).T) for j in range(J)])
        lw = (np.log(size / n)[:, None] - 0.5 * (z ** 2).sum(1)
              - np.log(np.einsum('jii->ji', L)).sum(1)[:, None]).T
        R = np.exp(lw - np.logaddexp.reduce(lw, axis=1, keepdims=True))
    share = np.log(size / n)
    return lambda idx, y: condition(idx, y, means, covs, share)


def similar_nights(P, h, s):
    """Every past night votes, more if it agrees with the readings (width h); s is the spread around each."""
    def predict(idx, y):
        gap = ((y[:, None] - P[:, idx].transpose(1, 0, 2)) ** 2).sum(-1)
        lw = -0.5 * gap / h ** 2
        return dict(lw=lw - np.logaddexp.reduce(lw, axis=1, keepdims=True),
                    M=np.broadcast_to(P[None], (len(y),) + P.shape), C=np.broadcast_to(s * s * np.eye(G), (len(y), 1, G, G)))
    return predict


def fit_all(past, rng):
    """All rivals for one set of 1,000 past nights. Returns predictors and the chosen settings."""
    P, chosen = past[:900], tests(rng, past[900:])
    out, notes = {}, {}
    out['one kernel'] = fit_kernel(P)
    cov = np.cov(P.T)
    out['one kind'] = lambda idx, y: condition(idx, y, P.mean(0)[None], cov[None])
    grid = {}
    for J in (5, 10, 20, 40):
        for pull in (20, 80):
            f = fit_kinds(P, J, pull, np.random.default_rng([J, pull]))
            grid[J, pull] = (exam(f, chosen), f)
    best = max(grid, key=lambda g: grid[g][0])
    out['kinds'] = grid[best][1]
    notes['kinds'] = dict(chosen=best, scores={f'{a} kinds, pull {b}': round(float(v[0]), 3) for (a, b), v in grid.items()})
    settings = {}                                              # chosen separately for few, some and many readings
    for name, one_exam in zip(('few', 'some', 'many'), chosen):
        near = {h: exam(similar_nights(P, h, .4), [one_exam]) for h in (.2, .3, .5, .8, 1.2, 1.8)}
        h = max(near, key=near.get)                            # first the width of the vote, then the spread
        wide = {s: exam(similar_nights(P, h, s), [one_exam]) for s in (.2, .3, .4, .55, .7)}
        settings[name] = (h, max(wide, key=wide.get))
    out['similar nights'] = lambda idx, y: similar_nights(
        P, *settings['few' if idx.shape[1] < 7 else 'some' if idx.shape[1] < 15 else 'many'])(idx, y)
    notes['similar nights'] = settings
    m, s = P.mean(0), P.std(0)
    out['average night'] = lambda idx, y: dict(lw=np.zeros((len(y), 1)), M=np.broadcast_to(m, (len(y), 1, G)),
                                               C=np.broadcast_to(np.diag(s * s), (len(y), 1, G, G)))
    return out, notes
