"""python -B check_practice.py : every number worked out by hand on the page and in the practice."""
import numpy as np
near = lambda a, b, d=3: np.testing.assert_allclose(a, b, atol=.5 * 10 ** -d + 1e-12)
sig = lambda s: 1 / (1 + np.exp(-np.asarray(s, float)))
# section 2: 10.5 and 15.5 around 13; section 4: counting, softmax, slopes, floors
near(abs(10.5 - 13), abs(15.5 - 13))
true = (1 - np.exp(-.5)) / (1 - np.exp(-3.5))
assert round(1000 * true) == 406 and round(4000 / 12) == 333 and round(19000 / 12) == 1583
near(406 / 739, .55, 2); near(406 / (406 + 1583), .20, 2)
near(np.exp([-1, 2, -.5]) / np.exp([-1, 2, -.5]).sum(), [.04, .88, .07], 2); near([3, 3, 3], np.array([2, 5, 2.5]) - [-1, 2, -.5])
r = sig(-4); near(r, .018); near(r - 1, -.98, 2); near(2 * (r - 1) * r * (1 - r), -.035); near(.2 * .8, .16)
assert 80 * 64 + 64 * 64 + 64 == 9280 and 160 * 64 + 64 * 64 + 64 == 14400
assert 4 * 64 + 64 + 64 * 64 + 64 + 64 + 1 == 4545
# deeper 1
def bells(q, e, B=4, W=1):
    T = B + W
    return .5 * np.log(T * T / (T * T - B * B)) + (q * q + e * e) / (2 * T) - (T * (q * q + e * e) - 2 * B * q * e) / (2 * (T * T - B * B))
from scipy.stats import multivariate_normal as mvn, norm
for q, e in ((0, 0), (4, 4), (1.3, -2)):
    near(bells(q, e), mvn([0, 0], [[5, 4], [4, 5]]).logpdf([q, e]) - norm(0, 5 ** .5).logpdf(q) - norm(0, 5 ** .5).logpdf(e), 9)
near([bells(0, 0), bells(4, 4)], [.51, 1.93], 2)
# deeper 2
f = lambda L: 2.0 ** (-2 * L)
near([1e7 * abs(f(11) - f(10)), 1e7 * abs(f(11) - f(15))], [7.2, 2.4], 1)
q = np.random.default_rng(0).uniform(6, 18, 5000); assert (abs(f(q) - f(q + 12)) < abs(f(q) - f(q - .5))).all()
# practice 1
boots = np.array([[23, 8], [19, 8], [21, 6]], float); spring = np.array([22, 8.])
assert ((boots - spring) ** 2).sum(1).tolist() == [1, 9, 5]
def boot(q, e): return 3 - 4 * np.maximum(0, e[..., 0] - q[..., 0]) - .5 * np.maximum(0, q[..., 0] - e[..., 0]) - abs(q[..., 1] - e[..., 1])
assert boot(spring, boots).tolist() == [-1, 1.5, .5]; near(sig([-1, 1.5, .5]), [.269, .818, .622])
assert boot(boots, spring).tolist() == [2.5, -9, -3]
# practice 2, 3, 4
near(.1 * .9, .09); near(16 / 20, .8); near(16 / 35, .457); near(19 / 23, .826); near(16 / 16 * 19 / (19 + 19), .5)
assert 10000 * 40 == 400000 and 10000 * 14400 == 144_000_000 and 400000 + 100 * 14400 == 1_840_000
print("all numbers by hand agree")
