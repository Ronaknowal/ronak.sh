"""Ways to start on a new dataset. A logbook has one row per past dataset and one column per setting; lower is better."""
from math import comb
import numpy as np
from worlds import SETTINGS, LIBRARY

M = len(SETTINGS)
GAP = (SETTINGS[:, None] - SETTINGS[None]) ** 2
def smooth(a, b): return np.exp(-0.5 * (GAP[..., 0] / a ** 2 + GAP[..., 1] / b ** 2))


def follow(order, cv, fresh):
    """After each try, keep the setting with the lowest cross-validated error; report its error on fresh rows."""
    best, out = order[0], []
    for j in order:
        if cv[j] < cv[best]: best = j
        out.append(fresh[best])
    return np.array(out)


def exact_random(cv, fresh, tries=16):
    """Mean error of the setting kept after 1 .. tries random tries, over all orders; equal scores share their place."""
    place, means = cv.argsort(kind="stable"), np.zeros(tries)
    for t in range(1, tries + 1):
        share = np.array([comb(M - 1 - r, t - 1) / comb(M, t) for r in range(M)])  # the setting in place r is the best of t
        means[t - 1] = sum(share[cv[place] == v].sum() * fresh[place][cv[place] == v].mean() for v in np.unique(cv))
    return means


def portfolio(log, size):
    """Greedy list: always add the setting that lowers the mean of the row minima most."""
    chosen, best = [], np.full(len(log), np.inf)
    while len(chosen) < size:
        value = np.minimum(best[:, None], log).mean(0)
        value[chosen] = np.inf
        chosen.append(int(value.argmin()))
        best = np.minimum(best, log[:, chosen[-1]])
    return chosen


def expected_gain(mean, spread, best):
    from scipy.stats import norm
    z = (best - mean) / spread
    return (best - mean) * norm.cdf(z) + spread * norm.pdf(z)


class PastTable:
    """Expected errors of untried settings, from the column means and the covariance of the logbook."""
    def __init__(self, log, measured=True, noise=0.012):
        self.m, self.noise = log.mean(0), noise ** 2
        rest = log - self.m
        S = rest.T @ rest / max(len(log) - 1, 1)
        plain = np.diag(S).mean() * smooth(1, 1)
        self.S = 0.9 * S + 0.1 * plain if measured else plain  # plain: neighbours move together, nothing else

    def update(self, tried, errors):
        S, A = self.S, self.S[np.ix_(tried, tried)] + self.noise * np.eye(len(tried))
        weight = np.linalg.solve(A, S[tried]).T
        mean = self.m + weight @ (errors - self.m[tried])
        return mean, np.sqrt(np.maximum(np.diag(S) - (weight * S[:, tried]).sum(1), 1e-12))

    def order(self, cv, tries):
        tried = [int(self.m.argmin())]
        while len(tried) < tries:
            mean, spread = self.update(tried, cv[tried])
            gain = expected_gain(mean, spread, mean[tried].min())
            gain[tried] = -np.inf
            tried.append(int(gain.argmax()))
        return tried


WIDTHS = [(a, b) for a in (0.5, 1, 2, 4) for b in (0.5, 1, 2, 4)]
KERNELS = np.stack([smooth(a, b) for a, b in WIDTHS])
PENALTY = np.array([0.25 * (np.log(np.array(w) / 1.4) ** 2).sum() for w in WIDTHS])


def search_from(starts, cv, tries):
    """Bayesian optimisation without a past: a smooth Gaussian process and expected improvement.
    `starts` holds several first lists of equal length; each is continued on its own."""
    tried = np.array(starts)
    lists = np.arange(len(tried))
    while tried.shape[1] < tries:
        n = tried.shape[1]
        y = cv[tried]; middle = y.mean(1, keepdims=True); size = y.std(1, keepdims=True) + 1e-6
        z = (y - middle) / size
        K = KERNELS[:, tried[:, :, None], tried[:, None, :]]
        A = np.stack([K + noise * np.eye(n) for noise in (0.01, 0.1)], 1).reshape(-1, len(tried), n, n)
        alpha = np.linalg.solve(A, np.broadcast_to(z, A.shape[:-1])[..., None])[..., 0]
        height = np.maximum((alpha * z).mean(-1), 1e-6)
        fit = -0.5 * n * np.log(height) - 0.5 * np.linalg.slogdet(A)[1] - np.repeat(PENALTY, 2)[:, None]
        pick = fit.argmax(0)
        A, alpha, height = A[pick, lists], alpha[pick, lists], height[pick, lists][:, None]
        cross = KERNELS[pick // 2][lists[:, None], :, tried]  # lists x tries x settings
        mean = (alpha[..., None] * cross).sum(1)
        spread = np.sqrt(np.maximum(height * (1 - (cross * np.linalg.solve(A, cross)).sum(1)), 1e-12))
        gain = expected_gain(mean, spread, z.min(1, keepdims=True))
        np.put_along_axis(gain, tried, -np.inf, 1)
        tried = np.c_[tried, gain.argmax(1)]
    return tried[:, :tries]


def by_distance(looks, look):
    """Past datasets, the most similar first (each number of the look counted in its own spread)."""
    return (((looks - look) / (looks.std(0) + 1e-9)) ** 2).sum(1).argsort()


def best_of(log, rows, tries):
    """The best settings of these past datasets, in this order, without repeats."""
    order = list(dict.fromkeys(int(j) for j in log[rows].argmin(1)))
    return (order + [j for j in portfolio(log, tries) if j not in order])[:tries]


def all_starts(log, looks, cv, fresh, look, rng, tries=16, draws=200, restarts=10):
    """Regret (error minus the lowest of the 72) after 1 ... `tries` tries, for every way to start."""
    many = lambda lists: np.mean([follow(o, cv, fresh) for o in lists], 0)
    others = np.delete(np.arange(M), LIBRARY)
    mean = log.mean(0); good = mean.argsort()[:12]; greedy = portfolio(log, tries); near = by_distance(looks, look)
    first = lambda j: [[j] + list(rng.choice(np.delete(np.arange(M), j), 2, False)) for _ in range(restarts)]
    out = {
        "random": many([rng.permutation(M)[:tries] for _ in range(draws)]),
        "library default": many([[LIBRARY] * tries]),
        "library, then random": many([[LIBRARY] + list(rng.permutation(others)[:tries - 1]) for _ in range(draws)]),
        "random among the 12 best": many([(list(rng.permutation(good)) + [int(j) for j in mean.argsort()[12:]])[:tries] for _ in range(draws)]),
        "best single": many([[greedy[0]] * tries]),
        "best singles in order": many([mean.argsort()[:tries]]),
        "search from scratch": many(search_from(first(LIBRARY), cv, tries)),
        "search from the best single": many(search_from(first(greedy[0]), cv, tries)),
        "portfolio": many([greedy]),
        "portfolio of 4, then search": many(search_from([greedy[:4]], cv, tries)),
        "past table": many([PastTable(log).order(cv, tries)]),
        "past average, smooth spread": many([PastTable(log, measured=False).order(cv, tries)]),
        "nearest datasets": many([best_of(log, near, tries)]),
        "list of the ten nearest": many([portfolio(log[near[:10]], tries)]),
        "random past datasets": many([best_of(log, rng.permutation(len(log)), tries) for _ in range(20)]),
        "all 72": np.full(tries, fresh[cv.argmin()]),
    }
    return {name: value - fresh.min() for name, value in out.items()}
