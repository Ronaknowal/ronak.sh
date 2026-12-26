"""Every number that stands in the practice answers. python -B check_practice.py"""
import itertools, os, sys
import numpy as np
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../../public/learn-code/masked-autoencoders"))
from blending import misses, random_holes, block_holes
for n in (4, 8):
    all_ = list(itertools.permutations(range(n)))
    print(n, "patches:", sum(all(p[p[i]] == i for i in range(n)) for p in all_), "of", len(all_), "orders undo themselves")
v = np.array([10, 10, 90.])
print("squared:", v.mean(), ((v - v.mean())**2).mean(), "| absolute: 10 ->", abs(v - 10).mean(), " mean ->", abs(v - v.mean()).mean())
rng = np.random.default_rng(5); xx = np.arange(32.)
period, start, grain = rng.uniform(5, 9, 200), rng.uniform(0, 6.28, 200), rng.standard_normal((200, 32, 32))
x = np.sin(2 * np.pi * xx[None, None] / period[:, None, None] + start[:, None, None]) * np.ones((1, 32, 1)) + 0.3 * grain
def column(grid, share, rng):
    h = np.zeros((grid, grid), bool); h[:, rng.permutation(grid)[:round(grid * share)]] = True
    return h
for name, make in (("random", random_holes), ("blocks", block_holes), ("whole columns", column)):
    got = []
    for share in (0.25, 0.5, 0.75):
        a = b = 0
        for k in range(200):
            one, two = misses(x[k:k+1], make(8, share, rng), 4); a += one[0]; b += two[0]
        got.append(round(float(1 - a / b), 2))
    print(name, got)
# a rule made for these pictures: the visible pixels of the same pixel column
for name, make in (("random", random_holes), ("blocks", block_holes), ("whole columns", column)):
    got = []
    for share in (0.25, 0.5, 0.75):
        a = b = 0
        for k in range(200):
            m = np.kron(make(8, share, rng), np.ones((4, 4), bool)); vis = ~m
            n = vis.sum(0); mean = x[k][vis].mean()
            col = np.where(n > 0, np.where(vis, x[k], 0).sum(0) / np.maximum(n, 1), mean)
            a += ((np.broadcast_to(col, (32, 32)) - x[k])[m]**2).mean(); b += ((mean - x[k])[m]**2).mean()
        got.append(round(float(1 - a / b), 2))
    print("same column rule,", name, got)
