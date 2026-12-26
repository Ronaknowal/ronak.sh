"""Losses written as pulls: how hard one trip pulls the advice, given its surprise u = trip - advice."""
import numpy as np
from commuters import AVERAGE, judged

# Losses with a few dials: the pull, and where the search for the dials starts. Caps and width are stored as logarithms.
FORMS = {
    'squared':          (lambda u, d: u, []),
    'judged':           (lambda u, d: np.where(u > 0, 3., -1.), []),
    'own level':        (lambda u, d: np.where(u > 0, 4 * d[0], 4 * d[0] - 4), [.7]),
    'squared + extra':  (lambda u, d: u + d[0], [1.8]),
    'rounded corner':   (lambda u, d: np.clip(1 + 4 * u / np.exp(d[0]), -1, 3), [1.4]),
    'extra + cap above': (lambda u, d: np.minimum(u, np.exp(d[1])) + d[0], [1.8, 1.6]),
    'extra + two caps': (lambda u, d: np.clip(u, -np.exp(d[1]), np.exp(d[2])) + d[0], [1.6, 1.2, .6]),
}

def rest(pull, y, back):
    """The advice at which all pulls balance. back = pull to the average. Right for pulls that never fall."""
    low, high = np.minimum(y.min(1), AVERAGE) - 25, np.maximum(y.max(1), AVERAGE) + 25
    for _ in range(36):
        mid = (low + high) / 2; up = pull(y - mid[:, None]).mean(1) > back * (mid - AVERAGE)
        low, high = np.where(up, mid, low), np.where(up, high, mid)
    return (low + high) / 2

def advice(name, dials, y):
    """dials[0] = log of the pull to the average for five trips; with k trips it counts 5/k as much."""
    f = FORMS[name][0]; return rest(lambda u: f(u, dials[1:]), y, np.exp(dials[0]) * 5 / y.shape[1])

def tune(name, y, later, seed=0, tries=140, score=None, start=None):
    """Four values for the pull to the average, then random steps from the best setting; a step that helps is kept."""
    rng = np.random.default_rng(seed); score = score or (lambda d: judged(advice(name, d, y), later)[0].mean())
    first = [np.r_[l, FORMS[name][1]] for l in (-4, -3, -2, -1)] if start is None else [start]; values = [score(d) for d in first]
    best = min(values); x = first[int(np.argmin(values))]; size = .5
    for _ in range(tries):
        z = x + size * rng.normal(size=len(x)) * (rng.random(len(x)) < .7); v = score(z)
        if v < best: best, x, size = v, z, min(size * 1.4, .8)
        else: size = max(size * .95, .02)
    return x

# The next smaller form, and a value at which the new dial does nearly nothing.
SMALLER = {'own level': ('judged', lambda d: np.r_[d, .75]), 'rounded corner': ('judged', lambda d: np.r_[d, np.log(.5)]), 'squared + extra': ('squared', lambda d: np.r_[d, 0]),
           'extra + cap above': ('squared + extra', lambda d: np.r_[d, np.log(10)]), 'extra + two caps': ('extra + cap above', lambda d: np.r_[d[:2], np.log(10), d[2]])}

def tune_well(name, y, later, seed, found, first=None, score=None):
    """Three searches: the usual one, another seed, and one from the smaller form in `found`. The best on the past commuters is kept.
    One search alone sometimes missed the caps."""
    score = score or (lambda d: judged(advice(name, d, y), later)[0].mean())
    d = [tune(name, y, later, seed, score=score) if first is None else np.array(first)]
    if name in SMALLER: d += [tune(name, y, later, seed + 1000, score=score), tune(name, y, later, seed + 2000, score=score, start=SMALLER[name][1](found[SMALLER[name][0]]))]
    values = [float(score(x)) for x in d]; return d[int(np.argmin(values))], values

# The free loss: the pull at 13 surprises, straight lines between them, flat outside.
KNOTS = np.array([-12, -8, -5, -3, -1.5, -.5, .5, 1.5, 3, 5, 8, 12, 18.]); _h = 1 / np.diff(KNOTS)

def free_pull(u, p): return np.interp(u, KNOTS, p)

def walk(theta, y, step=.3, turns=60, slopes=False, back=True):
    """Training steps with the free loss, from the average trip. theta = log of the pull to the average, then 13 pulls.
    slopes=True carries d(advice)/d(theta) along: this is the slope through every training step."""
    n, k = y.shape; lam = np.exp(theta[0]) * 5 / k * back; p = theta[1:]
    a = np.full(n, AVERAGE); D = np.zeros((n, 14))
    for _ in range(turns):
        u = y - a[:, None]
        if not slopes: a = a + step * (free_pull(u, p).mean(1) - lam * (a - AVERAGE)); continue
        i = np.clip(np.searchsorted(KNOTS, u) - 1, 0, 11); w = np.clip((u - KNOTS[i]) * _h[i], 0, 1)
        steep = ((p[1:] - p[:-1]) * _h)[i] * ((w > 0) & (w < 1))
        row = (np.arange(n)[:, None] * 13 + i).ravel()
        share = np.bincount(row, 1 - w.ravel(), n * 13) + np.bincount(row + 1, w.ravel(), n * 13)
        D *= (1 - step * (steep.mean(1) + lam))[:, None]        # how the old advice matters
        D[:, 1:] += step * share.reshape(n, 13) / k             # how the numbers of the loss matter now
        D[:, 0] -= step * lam * (a - AVERAGE)
        a = a + step * ((p[i] * (1 - w) + p[i + 1] * w).mean(1) - lam * (a - AVERAGE))
    return (a, D) if slopes else a

def learn_free(y, later, start, rounds=250, rate=.05, held=0, **how):
    """Adam on the judged score of the advice at the end. held > 0: that many past commuters only choose the stopping point."""
    th = np.array(start, float); m = v = 0 * th; best = (np.inf, th); n = len(y) - held
    for t in range(1, rounds + 1):
        a, D = walk(th, y, slopes=True, **how); c, s = judged(a, later)
        g = (s[:n, None] * D[:n]).mean(0); value = (c[n:] if held else c).mean()
        if value < best[0]: best = (value, th)
        m = .9 * m + .1 * g; v = .99 * v + .01 * g * g
        th = th - rate * (1 if t < .6 * rounds else .2) * (m / (1 - .9 ** t)) / (np.sqrt(v / (1 - .99 ** t)) + 1e-8)
        th[0] = np.clip(th[0], -9, 3)
    return best[1]

def free_start(extra_dials):
    """All learned pulls begin at the tuned 'squared + extra': the same line, cut into 13 points."""
    return np.r_[extra_dials[0], KNOTS + extra_dials[1]]
