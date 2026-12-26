"""How long must a hole be before the neighbours stop giving it away? Needs NumPy only; about ten seconds."""
import numpy as np, tapes
from math import log


def start_chance(share, M): return 1 - (1 - share) ** (1 / M)
def mean_run(share, M): return share / ((1 - share) * start_chance(share, M))


def holes(rng, n, T, M, share):
    """n recordings of T frames. A stretch of M hidden frames starts at each frame with the same small chance."""
    begins = rng.random((n, T + M - 1)) < start_chance(share, M)
    count = np.cumsum(np.pad(begins, ((0, 0), (1, 0))), 1)
    return count[:, M:] - count[:, :-M] > 0                      # hidden if one of the last M frames began a stretch


def neighbour_knows(y, hidden):
    """Share of hidden frames whose nearest visible frame belongs to the same sound."""
    right = total = 0
    for row, h in zip(y, hidden):
        see, hole = np.flatnonzero(~h), np.flatnonzero(h)
        if len(see) and len(hole):
            near = see[np.abs(see[None] - hole[:, None]).argmin(1)]; right += (row[near] == row[hole]).sum(); total += len(hole)
    return right / total


if __name__ == '__main__':
    p = .065; share = 1 - (1 - p) ** 10
    print(f'wav2vec 2.0: starts {p}, stretches of 10: hidden {share:.3f}, mean run {mean_run(share, 10):.1f} steps')
    y = tapes.tapes(11, tapes.language(np.random.default_rng(11)), 40, 300, 1)[1]; rng = np.random.default_rng(0)
    print(f'next frame has the same sound: {(y[:, 1:] == y[:, :-1]).mean():.2f}')
    print('stretch  start chance  mean run  neighbour knows  sounds hidden whole')
    for M in (1, 2, 4, 8, 16):
        h = holes(rng, *y.shape, M, .5); whole = []
        for row, k in zip(y, h):
            c = np.flatnonzero(np.diff(row)) + 1; whole += [k[a:b].all() for a, b in zip(c[:-1], c[1:])]
        print(f'{M:7} {start_chance(.5, M):13.3f} {mean_run(.5, M):9.1f} {neighbour_knows(y, h):16.2f} {np.mean(whole):20.2f}')
    rows = [[int(v) for i, v in enumerate(r) if i == 0 or v != r[i - 1]] for r in y]
    t = np.zeros((12, 12, 12))
    for r in rows:
        for a, b, c in zip(r, r[1:], r[2:]): t[a, b, c] += 1
    print(f'best guess of a sound: nothing known {t.sum((0, 2)).max() / t.sum():.2f}, sound before {t.sum(2).max(1).sum() / t.sum():.2f}, both neighbours {t.max(1).sum() / t.sum():.2f}')
    print(f'four equal candidates beside the true one: loss at least ln 5 = {log(5):.2f}')
