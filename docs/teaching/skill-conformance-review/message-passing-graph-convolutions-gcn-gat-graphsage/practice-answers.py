"""Recomputes every changed practice answer."""
from math import exp, sqrt

def near(a, b, tol=6e-4):
    assert abs(a - b) < tol, (a, b)

# 1 star with self-loops: hub degree 4, leaves degree 2
leaves = [2, 4, 9]; near(6 / 4 + sum(leaves) / sqrt(8), 6.803); [near(v / 2 + 6 / sqrt(8), w) for v, w in zip(leaves, (3.121, 4.121, 6.621))]; near((1 / sqrt(8)) ** 2, 1 / 8)
# 2 ring of tanks, each adds the next one's old content
def tanks(order):
    v = [4, 1, 6]
    for i in order: v[i] += v[(i + 1) % 3]
    return v
old = [4, 1, 6]; right = [old[i] + old[(i + 1) % 3] for i in range(3)]
assert right == [5, 7, 10] and tanks([2, 1, 0]) == [15, 11, 10] and tanks([0, 1, 2]) == [5, 7, 11]
# 3 mean and sum of suppliers
m = lambda v: 0.5 * 12 + 2 * sum(v) / len(v)
assert m([10, 20, 60]) == m([10, 20, 60] * 2) == 66 and m([10, 20, 60, 60]) == 81 and 6 + 2 * 90 == 186 and 6 + 2 * 180 == 366
# 6 power sums
p = lambda v, k: sum(x ** k for x in v)
assert p([12, 20], 1) == p([15, 17], 1) == 32 and (p([12, 20], 2), p([15, 17], 2)) == (544, 514)
a, b = [11, 15, 16], [12, 13, 17]
assert p(a, 1) == p(b, 1) == 42 and p(a, 2) == p(b, 2) == 602 and (p(a, 3), p(b, 3)) == (8802, 8838)
# 7 settled ratio, and a square without loops
near(sqrt(4) / sqrt(2), 1.414); x = [1, 0, 0, 0]; seen = []
for _ in range(3): x = [(x[i - 1] + x[(i + 1) % 4]) / 2 for i in range(4)]; seen.append(x)
assert seen == [[0, .5, 0, .5], [.5, 0, .5, 0], [0, .5, 0, .5]]
# 8 reads and offset
assert 1 + 12 + 12 * 7 + 12 * 7 * 3 == 349 and 1 + 9 + 9 * 7 + 9 * 7 * 3 == 262 and (2 + 7, 0 + 7) == (9, 7)
# 9 pooling
f = lambda v: [max(v, 0), max(-v, 0), max(v - 2, 0)]; top = lambda v: [max(c) for c in zip(*map(f, v))]
assert top([-7, 4, -5]) == [4, 7, 2] and f(4) == [4, 0, 2] and top([3, 9]) == f(9) == [9, 0, 7]
# 10 GATv2
lr = lambda v: v if v >= 0 else .2 * v
for r, s, share, out in ((0, (3.6, 4.5, 6), (.069, .170, .761), 18.598), (16, (18, 16.5, 17.2), (.598, .133, .269), 14.550)):
    e = [.5 * lr(r + k) + lr(r - k) for k in (12, 15, 20)]; w = [exp(v - max(e)) for v in e]; w = [v / sum(w) for v in w]
    for got, want in zip(e + w, s + share): near(got, want)
    near(sum(v * k for v, k in zip(w, (12, 15, 20))), out)
# 11 gains and ridge
near(1 / .8 ** 2, 1.5625); near(1 / .25 ** 2, 16); near(.64 ** 2 / (.64 ** 2 + .01), .976); near(.0625 ** 2 / (.0625 ** 2 + .01), .281)
# 12 gates
near(3 * .9 * .8, 2.16); near(10 * .05 * .8, .4); near(.4 / 2.56, .16, .005); near(1.6 / 3.76, .43, .005); near(3 * .9 * .2 + 10 * .05 * .2, .64)
# 13 typed edges
assert [0, 3 * 5 - 2 * 3, 3 * -2] == [0, 9, -6] and 5 + -2 == 3
print('all practice answers recomputed')
