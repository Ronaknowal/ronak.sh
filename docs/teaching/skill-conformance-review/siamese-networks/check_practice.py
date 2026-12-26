"""python -B check_practice.py : every hand calculation of the page and of its practice answers."""
import math
import numpy as np
ok = lambda a, b, d=0.005: (_ for _ in ()).throw(AssertionError((a, b))) if abs(a - b) > d else None
n = lambda a, b: float(np.linalg.norm(np.subtract(a, b)))
f = lambda x: (x[0] - x[2], x[1] + x[2]); g = lambda x: (x[0] + x[1], x[2] - x[1]); a, b, c = (3, 1, 2), (4, 1, 2), (1, 3, 1)
assert (f(a), f(b), f(c)) == ((1, 3), (2, 3), (0, 4)); ok(n(f(a), f(b)), 1); ok(n(f(a), f(c)), 1.41)
ok(n(f(c), g(c)), 7.21); ok(n(f(c), g(a)), 5); ok(n(f(c), g(b)), 5.83); ok(n(f(a), g(b)), 4.47); ok(n(f(b), g(a)), 2.83)
assert 1600 * math.comb(8, 2) == 44800 and math.comb(12800, 2) - 44800 == 81868800 and math.comb(128, 2) == 8128 and 32 * 6 == 192 and 8128 - 192 == 7936 and 400 * 28 == 11200
D = np.linspace(0, 1, 1001); assert abs(D[np.argmin(D**2 + (1 - D)**2)] - .5) < 1e-9; ok(31 / 1759, .018)
assert (60 * 50 / 20, 60 * 50 / 15, 60 * 50 / 30) == (150, 200, 100)
# 1
F = lambda k: (k[0] - k[1], k[1] + k[2]); G = lambda k: (k[0] - k[1], k[1] - k[2]); p, q, r = (5, 2, 1), (6, 3, 1), (4, 4, 2)
assert (F(p), F(q), F(r), G(p), G(q)) == ((3, 3), (3, 4), (0, 6), (3, 1), (3, 2)); ok(n(F(p), F(q)), 1); ok(n(F(p), F(r)), 4.24); ok(n(F(q), F(r)), 3.61)
ok(n(F(p), G(q)), 1); ok(n(F(q), G(p)), 3); ok(n(F(p), G(p)), 2)
# 2
assert math.comb(100, 2) == 4950 and 20 * math.comb(5, 2) == 200
pull = (.09 + .25) / 2; push = np.maximum(0, 1 - np.array([.6, 1.1, .8, 1.3]))**2
ok(pull, .17); ok(pull + push.mean(), .22, 1e-9); ok(pull + push[push > 0].mean(), .27, 1e-9); ok(pull + (.16 + .04 + .16 + 0) / 4, .26, 1e-9)
# 3, 4
ok((3 - .95 * 2) / .05, 22, 1e-6)
assert [2 * 40 + 3 * 15, 6 * 40, 30 * 3 + 2 * 15, 30 * 5 + 15, 18 * 3 + 2 * 15] == [125, 240, 120, 165, 84]
assert 84 + 40 > 120 and 84 + 40 - 3 > 120   # one wrong umbrella a day, also if the clerk is spared three
# 5, 6
D = np.linspace(0, .8, 801); L = D**2 + (.8 - D)**2; ok(D[L.argmin()], .4, 1e-9); ok(L.min(), .32, 1e-9)
s = lambda v: 1 / (1 + math.exp(-v)); same, same2, diff = (.2, .9), (.1, .5), (.8, .1); ok(sum(same), 1.1); ok(sum(same2), .6); ok(sum(diff), .9)
score = lambda v: 2.5 - 5 * v[0]; ok(score(same), 1.5); ok(score(same2), 2); ok(score(diff), -1.5); ok(s(1.5), .82); ok(s(2), .88); ok(s(-1.5), .18)
# library: cosine margin to distance
ok((2 - 2 * .5) ** .5, 1); assert 7 * 5 * 3 * 9 * 7 == 6615
print("all hand calculations hold")
