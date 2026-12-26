"""Checks of the slopes and of the learners. python test_slopes.py"""
from learners import *

r = np.random.default_rng(0); worlds = [World(1), World(2)]
net = Nets([1, 2], 8, 6); net.p = [a.astype(np.float64) for a in net.p]
for case in ("equal", "unequal"):
    x, mask, xq, yq = (np.stack(a) for a in zip(*[seasons(w.past, 3, case, r, Q=2) for w in worlds]))
    x, xq = x.astype(float), xq.astype(float)
    tests = [("through the season", lambda: oml_slope(net, x, .1 * mask, xq, yq))]
    if case == "equal": tests.append(("nearest average", lambda: mean_slope(net, x, xq, yq)))
    for name, f in tests:
        loss, g = f(); gap = 0
        for i in range(4):
            for _ in range(6):
                j = tuple(r.integers(0, s) for s in net.p[i].shape); e = 1e-5
                net.p[i][j] += e; a = f()[0][j[0]]; net.p[i][j] -= 2 * e; b = f()[0][j[0]]; net.p[i][j] += e
                gap = max(gap, abs((a - b) / (2 * e) - g[i][j]))
        print(f"{case:8s} {name:20s} largest gap to finite differences {gap:.1e}")
        assert gap < 1e-6
    # worlds side by side do not mix: other jars for world 1 leave the slope of world 0 alone
    g0 = oml_slope(net, x, .1 * mask, xq, yq)[1]; x2 = x.copy(); x2[1] = x2[1][::-1] * 1.5
    g1 = oml_slope(net, x2, .1 * mask, xq, yq)[1]
    assert all(np.allclose(a[0], b[0]) for a, b in zip(g0, g1)) and not np.allclose(g0[0][1], g1[0][1])
print("worlds trained side by side do not mix")

# sums do not depend on the order of the deliveries; steps do
w = worlds[0]; x, mask, xq, yq = seasons(w.val, 40, "unequal", np.random.default_rng(5)); o = np.random.default_rng(6).permutation(N)
back = np.argsort(o)                                     # name k of the shuffled season is name o[k] of the first one
c, E = averages(x, mask); c2, E2 = averages(x[:, o], mask[:, o])
a = with_spread(c, E, mask, xq, .1); b = with_spread(c2, E2, mask[:, o], xq, .1)[:, :, back]
print("averages with spread, other order of deliveries: largest change of a score", f"{np.abs(a - b).max():.1e}")
assert np.abs(a - b).max() < 1e-6
s1 = steps(x, mask, xq, yq, .01); s2 = steps(x[:, o], mask[:, o], xq, yq, .01)[:, :, back]
print("plain steps, other order: largest change of a score", f"{np.abs(s1 - s2).max():.2f}")
assert np.abs(s1 - s2).max() > .01
# very small weighted steps give the order of answers of "largest product with the average"
F = 4 * x / np.sqrt((x ** 2).sum(-1, keepdims=True)); Fq = 4 * xq / np.sqrt((xq ** 2).sum(-1, keepdims=True))
tiny = steps(F, mask, Fq, yq, 1e-5, weighted=True); c, _ = averages(F, mask); prod = Fq @ c.transpose(0, 2, 1)
print("tiny weighted steps against products with the averages: same answer for", f"{(tiny.argmax(2) == prod.argmax(2)).mean():.4f}", "of the exam jars")
assert (tiny.argmax(2) == prod.argmax(2)).mean() > .999
# the running form of the spread table equals the table built at once
X = x[0, 0][mask[0, 0] > 0].astype(float); m = np.zeros(D); S = np.zeros((D, D))
for n, v in enumerate(X, 1):
    old = m.copy(); m += (v - m) / n; S += np.outer(v - old, v - m)
print("spread table kept as a running sum against the table built at once:", f"{np.abs(S - (X - X.mean(0)).T @ (X - X.mean(0))).max():.1e}")
assert np.allclose(S, (X - X.mean(0)).T @ (X - X.mean(0)))
print("all checks passed")
