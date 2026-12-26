"""What the shop's book teaches. Every past clock holds three readings and its result after 30 days."""
import numpy as np
from scipy.stats import norm
from clocks import DAYS, READINGS, WOBBLE, belief

ALL_DAYS = READINGS + DAYS


def past_habits(x, off):
    """Best value for each past habit, from all 33 days, and the wobble of a day."""
    habit = (x.sum(1) + off) / ALL_DAYS
    m = x.mean(1)
    inside = ((x - m[:, None])**2).sum() + ((off / DAYS - m)**2).sum() / (1 / DAYS + 1 / READINGS)
    wobble = np.sqrt(inside / (READINGS * len(x)))
    return habit, wobble


def bell(x, off):
    """One bell from plain averages: its centre, its spread, the wobble."""
    habit, wobble = past_habits(x, off)
    spread = np.sqrt(max(habit.var(ddof=1) - wobble**2 / ALL_DAYS, 1e-4))
    return habit.mean(), spread, wobble


def two_bells(x, off, rounds=300):
    """Two bells fitted by turns: who belongs to which bell, then where the bells are."""
    habit, wobble = past_habits(x, off)
    noise, best = wobble**2 / ALL_DAYS, None
    for start in ((0.1, 0.9), (0.25, 0.75), (0.4, 0.6)):
        centre = np.quantile(habit, start)
        var, share = np.full(2, habit.var() / 4), np.full(2, 0.5)
        for _ in range(rounds):
            logs = np.log(share) + norm.logpdf(habit[:, None], centre, np.sqrt(var + noise))
            total = np.logaddexp.reduce(logs, axis=1)
            who = np.exp(logs - total[:, None])
            size = who.sum(0) + 1e-9
            centre = (who * habit[:, None]).sum(0) / size
            var = np.maximum((who * (habit[:, None] - centre)**2).sum(0) / size - noise, 0.01)
            share = size / size.sum()
        if best is None or total.sum() > best[0]:
            best = total.sum(), share, centre, np.sqrt(var), wobble
    return best[1:]


def crowd(m, x, off):
    """The book itself as belief before: every past habit counts by how well it explains the readings."""
    habit, wobble = past_habits(x, off)
    logs = norm.logpdf(np.asarray(m, float)[:, None], habit, wobble / np.sqrt(READINGS))
    share = np.exp(logs - np.logaddexp.reduce(logs, axis=1, keepdims=True))
    return share, np.broadcast_to(DAYS * habit, share.shape), np.full(share.shape, wobble * np.sqrt(DAYS))


def bell_belief(m, x, off):
    centre, spread, wobble = bell(x, off)
    return belief(m, 1, centre, spread, wobble=wobble)


def two_bell_belief(m, x, off):
    share, centre, spread, wobble = two_bells(x, off)
    return belief(m, share, centre, spread, wobble=wobble)


def averaged_belief(m, x, off, steps=60):
    """Do not trust one spread: average over all spreads that fit the book (even weights beforehand on
    0 to 12 minutes and on every centre; the wobble is taken as known at its estimate)."""
    habit, wobble = past_habits(x, off)
    n, m = len(habit), np.asarray(m, float)[:, None]
    spread = (np.arange(steps) + 0.5) / steps * 12
    v = spread**2 + wobble**2 / ALL_DAYS                       # of one past habit around the centre
    fit = -(n - 1) / 2 * np.log(v) - ((habit - habit.mean())**2).sum() / (2 * v)
    around = spread**2 + v / n                                 # new habit, centre not known exactly
    noise = wobble**2 / READINGS
    logs = fit + norm.logpdf(m, habit.mean(), np.sqrt(around + noise))
    share = np.exp(logs - np.logaddexp.reduce(logs, axis=1, keepdims=True))
    trust = around / (around + noise)
    middle = habit.mean() + trust * (m - habit.mean())
    sd = np.sqrt(DAYS**2 * (1 - trust) * around + DAYS * wobble**2)
    return share, DAYS * middle, np.broadcast_to(sd, middle.shape)


def line(x, off):
    """What MAML learns here: a start and one step, as the best straight line. And its misses."""
    m = x.mean(1)
    slope, height = np.polyfit(m, off / DAYS, 1)
    misses = off - DAYS * (height + slope * m)
    return height, slope, np.sqrt((misses**2).sum() / (len(m) - 2))
