"""An invented world of drinks kiosks, and seven ways to forecast a new one.

A task is one kiosk. Its curve says how many boxes of cups it uses at a temperature.
x runs from 0 to 1 and stands for 0 to 30 degrees. A note is one day: x, and the boxes
used, with chance added. Arrays hold many kiosks at once: (kiosks, days).
"""
import numpy as np

GRID = np.linspace(0, 1, 41)
DEGREES = 30
NOISE = 1.5                                   # spread of one day's chance, in boxes
BUMPS = np.linspace(0, 1, 12)
NUMBERS = 1 + len(BUMPS)                      # numbers that describe one curve
EYE = np.eye(NUMBERS)


# ---------- the world ----------
def s_curve(x, middle):
    return 1 / (1 + np.exp(-(x - middle) / 0.09))


def bump(x, place, wide):
    return np.exp(-0.5 * ((x - place) / wide) ** 2)


SHAPES = {                                    # what a changed kiosk adds to its park curve
    "busier": lambda k, x: s_curve(x, k.middle),
    "cold": lambda k, x: np.clip((0.4 - x) / 0.4, 0, None) + 0 * k.middle,
    "hot": lambda k, x: np.clip((x - 0.6) / 0.4, 0, None) + 0 * k.middle,
    "less when hot": lambda k, x: -np.clip((x - 0.6) / 0.4, 0, None) + 0 * k.middle,
    "drill": lambda k, x: bump(x, k.place, k.wide),
    "warm drill": lambda k, x: bump(x, k.warm_place, k.wide) * (x >= 0.4),
    "far drill": lambda k, x: bump(x, 0.7 + 0.3 * k.place, k.wide) * (x >= 0.6),
}


class Kiosks:
    """n park kiosks. `changed(kind, size)` gives the same kiosks with something added:
    a curve whose typical height (root mean square over all temperatures) is `size` boxes."""

    def __init__(self, rng, n):
        col = lambda v: v[:, None]
        self.n, self.kind, self.size = n, "parks", 0.0
        self.base = col(rng.normal(4, 1, n))
        self.height = col(rng.normal(10, 2.5, n))
        self.middle = col(rng.normal(0.45, 0.09, n))
        self.place, self.wide = col(rng.uniform(0, 1, n)), col(rng.uniform(0.1, 0.3, n))
        self.warm_place = 0.4 + 0.6 * self.place

    def changed(self, kind, size):
        other = object.__new__(Kiosks)
        other.__dict__.update(self.__dict__, kind=kind, size=float(size))
        return other

    def boxes(self, x):
        y = self.base + self.height * s_curve(x, self.middle)
        if self.size:
            shape = SHAPES[self.kind]
            typical = np.sqrt((shape(self, GRID[None]) ** 2).mean(1, keepdims=True))
            y = y + self.size * shape(self, x) / typical
        return y


def days(rng, n, k, low=0.0, high=1.0):
    """Temperatures of k days and the chance of each day."""
    return rng.uniform(low, high, (n, k)), rng.normal(0, NOISE, (n, k))


# ---------- one description of a temperature for every method ----------
def describe(x, width):
    """A constant and 12 bumps: (..., 13)."""
    return np.concatenate([np.ones(x.shape + (1,)), bump(x[..., None], BUMPS, width)], -1)


def typical_miss(weights, width, kiosks):
    """Root of the mean squared gap between forecast and true curve, for every kiosk."""
    gap = weights @ describe(GRID, width).T - kiosks.boxes(GRID[None])
    return np.sqrt((gap ** 2).mean(1))


# ---------- what is learned from past kiosks ----------
def learn_habit(x, y, width, rounds=200):
    """Average m and spread S of the curves' numbers over past kiosks, and the noise s2.
    Expectation-maximisation: guess every kiosk's numbers, then m, S and s2, and again."""
    P = describe(x, width)
    n, k, _ = P.shape
    flat = P.reshape(-1, NUMBERS)
    m = np.linalg.solve(flat.T @ flat + EYE, flat.T @ y.ravel())
    S, s2 = 4 * EYE, 2.0
    PP = np.swapaxes(P, 1, 2) @ P
    Py = np.einsum("nki,nk->ni", P, y)
    for _ in range(rounds):
        inverse = np.linalg.inv(S)
        doubt = np.linalg.inv(inverse + PP / s2)
        w = np.einsum("nij,nj->ni", doubt, Py / s2 + inverse @ m)
        m = w.mean(0)
        S = ((w - m).T @ (w - m) + doubt.sum(0)) / n + 1e-6 * EYE
        left = y - np.einsum("nki,ni->nk", P, w)
        s2 = ((left ** 2).sum() + np.einsum("nij,nji->", doubt, PP)) / (n * k)
    return m, S, s2


# ---------- adapting to the notes of a new kiosk ----------
def adapt(x, y, width, m, S, s2):
    """Exact answer if a kiosk's numbers are normal with average m and spread S.
    Also returns the surprise of the notes and the log of the chance that m and S gave them."""
    P = describe(x, width)
    r = y - P @ m                             # gap between the notes and the average forecast
    C = P @ S @ np.swapaxes(P, 1, 2) + s2 * np.eye(x.shape[1])
    a = np.linalg.solve(C, r[..., None])[..., 0]
    surprise = (r * a).sum(1)
    chance = -0.5 * (surprise + np.linalg.slogdet(C)[1])
    return m + np.einsum("nki,nk->ni", P, a) @ S, surprise, chance


def average_kiosk(x, y, width, dial, past):
    return np.broadcast_to(past[width][0], (len(x), NUMBERS))


def busy_factor(x, y, width, dial, past):
    """The average curve times one number, pulled to 1."""
    m = past[width][0]
    usual = describe(x, width) @ m
    return (1 + ((y - usual) * usual).sum(1) / ((usual ** 2).sum(1) + dial))[:, None] * m


def own_notes(x, y, width, dial, past):
    """No past at all: a curve through the notes, pulled to their mean."""
    middle = y.mean(1, keepdims=True)
    w = adapt(x, y - middle, width, np.zeros(NUMBERS), dial * EYE, NOISE ** 2)[0].copy()
    w[:, 0] += middle[:, 0]
    return w


def fine_tuned(x, y, width, dial, past):
    """Start at the average kiosk and take `dial` gradient steps of size 0.1."""
    m = past[width][0]
    P = describe(x, width)
    k = x.shape[1]
    size, turn = np.linalg.eigh(np.swapaxes(P, 1, 2) @ P / k)
    size = np.maximum(size, 1e-12)
    slope = np.einsum("nki,nk->ni", P, y - P @ m) / k
    along = np.einsum("nij,ni->nj", turn, slope) * (1 - (1 - 0.1 * size) ** dial) / size
    return m + np.einsum("nij,nj->ni", turn, along)


def pull_to_average(x, y, width, dial, past):
    """The average kiosk as start, every number of the curve equally free."""
    return adapt(x, y, width, past[width][0], dial * EYE, NOISE ** 2)[0]


def learned_habit(x, y, width, dial, past):
    """The average and the spread of past kiosks, plus `dial` of even freedom."""
    m, S, s2 = past[width]
    return adapt(x, y, width, m, S + dial * EYE, s2)[0]


def two_beliefs(x, y, width, dial, past):
    """The habit, and the habit with more freedom, weighed by how well each foresaw the notes."""
    freedom, first = dial                     # first: weight of the freer belief before the notes
    m, S, s2 = past[width]
    narrow, _, a = adapt(x, y, width, m, S, s2)
    wide, _, b = adapt(x, y, width, m, S + freedom * EYE, s2)
    share = 1 / (1 + first / (1 - first) * np.exp(np.clip(b - a, -50, 50)))
    return share[:, None] * narrow + (1 - share[:, None]) * wide


METHODS = {"average kiosk": average_kiosk, "busy factor": busy_factor, "own notes alone": own_notes,
           "fine-tuned average": fine_tuned, "pull to the average": pull_to_average,
           "learned habit": learned_habit, "two beliefs weighed": two_beliefs}


# ---------- one world: 120 past kiosks with 20 noted days each ----------
def past_notes(world, hills=0, hill_size=0.0):
    """Notes of 120 past kiosks. The first `hills` of them stand at a sledging hill."""
    rng = np.random.default_rng([world, 1])
    kiosks = Kiosks(rng, 120)
    x, chance = days(rng, 120, 20)
    y = kiosks.boxes(x)
    if hills:
        y[:hills] = kiosks.changed("cold", hill_size).boxes(x)[:hills]
    return x, y + chance


def new_kiosks(world, n=400, purpose=2):
    """n new kiosks with 20 days each. Every kind of change uses the same kiosks and days."""
    rng = np.random.default_rng([world, purpose])
    kiosks = Kiosks(rng, n)
    return (kiosks, *days(rng, n, 20))
