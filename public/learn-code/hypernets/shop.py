"""The invented print shop. A paper is described by 4 numbers s, a wanted colour is 3 numbers x, the ink is 3 numbers.

    ink = tanh( x M (I + 1.4 * sum_k t_k A_k) )       A_k has zeros on its diagonal: it lets one ink spill into another
    bleed papers: t = s                               the table is a straight-line function of the description
    odd papers:   t_k = sin(pi s_k)                   the table follows the description in a curved way

Every seed is a shop of its own (M and A_k), and every draw comes from a generator that belongs to
(seed, purpose). So seed 3 gives the same numbers alone and in a stack of ten."""
import numpy as np

PURPOSE = dict(shop=1, papers=2, colours=3, start=4, exam=5, stop=6, pool=7, strip=8)


def generator(seed, purpose):
    return np.random.default_rng([2212, seed, PURPOSE[purpose]])


class Shop:
    def __init__(self, world, seeds):
        self.world, self.seeds = world, list(seeds)
        tables = [self._tables(generator(s, "shop")) for s in self.seeds]
        self.M, self.A = (np.stack(t) for t in zip(*tables))

    @staticmethod
    def _tables(g):
        M = g.normal(size=(3, 3)) / np.sqrt(3) * 1.2 + 0.6 * np.eye(3)
        return M, g.normal(size=(4, 3, 3)) * 0.5 * (1 - np.eye(3))

    def table(self, s):
        """s (runs, papers, 4) -> the hidden table of each paper (runs, papers, 3, 3)"""
        t = np.sin(np.pi * s) if self.world == "odd" else s
        mix = np.eye(3) + 1.4 * np.einsum("rpk,rkab->rpab", t, self.A)
        return self.M[:, None] @ mix

    def ink(self, s, x):
        """x (runs, papers, colours, 3)"""
        return np.tanh(x @ self.table(s)).astype(np.float32)


def draw_papers(generators, n):
    return np.stack([g.uniform(-1, 1, (n, 4)) for g in generators]).astype(np.float32)


def draw_colours(generators, papers, n):
    return np.stack([g.uniform(-1, 1, (papers, n, 3)) for g in generators]).astype(np.float32)


class Exam:
    """New papers, all asked the same colours. Score: squared error divided by the error of the best rule that
    ignores the paper (the mean ink for each colour). 1 = as good as ignoring the paper, 0 = perfect."""

    def __init__(self, shop, purpose="exam", papers=400, colours=64):
        gs = [generator(s, purpose) for s in shop.seeds]
        self.s = draw_papers(gs, papers)
        self.x = np.repeat(draw_colours(gs, 1, colours), papers, axis=1)
        self.y = shop.ink(self.s, self.x)
        self.ignoring = self.y.var(axis=1, ddof=1).mean(axis=(1, 2))

    def score(self, predict):
        return ((predict(self.s, self.x) - self.y) ** 2).mean(axis=(1, 2, 3)) / self.ignoring
