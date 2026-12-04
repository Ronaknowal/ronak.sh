"""Recompute the changed practice tasks A, E, F, I, J, K, M and N.

Run with `python -B practice-check.py`; it prints every number the hints and
solutions state and asserts the exact fractions where one exists.
"""
from fractions import Fraction as F
import math

# A. Four members, weights 2, 1, 1, 1, class-1 probabilities .7, .45, .35, .2.
p = [F(7, 10), F(45, 100), F(35, 100), F(2, 10)]
for weights in ([2, 1, 1, 1], [3, 1, 1, 1]):
    total = sum(weights)
    hard = F(sum(w for w, q in zip(weights, p) if q > F(1, 2)), total)
    soft = sum(F(w) * q for w, q in zip(weights, p)) / total
    print('A', weights, 'hard share', hard, float(hard), 'soft', soft, float(soft))
assert F(2 * 7, 10) + F(45 + 35 + 20, 100) == F(24, 10)

# E. Masses on rows 1-6; the stump is wrong on rows 1 and 6.
D = [F(25, 100), F(15, 100), F(15, 100), F(15, 100), F(2, 10), F(1, 10)]
wrong = [True, False, False, False, False, True]
eps = sum(d for d, w in zip(D, wrong) if w)
alpha = 0.5 * math.log((1 - eps) / eps)
Z = 2 * math.sqrt(eps * (1 - eps))
after = [d / (2 * eps) if w else d / (2 * (1 - eps)) for d, w in zip(D, wrong)]
print('E eps', eps, 'alpha', round(alpha, 6), 'Z', round(Z, 6), 'next', after, [round(float(a), 6) for a in after], 'sum', sum(after))
assert sum(after) == 1 and sum(a for a, w in zip(after, wrong) if w) == F(1, 2)
check = [float(d) * math.exp(-alpha * (-1 if w else 1)) / Z for d, w in zip(D, wrong)]
assert all(abs(c - float(a)) < 1e-12 for c, a in zip(check, after))

# F. Edges gamma_t = .3/(t+1) for t >= 1.
tail = 0.09 * (math.pi ** 2 / 6 - 1)
print('F sum gamma^2', round(tail, 6), 'limit exp(-2 sum)', round(math.exp(-2 * tail), 6), 'first edge', 0.15)

# I. Non-uniform exact law.
mass = {('L', 'L'): F(4, 10), ('L', 'H'): F(1, 10), ('H', 'L'): F(1, 10), ('H', 'H'): F(4, 10)}
chance = {('L', 'L'): F(1, 10), ('L', 'H'): F(1, 2), ('H', 'L'): F(1, 2), ('H', 'H'): F(9, 10)}
def group_rate(states):
    m = sum(mass[s] for s in states)
    return sum(mass[s] * chance[s] for s in states) / m
fa = {level: group_rate([s for s in mass if s[0] == level]) for level in 'LH'}
fb = {level: group_rate([s for s in mass if s[1] == level]) for level in 'LH'}
mean = {s: (fa[s[0]] + fb[s[1]]) / 2 for s in mass}
print('I member forecasts A', fa, 'B', fb, 'mean', mean)
groups = {}
for s, f in mean.items():
    groups.setdefault(f, []).append(s)
for f, states in sorted(groups.items()):
    print('I mean forecast', f, float(f), 'states', states, 'event rate', group_rate(states), float(group_rate(states)))
def brier(forecast):
    return sum(mass[s] * (chance[s] * (1 - forecast(s)) ** 2 + (1 - chance[s]) * forecast(s) ** 2) for s in mass)
ra, rb, rm = brier(lambda s: fa[s[0]]), brier(lambda s: fb[s[1]]), brier(lambda s: mean[s])
print('I Brier A', ra, float(ra), 'B', rb, float(rb), 'mean', rm, float(rm))

# J. Three members, quadratic context weights.
A, B, C, z = 2, 6, 4, F(1, 4)
w = [(1 - z) ** 2, 2 * z * (1 - z), z ** 2]
print('J weights', w, 'output', w[0] * A + w[1] * B + w[2] * C, float(w[0] * A + w[1] * B + w[2] * C))

# K. B = 4 bases, K = 6 folds, n = 1450 rows; latencies 3, 7, 2, 5 ms, meta 1.5 ms.
bases, folds, n = 4, 6, 1450
held = [n // folds + (1 if i < n % folds else 0) for i in range(folds)]
train = [n - h for h in held]
fold_work = bases * sum(train)
full_work = bases * n
print('K held', held, 'train', train, 'fold fits', bases * folds, 'fold work', fold_work, 'full work', full_work, 'total', fold_work + full_work, 'BnK', bases * n * folds)
assert fold_work == bases * n * (folds - 1)
lat, meta = [3, 7, 2, 5], 1.5
print('K sequential', sum(lat) + meta, 'parallel', max(lat) + meta)

# M. Four named classes, one missing from the member.
returned = dict(zip(['blue', 'silver', 'amber'], [F(5, 10), F(2, 10), F(3, 10)]))
order = ['amber', 'blue', 'silver', 'violet']
print('M aligned', [returned.get(name, F(0)) for name in order])

# N. Project a four-coordinate vector onto the simplex.
v = [0.9, -0.2, 0.5, 0.1]
u = sorted(v, reverse=True)
active, tau = 0, None
for j in range(1, len(u) + 1):
    t = (sum(u[:j]) - 1) / j
    print('N prefix', j, 'u_j', u[j - 1], 'tau', round(t, 6), 'active?', u[j - 1] > t)
    if u[j - 1] > t:
        active, tau = j, t
proj = [max(x - tau, 0) for x in v]
pos = [max(x, 0) for x in v]
clip = [x / sum(pos) for x in pos]
d = lambda a: sum((x - y) ** 2 for x, y in zip(v, a))
print('N projection', [round(x, 6) for x in proj], 'distance', round(d(proj), 6), 'clip', [round(x, 6) for x in clip], 'distance', round(d(clip), 6))
