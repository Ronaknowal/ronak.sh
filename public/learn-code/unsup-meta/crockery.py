"""Broken crockery from a garden heap: the made-up world of the lesson, its changed copies and its exams.

A piece has 20 readings:  x = G g(pot) + S s(patch) + P p(part) + noise.
Nothing here is real data. NumPy only, one thread.
"""
import os
for v in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS", "MKL_NUM_THREADS"):
    os.environ.setdefault(v, "1")
import numpy as np

D, DG, DS, DP = 20, 5, 3, 2   # readings; glaze numbers; soil-stain numbers; part-of-pot numbers


class Garden:
    """One garden: a pile of 300 pots x 8 pieces in 6 patches, and new pots for the exams.

    pile:            x, pot, patch, part
    exam "a":        200 new pots x 16 pieces lying in the pile's own six patches
    exam "b":        200 new pots x 16 pieces lying in 12 new patches (also used for "which patch?")
    part=0 gives the control world in which rim, belly and base do not differ.
    """

    def __init__(self, seed, pots=300, per=8, patches=6, stain=2.5, part=1.5, noise=.3,
                 new_pots=200, new_per=16, new_patches=12):
        r = np.random.default_rng(seed)
        unit = lambda k: (lambda m: m / np.linalg.norm(m, axis=0))(r.normal(size=(D, k)))
        self.G, self.S, self.P = unit(DG), unit(DS), unit(DP)
        self.stain, self.noise = stain, noise
        self.levels = part * np.array([[1, 0], [-.5, .87], [-.5, -.87]])     # rim, belly, base
        self.true_levels = 1.5 * np.array([[1, 0], [-.5, .87], [-.5, -.87]])  # what "one whole pot in the cupboard" shows
        self.patches = r.normal(size=(patches, DS)) * stain
        self.new_patches = r.normal(size=(new_patches, DS)) * stain
        self.x, self.pot, self.patch, self.part = self.make(r, pots, per, self.patches)
        self.xa, self.pota, self.patcha, _ = self.make(r, new_pots, new_per, self.patches)
        self.xb, self.potb, self.patchb, _ = self.make(r, new_pots, new_per, self.new_patches)
        self.mean = self.x.mean(0)
        self.x0 = self.x - self.mean                                         # the pile, centred

    def make(self, r, pots, per, patches):
        g = r.normal(size=(pots, DG))
        pot = np.repeat(np.arange(pots), per); n = len(pot)
        patch = r.integers(len(patches), size=n); part = r.integers(3, size=n)
        x = (g[pot] + .15 * r.normal(size=(n, DG))) @ self.G.T
        x += (patches[patch] + .4 * r.normal(size=(n, DS))) @ self.S.T
        x += (self.levels[part] + .3 * r.normal(size=(n, DP))) @ self.P.T
        return x + self.noise * r.normal(size=(n, D)), pot, patch, part

    def changed(self, r, x, stain=2.5, part=False, glaze=False, stain_on=True):
        """A changed copy of each row of x. What the maker of copies is TOLD:
        stain: the directions S in which soil moves the readings AND its strength (2.5 is the true spread);
        part:  how rim, belly and base differ (measured on one whole pot);
        glaze: the directions G (nobody would know them: this is the copy that changes too much)."""
        shape = x.shape[:-1]
        y = x + self.noise * r.normal(size=x.shape)
        if stain_on:
            y = y + stain * r.normal(size=shape + (DS,)) @ self.S.T
        if part:
            lv = self.true_levels
            y = y + (lv[r.integers(3, size=shape)] - lv[r.integers(3, size=shape)]) @ self.P.T
        if glaze:
            y = y + 1.5 * r.normal(size=shape + (DG,)) @ self.G.T
        return y


def make_cards(seed, y, n=1000, ways=5, shots=1, queries=5):
    """Index arrays of n exam cards: support [n, ways, shots], questions [n, ways, queries]."""
    r = np.random.default_rng(seed)
    rows = [np.flatnonzero(y == c) for c in np.unique(y)]
    rows = [a for a in rows if len(a) >= shots + queries]
    S = np.empty((n, ways, shots), int); Q = np.empty((n, ways, queries), int)
    for t in range(n):
        for j, c in enumerate(r.choice(len(rows), ways, replace=False)):
            a = r.choice(rows[c], shots + queries, replace=False)
            S[t, j], Q[t, j] = a[:shots], a[shots:]
    return S, Q


def score(z, S, Q):
    """Share of questions put with the right class: nearest class average in the description z."""
    c = z[S].mean(2); zq = z[Q]
    d = ((zq[:, :, :, None, :] - c[:, None, None, :, :]) ** 2).sum(-1)
    return float((d.argmin(-1) == np.arange(S.shape[1])[None, :, None]).mean())


class Exams:
    """The three exams of one garden with one example a class, and the two pot exams with five.
    Every arm answers exactly the same cards."""

    names = ("pots, pile's patches", "pots, new patches", "which patch")

    def __init__(self, gd, seed, n1=1000, n5=600):
        xa, xb = gd.xa - gd.mean, gd.xb - gd.mean
        self.one = [(xa, *make_cards([seed, 1], gd.pota, n1)), (xb, *make_cards([seed, 2], gd.potb, n1)),
                    (xb, *make_cards([seed, 3], gd.patchb, n1))]
        self.five = [(xa, *make_cards([seed, 4], gd.pota, n5, shots=5)), (xb, *make_cards([seed, 5], gd.potb, n5, shots=5))]

    def of(self, A, five=False):
        """Scores of the linear description x -> x A on every exam."""
        return [score(X @ A, S, Q) for X, S, Q in (self.five if five else self.one)]


def card_alone(X, S, Q, penalty):
    """No pile at all: ridge regression to the names on the card, readings centred and scaled on the card."""
    n, ways, shots = S.shape; right = 0.
    Y = np.repeat(np.eye(ways), shots, 0) - 1 / ways
    truth = np.repeat(np.arange(ways), Q.shape[2])
    for t in range(n):
        s, q = X[S[t].ravel()], X[Q[t].ravel()]
        m, sd = s.mean(0), s.std(0) + 1e-9; s, q = (s - m) / sd, (q - m) / sd
        K = s @ s.T / D
        right += ((q @ s.T / D @ np.linalg.solve(K + penalty * np.eye(len(K)), Y)).argmax(1) == truth).mean()
    return float(right / n)
