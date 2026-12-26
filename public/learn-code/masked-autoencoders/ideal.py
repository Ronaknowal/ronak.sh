"""What could anybody know about a hole? An ideal guesser that knows the lamp and all eight weaves, and
weighs every weave and every shift by how well it fits the visible patches (Bayes' rule, all equally likely before)."""
from math import comb

import numpy as np

import mats
from mats import ANGLES, GRAIN, N, PERIODS, WEAVE, make_mats, patches, xx, yy

SHIFTS = 48


def all_weaves():
    return np.concatenate([WEAVE * np.sin(2 * np.pi / PERIODS[k // 4] * (np.cos(ANGLES[k % 4]) * xx + np.sin(ANGLES[k % 4]) * yy)
                                          + 2 * np.pi * np.arange(SHIFTS)[:, None, None] / SHIFTS) for k in range(8)])


def belief(seen, candidates):
    """seen (visible patches, 16) with the lamp taken away -> chance of every weave and shift."""
    fit = -((candidates - seen) ** 2).sum((1, 2)) / (2 * GRAIN**2)
    w = np.exp(fit - fit.max())
    return w / w.sum()


def all_neighbours_hidden(share, grid=14):
    """Chance that a hidden patch has no visible patch beside, above or below it. Exact, averaged over the grid."""
    n, hidden, total = grid * grid, round(grid * grid * share), 0
    for a in range(grid):
        for b in range(grid):
            sides = (a > 0) + (a < grid - 1) + (b > 0) + (b < grid - 1)
            total += comb(n - 1 - sides, hidden - 1 - sides) / comb(n - 1, hidden - 1) / n
    return total


if __name__ == "__main__":
    print("Grid of 14 x 14: a hidden patch has no visible neighbour with chance")
    print("  " + ", ".join(f"{q:.0%} hidden: {all_neighbours_hidden(q):.1%}" for q in (0.15, 0.4, 0.5, 0.6, 0.75, 0.9)))
    m = make_mats(600, 5); every = patches(all_weaves())
    seen, truth, rng = patches(m["x"] - m["lamp"]), patches(m["weave"]), np.random.default_rng(0)
    print("600 mats, the lamp given")
    for share in (0.25, 0.5, 0.75, 0.9):
        left = right = 0
        for i in range(600):
            order = rng.permutation(N); v = round(N * (1 - share)); w = belief(seen[i, order[:v]], every[:, order[:v]])
            left += ((np.tensordot(w, every[:, order[v:]], 1) - truth[i, order[v:]]) ** 2).mean()
            right += w.reshape(8, SHIFTS).sum(1).argmax() == m["kind"][i]
        print(f"  {share:.0%} hidden: weave named {right / 600:.3f}, part of the weave still missed {left / 600 / (WEAVE**2 / 2):.3f}")
    one = np.mean([belief(seen[i, [27]], every[:, [27]]).reshape(8, SHIFTS).sum(1).argmax() == m["kind"][i] for i in range(600)])
    print(f"  from a single patch: weave named {one:.3f} (guessing 0.125)")
