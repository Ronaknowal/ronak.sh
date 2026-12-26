"""python -B test_compose_meta.py : quick tests of the programs. Trains nothing; a few seconds."""
import itertools
import numpy as np
import festival as F, rivals as R, reader as N, plain_nets as P, shelf as S

# the world: both practised rules, and the two unpractised ones, average 10 minutes
for share in (1.0, 0.0, 0.5, 1.5):
    _, truth, _ = F.draw(np.random.default_rng(0), 20000, (share,))
    assert abs(truth.mean() - 10) < 0.05, (share, truth.mean())
low, high = F.part_range(np.array([1.0, 0.0, 1.5]))
assert np.allclose(low, [1, 2, 0.5]) and np.allclose(high, [9, 14, 8])

# threads: 4,096 of the 11,440 ways to see seven squares fix everything
masks = np.zeros((11440, 16), bool)
for k, cells in enumerate(itertools.combinations(range(16), 7)):
    masks[k, list(cells)] = True
assert F.hang_together(masks.reshape(-1, 4, 4)).all((1, 2)).sum() == 4096

# told the sum: without timing error and with wide spreads, a square whose row and column hang together is filled exactly
rng = np.random.default_rng(1)
_, truth, _ = F.draw(rng, 300, (1.0,))
mask = F.holes(rng, 300, 9)
wide = [(1.0, np.full(16, 10.0), 1e4 * ((R.ROW[:, None] == R.ROW).astype(float) + (R.COL[:, None] == R.COL)) + 1e-6 * np.eye(16))]
filled = R.fill(wide, truth, mask)[0]
fixed = F.hang_together(mask) & ~mask
assert fixed.sum() > 500 and np.abs(filled - truth)[fixed].max() < 1e-3
# the batched rule equals the plain formula, festival by festival
bell = R.sum_bell()[0]
_, truth, timed = F.draw(rng, 20, (1.0,))
mask = F.holes(rng, 20, 8)
fast = R.told_sum(timed, mask)
for t in range(20):
    s = mask[t].ravel()
    slow = bell[1] + bell[2][:, s] @ np.linalg.solve(bell[2][np.ix_(s, s)], timed[t].ravel()[s] - bell[1][s])
    assert np.abs(slow - fast[t].ravel()).max() < 1e-9
# nearest: the hand case of section 2
grid = np.zeros((1, 4, 4)); grid[0, :3, :3] = [[5, 7, 10], [7, 9, 12], [10, 12, 0]]
seen = np.zeros((1, 4, 4), bool); seen[0, :3, :3] = True; seen[0, 2, 2] = False
assert R.nearest(grid, seen)[0, 2, 2] == 11
# turning a grid keeps its squares; there are 1,152 different turns
assert len({tuple(t) for t in R.TURNS}) == 1152 and all(sorted(t) == list(range(16)) for t in R.TURNS)
# look-up: a past that holds the festival itself, turned, gives it back when the width is small
past = F.draw(rng, 50, (0.0,))[2]          # timed minutes: no two squares equal
query = past[7].T[[2, 0, 3, 1]][None]
m = F.holes(rng, 1, 9)
gap = np.abs(R.look_up(past, query, m, (0.05,))[0] - query).max()
assert gap < 1e-3, gap
# one bell of a sum past: squares in a row vary together by about the variance of a part, 16/3
cov = R.one_bell(F.past(5, (1.0,)))[0][2]
assert abs(cov[0, 1] - 16 / 3) < 0.6 and abs(cov[0, 5]) < 0.4
# the reader: slopes by hand against slopes by small differences; reordering pieces reorders the answers
worst, largest = N.slope_check()
assert worst < 1e-6 and largest > 1, (worst, largest)
net = N.init(np.random.default_rng(2), 32, 3)
assert N.count_weights(net) == 8673
_, _, timed = F.draw(rng, 5, (1.0, 0.0)); mask = F.holes(rng, 5, 9)
order = [2, 0, 3, 1]
a = N.answer(net, timed, mask)[:, order][:, :, order[::-1]]
b = N.answer(net, timed[:, order][:, :, order[::-1]], mask[:, order][:, :, order[::-1]])
assert np.abs(a - b).max() < 1e-4
# (exchanging rows with columns is not built in: the reader meets exchanged grids in practice)
# the plain network with pair numbers gets nothing from other squares: its inputs share no unit
assert (P.PAIRS.sum(0) == 1).all() and (P.PIECES.sum(1) == 2).all()
# shelf: choosing from the true shelf with all five timings names the right pair
rng2, clear, build, seen_pairs, new_pairs = S.world(3)
truth, timed = S.evenings(rng2, clear, build, new_pairs, 50)
true = (clear[:, None] + build[None]).reshape(16, 5)
assert np.abs(S.choose(true, timed, 5) - truth).max() < 1e-6 or np.sqrt(((S.choose(true, timed, 5) - truth) ** 2).mean()) < 0.05
assert len(seen_pairs) == 12 and len(new_pairs) == 4
print("all tests passed")
