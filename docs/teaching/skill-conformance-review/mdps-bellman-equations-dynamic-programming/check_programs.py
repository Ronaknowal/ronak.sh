"""Tests of the shipped programs and of the numbers quoted in the lesson. Run: python -B check_programs.py"""
import importlib.util
import sys
from fractions import Fraction as F
from pathlib import Path
import numpy as np

public = Path(__file__).resolve().parents[4] / "public/learn-code"
sys.path.insert(0, str(public / "mdp"))
from courier_grid import CELLS, INDEX, LIVE, CourierGrid, build
from hours_left import P as B, r as rb, work_backwards
from value_of_a_policy import BOTTOM_ROUTE, TOP_ROUTE, always, value_of

count = 0
def check(name, ok):
    global count
    count += 1
    assert ok, name

P, R = build()
r = (P * R).sum(2)
near = lambda a, b, d: abs(a - b) <= 0.5 * 10 ** -d + 1e-9

# The world, by hand
right = P[INDEX[0, 2], 3]
check("slips", np.allclose([right[INDEX[0, 2]], right[INDEX[1, 2]], right[INDEX[0, 3]]], [.1, .1, .8]))
check("wall holds", np.isclose(P[INDEX[1, 0], 3, INDEX[1, 0]], .8))
check("rows", np.allclose(P.sum(2), 1) and (P >= 0).all())
check("endings pay nothing", np.allclose(r[LIVE:], 0))
env = CourierGrid()
for bad in (lambda: env.step(0), lambda: (env.reset(seed=0), env.step(4)), lambda: (env.reset(seed=0), env.step(-1))):
    try:
        bad(); check("refuses", False)
    except (RuntimeError, ValueError):
        check("refuses", True)
a = [env.reset(seed=5)] + [env.step(3) for _ in range(3)]
b = [env.reset(seed=5)] + [env.step(3) for _ in range(3)]
check("same seed, same episode", a == b)

# Values against the module's shared list and against repeated backups
v, q = value_of(always(TOP_ROUTE), P, R)
shared = {(0, 0): 3.78, (0, 1): 5.90, (0, 2): 8.11, (1, 0): 2.10, (1, 2): 4.22, (2, 0): .62, (2, 1): .57, (2, 2): 2.04, (2, 3): -.59}
check("shared values", all(near(v[INDEX[c]], x, 2) for c, x in shared.items()))
def repeated(end):
    w = np.zeros(LIVE + 2); w[LIVE:] = end
    for _ in range(600):
        w[:LIVE] = (r + .9 * P @ w)[:LIVE].max(1)
    return w
check("repeated backups agree", np.allclose(repeated(0), v))
check("a wrong ending value is noticed", not np.allclose(repeated(1)[:LIVE], v[:LIVE], atol=.05))
low = value_of(always(BOTTOM_ROUTE), P, R)[0]
check("worked backup", near(-1 + .9 * (.8 * .57 + .1 * 2.10 - .1 * .44), -.44, 2) and near(low[5], -.44, 2))
check("matrix row", near(.91 * low[5] - .72 * low[6] - .09 * low[3], -1, 9))
steps = work_backwards(P, r, 20, .9)
gap = lambda h: np.abs(steps[h - 1][3] - v).max()
check("10 and 20 moves left", gap(10) < .06 and gap(20) < 1e-5)

# Section 1 to 5
check("greedy costs about 1.2 of 15", near(15 - 13.802, 1.2, 1))
check("five hours", 2 * 32768 ** 2 > 2e9)
g = F(20, 23)
easy, rush = 3 * (1 - F(3, 5) * g) / ((1 - g) * (1 - F(2, 5) * g)), 5 * (1 - F(3, 5) * g) / ((1 - g) * (1 + F(1, 10) * g))
check("tie at 20/23", easy == rush)
for gamma, want in ((.5, (5.25, 6.67)), (.9, (21.56, 21.10))):
    got = [np.linalg.solve(np.eye(2) - gamma * np.array([B[0, k], B[1, 0]]), [rb[0, k], rb[1, 0]])[0] for k in (0, 1)]
    check("discount pair", all(near(x, y, 2) for x, y in zip(got, want)))
check("nine cells, 20 parcels", near(9 * 2 ** 20 / 1e6, 9.4, 1))

# Practice
def returns(rewards, gamma):
    out, total = [], 0
    for x in reversed(rewards):
        total = x + gamma * total; out.append(total)
    return out[::-1]
check("practice 2", returns([2, -3, 0, 10], F(1, 2)) == [F(7, 4), F(-1, 2), 5, 10] and np.allclose(returns([2, -3, 0, 10], .8), [4.72, 3.4, 8, 10]))
rich = poor = F(0); table = []
for _ in range(3):
    qr = (8 + F(3, 4) * rich + F(1, 4) * poor, 2 + rich); qp = (1 + F(1, 2) * poor, -3 + rich)
    rich, poor = max(qr), max(qp); table.append([*map(float, qr + qp)])
check("practice 3", table == [[8, 2, 1, -3], [14.25, 10, 1.5, 5], [19.9375, 16.25, 3.5, 11.25]])
def corridor(end):
    out, x = [], end
    for k in range(4):
        x = (11 if k == 0 else -1) + .8 * x; out.append(x)
    return out
check("practice 4", np.allclose(corridor(12), [20.6, 15.48, 11.384, 8.1072]) and np.allclose(corridor(0), [11, 7.8, 5.24, 3.192]))
rng = np.random.default_rng(0)
for _ in range(200):
    M, c, k = rng.dirichlet(np.ones(5), 5), rng.normal(size=5), rng.uniform(.1, .95)
    solve = lambda c: np.linalg.solve(np.eye(5) - k * M, c)
    check("practice 5", np.allclose(solve(c + 4), solve(c) + 4 / (1 - k)) and np.allclose(solve(3 * c), 3 * solve(c)) and np.allclose(solve(-c), -solve(c)))

# Copies of the grid in other folders
for path in public.glob("*/courier_grid.py"):
    if path.parent.name == "mdp":
        continue
    spec = importlib.util.spec_from_file_location("copy_" + path.parent.name.replace("-", "_"), path)
    other = importlib.util.module_from_spec(spec); spec.loader.exec_module(other)
    if hasattr(other, "build"):
        same = [np.array_equal(x, y) for x, y in zip(other.build(), (P, R))]
        print(path.parent.name, "copy: arrays equal", same, "| file identical", path.read_bytes() == (public / "mdp/courier_grid.py").read_bytes())
    else:
        print(path.parent.name, "copy has no build()")
print(count, "checks passed")
