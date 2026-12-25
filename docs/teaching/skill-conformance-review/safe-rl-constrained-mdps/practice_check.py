"""python -B practice_check.py : the numbers and the code of the practice solutions."""
import contextlib, io, itertools, math, os, re, sys
import numpy as np
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
page = open("src/learn/data/topics/safe-rl.jsx", encoding="utf8").read()
# 1. ambulance: search over shares, not the formula
x = np.linspace(0, 1, 100001); ok = 3 * x <= 1.2 + 1e-12; minutes = 12 - 4 * x
i = np.argmin(np.where(ok, minutes, 99)); assert np.isclose(x[i], .4) and np.isclose(minutes[i], 10.4)
for unit, price in ((1, 4 / 3), (60, 80)):
    rough = lambda c: unit * 8 + 3 * c < unit * 12
    assert rough(price * .999) and not rough(price * 1.001)
assert 60 * 8 + 3 * 4 / 3 < 60 * 12
# 2. sprayer: 1,000 days
A, B = np.r_[np.zeros(950), np.full(50, 20.)], np.ones(1000)
tests = lambda d: (d.mean() <= 1, (d > 5).mean() <= .02, np.sort(d)[-100:].mean() <= 5)
assert tests(A) == (True, False, False) and tests(B) == (True, True, True) and np.sort(A)[-100:].mean() == 10
# 3. log: a price path that never touches 0
rng = np.random.default_rng(0); e = rng.normal(0, .01, 200); e += .15 - e.mean()
nu = np.cumsum(.1 * e); assert nu.min() > 0 and np.isclose(nu[-1], 3) and np.isclose(e.sum(), 30)
e = np.r_[rng.uniform(.2, .8, 100), -rng.uniform(.05, .35, 100)]; e[:100] += .5 - e[:100].mean(); e[100:] -= .2 + e[100:].mean()
nu = np.cumsum(.1 * e); assert np.isclose(nu[-1], 3) and np.isclose(nu[99], 5) and nu.argmax() == 99 and nu[99:].min() >= 3 - 1e-9 and (e[:100] > 0).all() and (e[100:] < 0).all()
assert np.allclose([.5 + e[:100].mean(), .5 + e[100:].mean()], [1., .3])
# 6. trips
assert round(100 * (1 - .05 ** (1 / 60)), 1) == 4.9 and .995 ** 598 <= .05 < .995 ** 597 and round(math.log(.05) / math.log(.995), 1) == 597.6
# 7. the program printed on the page prints the output printed on the page; coins counted by the program over visits
code = re.search(r'filename="two_limits\.py">\{`(.*?)`\}', page, re.S).group(1).replace("\\`", "`")
want = re.search(r'two_limits\.py: output">\{`(.*?)`\}', page, re.S).group(1)
sys.path.insert(0, "public/learn-code/safe-rl")
out, names = io.StringIO(), {}
with contextlib.redirect_stdout(out):
    exec(code, names)
assert out.getvalue().strip() == want.strip(), out.getvalue()
# 7. where the coins sit: gaps between the choices at the two printed prices
r, c, w, knock, wait = names["reward"], names["cost"], names["waits"], *-names["answer"].ineqlin.marginals
assert np.isclose(r[1, 2] - r[1, 1], 2) and np.isclose(c[1, 2] - c[1, 1], .9) and round(2 / .9, 2) == 2.22 and round(.9 * knock, 2) == 3.68
V, ties = np.zeros(2), []
for h in range(6):
    Q = r - knock * c - wait * w + (names["P"] @ V if h else 0); V = Q.max(1)
    ties += [(h + 1, load) for load in range(2) if (Q[load] > V[load] - 1e-6).sum() > 1]
assert ties == [(3, 1), (4, 0)], ties
print("practice: all checks passed")
