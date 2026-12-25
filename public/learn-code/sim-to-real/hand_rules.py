"""Rules written by hand: one step share for every machine, two step shares, and the sorting rule."""
import numpy as np

from slide import DELTA_T, FULL_SPEED, NOISE, play, per_tray, draw_starts, good_trays

GRID = {k: v.ravel() for k, v in zip(("strength", "delay", "lag"), np.meshgrid(
    np.geomspace(0.4, 2.5, 15), np.arange(4), np.geomspace(0.02, 0.2, 5), indexing="ij"))}


def two_stage(first, later, switch):
    return lambda t, look: (first if t < switch else later) * look / 4


class SortingRule:
    """Keep 300 possible machines. Predict with each, compare with what was seen, act on the likely ones.

    Each possible machine turns every look into a guess of where the tray started. For the right
    machine these guesses differ only by the sensor's noise; for a wrong one they drift apart.
    """

    def __init__(self, step_share, trays, grid=GRID):
        self.step_share, self.grid = step_share, grid
        zeros = lambda: np.zeros((trays, len(grid["strength"])))
        self.moved, self.speed, self.total, self.squares = zeros(), zeros(), zeros(), zeros()
        self.sent = np.zeros((9, trays))
        self.fade = np.exp(-DELTA_T / grid["lag"])

    def __call__(self, t, look):
        g = self.grid
        start = look[:, None] + self.moved
        self.total += start
        self.squares += start ** 2
        n = t + 1
        misfit = (self.squares - self.total ** 2 / n) / NOISE ** 2
        self.misfit = misfit.min(1)              # how badly even the best one fits
        weight = np.exp(-0.5 * (misfit - self.misfit[:, None]))
        self.weight = weight / weight.sum(1, keepdims=True)
        now = self.total / n - self.moved
        coming = self.speed * g["lag"]           # still rolling
        for k in range(int(g["delay"].max())):   # pushes under way
            coming = coming + np.where(k < g["delay"], self.sent[k][:, None], 0) * 4 * g["strength"]
        wish = self.step_share * (now - coming) / (4 * g["strength"])
        push = np.clip((self.weight * wish).sum(1), -1, 1)
        self.sent = np.concatenate([push[None], self.sent[:-1]])
        goal = FULL_SPEED * g["strength"] * self.sent[g["delay"]].T
        self.moved += goal * DELTA_T + (self.speed - goal) * g["lag"] * (1 - self.fade)
        self.speed = goal + (self.speed - goal) * self.fade
        return push

    def strength(self):
        return np.exp((self.weight * np.log(self.grid["strength"])).sum(1))


def told_the_settings(step_share, machine):
    """Knows strength and delay and counts the pushes under way (not the rolling)."""
    sent = [np.zeros((9, len(machine["strength"])))]

    def rule(t, look):
        coming = sum(np.where(k < machine["delay"], sent[0][k], 0) for k in range(8)) * 4 * machine["strength"]
        push = np.clip(step_share * (look - coming) / (4 * machine["strength"]), -1, 1)
        sent[0] = np.concatenate([push[None], sent[0][:-1]])
        return push
    return rule


def score(make_rule, machines, trays, seed):
    """Good trays and mean distance per machine. make_rule gets the settings of every tray."""
    rng = np.random.default_rng(seed)
    count, machine = len(machines["strength"]), per_tray(machines, trays)
    rule = make_rule(machine)
    path, _ = play(rule, machine, draw_starts(rng, count * trays), rng)
    good = good_trays(path).reshape(count, trays).sum(1)
    return good, np.abs(path).mean(0).reshape(count, trays).mean(1), rule
