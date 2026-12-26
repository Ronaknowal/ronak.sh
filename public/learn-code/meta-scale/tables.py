"""The table fitter: the world of the lesson, and every rule that has a formula.

One snooker table is one task.  A reading is one push on a spring tester at
notch x in {1..6}; the ball stops y centimetres past the blue spot.

    y = pace * x + set + noise

*pace* is centimetres of run per notch, *set* is the carry the cloth's nap
gives the ball whatever the push, and the noise is the tape measure and the
roll of the ball.  A *kind* of task is a bolt of cloth: every table covered
from one bolt has that bolt's pace and set.

All numbers are invented.  The file is self-contained: NumPy only, one thread,
no data from outside.

Run `python tables.py` to print the floors, the ceiling and a worked table.
"""
import os

for _v in ('OMP_NUM_THREADS', 'OPENBLAS_NUM_THREADS', 'MKL_NUM_THREADS',
           'NUMEXPR_NUM_THREADS'):
    os.environ.setdefault(_v, '1')          # before NumPy, so BLAS obeys it

import numpy as np

NOTCHES = np.arange(1, 7, dtype=float)
GRAM = float((NOTCHES ** 2).mean())          # mean of x^2 over the six notches, 91/6
XBAR = float(NOTCHES.mean())                 # mean of x over the six notches, 7/2

# The score matrix of the typical miss.  It has no letter in the lesson:
# S is the support set in this module and a spread elsewhere.
SCORE = np.array([[GRAM, XBAR], [XBAR, 1.0]])


class Trade:
    """The range of cloths the trade sells: the family the bolts are drawn from.

    The pace is one bell.  The set is two bells, because the nap was laid up the
    table or down it, so a bolt carries the ball forward or holds it back.
    """

    def __init__(self, mu_pace=58.0, sd_pace=5.0, nap=60.0, sd_nap=6.0,
                 p_up=0.5, sigma=20.0, one_cloud=False):
        self.mu_pace, self.sd_pace = mu_pace, sd_pace
        self.nap, self.sd_nap, self.p_up = nap, sd_nap, p_up
        self.sigma = sigma
        self.one_cloud = one_cloud
        self.mu_set = (2 * p_up - 1) * nap
        self.var_pace = sd_pace ** 2
        self.var_set = sd_nap ** 2 + 4 * p_up * (1 - p_up) * nap ** 2

    # ---- what the trade is, as numbers a rule may be told
    @property
    def mu(self):
        return np.array([self.mu_pace, self.mu_set])

    @property
    def spread(self):
        return np.diag([self.var_pace, self.var_set])

    def sorts(self):
        """(mean set, share) of each sort of cloth.  One entry if one cloud."""
        if self.one_cloud:
            return ((self.mu_set, 1.0),)
        return ((self.nap, self.p_up), (-self.nap, 1 - self.p_up))

    def sort_spread(self):
        """The spread inside one sort."""
        if self.one_cloud:
            return self.spread
        return np.diag([self.var_pace, self.sd_nap ** 2])

    # ---- drawing
    def draw_bolts(self, n, rng):
        """n bolts of cloth -> array (n, 2) of (pace, set)."""
        pace = self.mu_pace + self.sd_pace * rng.standard_normal(n)
        if self.one_cloud:
            st = np.sqrt(self.var_set) * rng.standard_normal(n)
        else:
            up = rng.random(n) < self.p_up
            st = (np.where(up, self.nap, -self.nap)
                  + self.sd_nap * rng.standard_normal(n))
        return np.stack([pace, st], axis=1)

    def read(self, phi, K, rng):
        """phi (n, 2) -> notches (n, K) and stopping places (n, K).

        She pushes at K different notches, drawn without replacement from the
        six; past the sixth reading she starts the round again.
        """
        n = phi.shape[0]
        order = np.argsort(rng.random((n, 6)), axis=1) + 1.0
        reps = -(-K // 6)
        x = np.tile(order, (1, reps))[:, :K]
        y = phi[:, :1] * x + phi[:, 1:2] + self.sigma * rng.standard_normal((n, K))
        return x, y


# ---------------------------------------------------------------- the score
def typical_miss(forecast, truth):
    """Root of the mean squared gap between the forecast line and the true line,
    over the six notches and over the tables.  Noise left out.  Centimetres."""
    d = forecast - truth
    return float(np.sqrt(np.einsum('ni,ij,nj->n', d, SCORE, d).mean()))


def per_table_miss(forecast, truth):
    """The same gap, one number per table (for drawings and spreads)."""
    d = forecast - truth
    return np.sqrt(np.einsum('ni,ij,nj->n', d, SCORE, d))


def expected_miss(cov):
    """Exact typical miss of a rule whose error has covariance cov (2, 2) and
    mean zero.  No simulation."""
    return float(np.sqrt(np.trace(SCORE @ cov)))


# ------------------------------------------------- readings of one table
def summary(x, y):
    """The only thing any rule here needs from a table's readings:
    A = Xᵀ X and b = Xᵀ y, where X has rows (notch, 1)."""
    K = x.shape[1]
    A = np.empty((len(x), 2, 2))
    A[:, 0, 0] = (x * x).sum(1)
    A[:, 0, 1] = A[:, 1, 0] = x.sum(1)
    A[:, 1, 1] = K
    b = np.stack([(x * y).sum(1), y.sum(1)], axis=1)
    return A, b


def _solve(A, b):
    return np.linalg.solve(A, b[:, :, None])[:, :, 0]


# ---------------------------------------------------------------- the rules
def readings_alone(s):
    """Least squares on this table's own readings.  Told nothing about the past.
    Needs two different notches: with one reading there is no such rule."""
    return _solve(*s)


def readings_alone_penalty(s, penalty):
    """The same with a ridge penalty, so that it also exists at one reading."""
    A, b = s
    return _solve(A + penalty * np.eye(2)[None], b)


def one_answer_for_all(nx, ny):
    """Every past reading poured into one heap and one line fitted to it.
    No task structure at all.  Returns the line (2,)."""
    A, b = summary(nx.reshape(1, -1), ny.reshape(1, -1))
    return _solve(A, b)[0]


def pull(s, mu, spread, sigma):
    """Shrink this table's readings towards a line, by how far tables spread.
    With mu and spread read off the notebook this is the plain pull."""
    P = np.linalg.inv(spread)
    A, b = s
    return _solve(P[None] + A / sigma ** 2, (P @ mu)[None] + b / sigma ** 2)


def notebook_moments(nx, ny, sigma, floor=1.0):
    """The trade's average and spread, read off a notebook, rows not grouped.

    One line is fitted to each past table.  Those lines spread more than the
    bolts do, by the fitting noise, so the average fitting variance comes off.
    """
    fits = readings_alone(summary(nx, ny))
    A, _ = summary(nx, ny)
    inside = sigma ** 2 * np.diagonal(np.linalg.inv(A), axis1=1, axis2=2).mean(0)
    var = np.maximum(fits.var(axis=0) - inside, floor)
    return fits.mean(axis=0), np.diag(var), fits


def careful_moments(nx, ny, which, sigma, floor=1.0):
    """The same, with the bolts named: she knows which cloth each table wears.

    Average per bolt, the unbiased spread between bolt averages, and a widening
    for the small number of bolts, so that a notebook with three bolts does not
    claim to know the trade.
    """
    fits = readings_alone(summary(nx, ny))
    A, _ = summary(nx, ny)
    per_table = sigma ** 2 * np.diagonal(np.linalg.inv(A), axis1=1, axis2=2).mean(0)
    names = np.unique(which)
    v = len(names)
    bolt_mean = np.stack([fits[which == i].mean(axis=0) for i in names])
    inside = per_table * np.mean([1.0 / (which == i).sum() for i in names])
    if v > 1:
        var = np.maximum(bolt_mean.var(axis=0, ddof=1) - inside, floor)
    else:
        var = np.array([1e4, 1e6])
    widen = (1 + 1.0 / v) * ((v - 1) / (v - 3) if v > 3 else 50.0)
    return bolt_mean.mean(axis=0), np.diag(var * widen)


def list_rule(s, fits, sigma):
    """Weigh the notebook's own fitted lines by how well each explains these
    readings, and answer with the weighted average of them."""
    A, b = s
    log_w = (b @ fits.T - 0.5 * np.einsum('nij,mi,mj->nm', A, fits, fits)) / sigma ** 2
    log_w -= log_w.max(axis=1, keepdims=True)
    w = np.exp(log_w)
    w /= w.sum(axis=1, keepdims=True)
    return w @ fits


def mixture(s, means, spreads, shares, sigma):
    """Posterior mean under a mixture of bells: the shape every two-sorts rule
    here has.  means/spreads/shares are lists of the same length."""
    posts, logs = [], []
    A, b = s
    for m, Sg, p in zip(means, spreads, shares):
        P = np.linalg.inv(Sg)
        M = P[None] + A / sigma ** 2
        rhs = (P @ m)[None] + b / sigma ** 2
        z = _solve(M, rhs)
        posts.append(z)
        logs.append(np.log(max(p, 1e-300))
                    - 0.5 * np.linalg.slogdet(M)[1]
                    - 0.5 * np.linalg.slogdet(Sg)[1]
                    - 0.5 * m @ P @ m
                    + 0.5 * (rhs * z).sum(1))
    L = np.stack(logs, axis=1)
    L -= L.max(axis=1, keepdims=True)
    w = np.exp(L)
    w /= w.sum(axis=1, keepdims=True)
    return np.einsum('ns,nsi->ni', w, np.stack(posts, axis=1))


def exact_best(s, trade):
    """The lowest any rule can reach with these readings: it is told the trade
    range itself, which nobody in the story has."""
    means = [np.array([trade.mu_pace, c]) for c, _ in trade.sorts()]
    spreads = [trade.sort_spread()] * len(means)
    shares = [p for _, p in trade.sorts()]
    return mixture(s, means, spreads, shares, trade.sigma)


def two_pulls(s, nx, ny, sigma):
    """Split the notebook at the middle of its sets and keep one pull for each
    half: ten numbers.  Told that there are two sorts of cloth, nothing more."""
    _, _, fits = notebook_moments(nx, ny, sigma)
    cut = (fits[:, 1].max() + fits[:, 1].min()) / 2
    high = fits[:, 1] > cut
    means, spreads, shares = [], [], []
    for sel in (high, ~high):
        if sel.sum() < 2:
            sel = np.ones(len(fits), dtype=bool)
        m, Sg, _ = notebook_moments(nx[sel], ny[sel], sigma)
        means.append(m)
        spreads.append(Sg)
        shares.append(float(sel.mean()))
    total = sum(shares)
    shares = [p / total for p in shares]
    return mixture(s, means, spreads, shares, sigma)


# ---------------------------------------------------------------- notebooks
def notebook(trade, n_tables, n_kinds, K, rng):
    """n_tables past tables covered from n_kinds bolts.  One past table costs
    2K readings: K the rule may look at and K it has to forecast."""
    bolts = trade.draw_bolts(n_kinds, rng)
    which = rng.integers(0, n_kinds, size=n_tables)
    x, y = trade.read(bolts[which], 2 * K, rng)
    return bolts, which, x, y


def all_one_sort(bolts):
    """True when every bolt of a notebook was laid the same way round."""
    return bool(np.all(bolts[:, 1] > 0) or np.all(bolts[:, 1] < 0))


if __name__ == '__main__':
    import sys

    sys.stdout.reconfigure(encoding='utf-8')
    tr = Trade()
    rng = np.random.default_rng(0)
    phi = tr.draw_bolts(40000, rng)
    x, y = tr.read(phi, 3, rng)
    s = summary(x, y)
    print('The trade: pace %.0f +- %.0f cm a notch, set +-%.0f +- %.0f cm, '
          'reading noise %.0f cm' % (tr.mu_pace, tr.sd_pace, tr.nap, tr.sd_nap, tr.sigma))
    print('mean of x^2 over the six notches %.4f, mean of x %.1f' % (GRAM, XBAR))
    print()
    print('Typical miss on 40,000 new tables, three readings each:')
    print('  no correction (trade average line)  %6.2f cm  (exact %.2f)'
          % (typical_miss(np.tile(tr.mu, (40000, 1)), phi),
             expected_miss(tr.spread)))
    print('  readings alone                      %6.2f cm'
          % typical_miss(readings_alone(s), phi))
    print('  the pull, told the true trade       %6.2f cm'
          % typical_miss(pull(s, tr.mu, tr.spread, tr.sigma), phi))
    print('  the exact best (the ceiling)        %6.2f cm'
          % typical_miss(exact_best(s, tr), phi))
