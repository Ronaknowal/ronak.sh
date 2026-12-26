"""Ways to fill the unseen squares of a festival without a network.

this festival alone      nearest
told the joining rule    told_sum, told_rules (a sampler; needs the list of possible rules, the ranges and the noise)
learned from past grids  one_bell, bells (a mixture of bell shapes), look_up (past grids turned every allowed way)

grids are [n, 4, 4] timed minutes, masks [n, 4, 4] True where a square was timed.
"""
import itertools
import numpy as np
from festival import NOISE, part_range

ROW, COL = np.arange(16) // 4, np.arange(16) % 4


def always(grids, masks, value=10.0):
    return np.full_like(grids, value)


def nearest(grids, masks):
    """Average of the seen squares that share a piece with the asked one; if there is none, of all seen squares."""
    v = grids * masks
    total = v.sum(2)[:, :, None] + v.sum(1)[:, None, :]
    count = masks.sum(2)[:, :, None] + masks.sum(1)[:, None, :]
    everything = (v.sum((1, 2)) / masks.sum((1, 2)))[:, None, None]
    return np.where(count > 0, total / np.maximum(count, 1), everything)


# ------------------------------------------------------------------ bell shapes

def fill(mixture, grids, masks):
    """Expected minutes of all squares given the seen ones, under a mixture of bell shapes.
    mixture: list of (weight, mean[16], covariance[16, 16]). Also returns the weight each bell gets per festival."""
    n = len(grids)
    v, m = grids.reshape(n, 16), masks.reshape(n, 16)
    both = m[:, :, None] & m[:, None, :]
    unseen = np.zeros((n, 16, 16))
    unseen[:, np.arange(16), np.arange(16)] = ~m
    preds, logs = [], []
    for weight, mean, cov in mixture:
        a = cov[None] * both + unseen                      # seen block of the covariance, identity elsewhere
        d = (v - mean) * m
        s = np.linalg.solve(a, d[:, :, None])[:, :, 0]     # zero on unseen squares
        preds.append(mean + s @ cov)
        logs.append(np.log(weight) - 0.5 * (d * s).sum(1) - 0.5 * np.linalg.slogdet(a)[1])
    logs = np.array(logs)
    w = np.exp(logs - logs.max(0))
    w /= w.sum(0)
    return (w[:, :, None] * np.array(preds)).sum(0).reshape(n, 4, 4), w.T


def sum_bell(part_variance=16 / 3, mean=10.0):
    """Told the sum: two squares vary together by the variance of the part they share. Parts U(1, 9): 64/12."""
    cov = part_variance * ((ROW[:, None] == ROW).astype(float) + (COL[:, None] == COL)) + NOISE ** 2 * np.eye(16)
    return [(1.0, np.full(16, mean), cov)]


def told_sum(grids, masks):
    return fill(sum_bell(), grids, masks)[0]


def one_bell(past):
    """One bell counted from complete past grids: the average, and how squares vary together when they are
    the same square, share a row, share a column, or share nothing. Not told any rule."""
    mean = past.mean()
    d = past - mean
    same = (d ** 2).mean()
    row = ((d.sum(2) ** 2).mean() - 4 * same) / 12
    col = ((d.sum(1) ** 2).mean() - 4 * same) / 12
    rest = ((d.sum((1, 2)) ** 2).mean() - 16 * same - 48 * row - 48 * col) / 144
    sr, sc = ROW[:, None] == ROW, COL[:, None] == COL
    return [(1.0, np.full(16, mean), np.where(sr & sc, same, np.where(sr, row, np.where(sc, col, rest))))]


TURNS = np.array([t for rp in itertools.permutations(range(4)) for cp in itertools.permutations(range(4))
                  for g in [np.arange(16).reshape(4, 4)[list(rp)][:, list(cp)]] for t in (g.ravel(), g.T.ravel())])   # 1152 x 16


def turned(rng, grids, copies):
    """Each grid `copies` times, rows reordered, columns reordered, and rows exchanged with columns half of the time."""
    flat = grids.reshape(len(grids), 16)
    pick = rng.integers(len(TURNS), size=(copies, len(flat)))
    return np.concatenate([np.take_along_axis(flat, TURNS[p], 1) for p in pick])


def log_density(mixture, x):
    """Log density of each row of x under the mixture, and per bell. The large products run in single precision."""
    x = x.astype(np.float32)
    per = []
    for weight, mean, cov in mixture:
        chol = np.linalg.cholesky(cov)
        z = (x - mean.astype(np.float32)) @ np.linalg.inv(chol).T.astype(np.float32)
        per.append(np.log(weight) - 0.5 * np.einsum("ij,ij->i", z, z).astype(float) - np.log(np.diag(chol)).sum() - 8 * np.log(2 * np.pi))
    per = np.array(per)
    top = per.max(0)
    return top + np.log(np.exp(per - top).sum(0)), per


def fit_bells(rng, x, k, rounds=40):
    """A mixture of k bell shapes fitted to the rows of x by expectation-maximisation, from one random start."""
    x = x.astype(np.float32)
    share = rng.dirichlet(np.full(k, 0.3), size=len(x)).astype(np.float32)
    for _ in range(rounds):
        mixture = []
        for j in range(k):
            w = share[:, j]
            total = float(w.sum()) + 1e-9
            mean = (w @ x) / total
            d = x - mean
            mixture.append((total / len(x), mean.astype(float), ((d.T * w) @ d).astype(float) / total + 1e-3 * np.eye(16)))
        total_log, per = log_density(mixture, x)
        share = np.exp(per - total_log).T.astype(np.float32)
    return mixture


def bells(past, seed, sizes=(2, 8, 32, 64), copies=8, held=400):
    """Mixtures of bells fitted to turned copies of the past grids, except `held` of them. Those choose the size.
    Returns the chosen mixture, its size, and the held-back log density for every size."""
    rng = np.random.default_rng([seed, 11])
    train, check = turned(rng, past[:-held], copies), turned(rng, past[-held:], copies)
    fits, score = {}, {}
    for k in sizes:
        fits[k] = fit_bells(rng, train, k)
        score[k] = float(log_density(fits[k], check)[0].mean())
    chosen = max(sizes, key=lambda k: score[k])
    return fits[chosen], chosen, score, fits


# ------------------------------------------------------------------ looking up past festivals

def look_up(past, grids, masks, widths):
    """Every past grid, turned in all 1,152 allowed ways, votes for the unseen squares. Its vote weighs
    exp(-(squared distance on the seen squares) / (2 width^2)). One answer per width: [len(widths), n, 4, 4]."""
    p = past.reshape(len(past), 16).astype(np.float32)
    p2 = p ** 2
    out = np.zeros((len(widths), len(grids), 16))
    for t in range(len(grids)):
        y, m = grids[t].ravel().astype(np.float32), masks[t].ravel().astype(np.float32)
        mq = m[TURNS]                                  # 1152 x 16: which past squares meet a seen square
        yq = y[TURNS] * mq
        d = p2 @ mq.T - 2 * (p @ yq.T) + (yq * yq).sum(1)[None]
        d -= d.min()
        for k, width in enumerate(widths):
            w = np.exp(-d / np.float32(2 * width * width))
            votes = w.T @ p                            # 1152 x 16, in the squares of the turned past grid
            out[k, t] = np.bincount(TURNS.ravel(), weights=votes.ravel(), minlength=16) / w.sum(dtype=float)
    return out.reshape(len(widths), len(grids), 4, 4)


# ------------------------------------------------------------------ told the possible rules

def told_rules(grids, masks, rng, shares, sweeps=70, burn=35, points=73):
    """Told: the list of possible rules, the range of the part times under each, and the timing noise.
    For each rule it draws part times that fit the seen squares (Gibbs sampling on a grid of `points` values,
    hot at first), averages the grids they give, and weighs the rules by their best fit found.
    A sampler: good, not exact."""
    n = len(grids)
    means, fits = [], []
    for share in shares:
        low, high = (float(v) for v in part_range(share))
        axis = np.linspace(low, high, points)
        clear, build = rng.uniform(low, high, (n, 4)), rng.uniform(low, high, (n, 4))
        total, best = 0, np.full(n, np.inf)

        def redraw(other, y, m, heat):
            g = np.maximum(axis[None, None], other[:, :, None]) + share * np.minimum(axis[None, None], other[:, :, None])
            w = m / (2 * (NOISE * heat) ** 2)
            cost = (g ** 2).transpose(0, 2, 1) @ w - 2 * g.transpose(0, 2, 1) @ (w * y)
            return axis[(-cost + rng.gumbel(size=cost.shape)).argmax(1)] + (axis[1] - axis[0]) * (rng.random((n, 4)) - 0.5)

        for s in range(sweeps):
            heat = max(1.0, 12 * (1 - s / (burn * 0.7)))
            clear = redraw(build, grids.transpose(0, 2, 1), masks.transpose(0, 2, 1), heat)
            build = redraw(clear, grids, masks, heat)
            if s >= burn:
                g = np.maximum(clear[:, :, None], build[:, None, :]) + share * np.minimum(clear[:, :, None], build[:, None, :])
                total = total + g
                best = np.minimum(best, ((g - grids) ** 2 * masks).sum((1, 2)))
        means.append(total / (sweeps - burn))
        fits.append(best)
    fits = np.array(fits)
    w = np.exp(-(fits - fits.min(0)) / (2 * NOISE ** 2))
    w /= w.sum(0)
    return (w[:, :, None, None] * np.array(means)).sum(0)


# ------------------------------------------------------------------ one odd square

def set_aside(grids, masks, mixture, cut=4.0):
    """Leave each seen square out in turn and ask the bell how surprising it is, in its own spread.
    If the most surprising one is beyond `cut` spreads, fill the grid without it. Returns answers and the square set aside (-1: none)."""
    _, mean, cov = mixture[0]
    n = len(grids)
    v, m = grids.reshape(n, 16), masks.reshape(n, 16)
    keep, found = m.copy(), np.full(n, -1)
    for q in range(n):
        s = m[q]
        prec = np.linalg.inv(cov[np.ix_(s, s)])
        surprise = prec @ (v[q, s] - mean[s]) / np.sqrt(np.diag(prec))
        if np.abs(surprise).max() > cut:
            found[q] = np.flatnonzero(s)[np.abs(surprise).argmax()]
            keep[q, found[q]] = False
    return fill(mixture, grids, keep.reshape(n, 4, 4))[0], found
