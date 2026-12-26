"""Slow, plain forms of every formula, compared with the ones in kiosks.py."""
import numpy as np
from kiosks import *


def close(a, b, tolerance=1e-7):
    assert np.allclose(a, b, atol=tolerance, rtol=tolerance), np.abs(np.asarray(a) - b).max()


rng = np.random.default_rng(5)
kiosks = Kiosks(rng, 50)
x, chance = days(rng, 50, 6)

# every change has the promised typical height, and leaves the other days alone
for kind in SHAPES:
    added = kiosks.changed(kind, 2).boxes(GRID[None]) - kiosks.boxes(GRID[None])
    close(np.sqrt((added ** 2).mean(1)), 2)
    if kind in ("cold",):
        assert (added[:, GRID >= 0.4] == 0).all()
    if kind in ("warm drill",):
        assert (added[:, GRID < 0.4 - 1e-9] == 0).all()

# adapt: against the textbook form with inverses, and the chance against the density of the notes
y = kiosks.boxes(x) + chance
A = rng.normal(size=(NUMBERS, NUMBERS))
m, S, s2 = rng.normal(size=NUMBERS), A @ A.T / NUMBERS + 0.1 * EYE, 1.7
w, surprise, chance_of = adapt(x, y, 0.2, m, S, s2)
for i in range(5):
    P = describe(x[i], 0.2)
    close(w[i], np.linalg.solve(np.linalg.inv(S) + P.T @ P / s2, np.linalg.solve(S, m) + P.T @ y[i] / s2))
    C = P @ S @ P.T + s2 * np.eye(6)
    r = y[i] - P @ m
    close(surprise[i], r @ np.linalg.inv(C) @ r)
    close(chance_of[i], -0.5 * (r @ np.linalg.inv(C) @ r + np.log(np.linalg.det(C))))

# fine-tuning: against the steps, one by one
past = {0.2: (m, S, s2)}
walk = np.tile(m, (50, 1))
P = describe(x, 0.2)
for _ in range(20):
    walk = walk + 0.1 * np.einsum("nki,nk->ni", P, y - np.einsum("nki,ni->nk", P, walk)) / 6
close(fine_tuned(x, y, 0.2, 20, past), walk)

# busy factor: the best factor for squared error plus dial * (factor - 1)^2
factor = busy_factor(x, y, 0.2, 7.0, past)[:, 0] / m[0]
usual = P @ m
cost = lambda c: ((y - c[:, None] * usual) ** 2).sum(1) + 7.0 * (c - 1) ** 2
assert (cost(factor) <= cost(factor + 0.01)).all() and (cost(factor) <= cost(factor - 0.01)).all()

# own notes: adding a constant to all notes adds it to the forecast; two beliefs lie between their parts
close(own_notes(x, y + 3, 0.2, 10, past) @ describe(GRID, 0.2).T, own_notes(x, y, 0.2, 10, past) @ describe(GRID, 0.2).T + 3)
close(two_beliefs(x, y, 0.2, (3.0, 0), past), learned_habit(x, y, 0.2, 0, past))

# expectation-maximisation: the past notes never get less likely, and a known family is found again
px, py = past_notes(1)
fits = [adapt(px, py, 0.2, *learn_habit(px, py, 0.2, rounds=t))[2].sum() for t in (1, 5, 20, 80, 200)]
assert all(b >= a - 1e-3 for a, b in zip(fits, fits[1:])), fits
true_w = rng.multivariate_normal(m, S, 4000)
fx = rng.uniform(0, 1, (4000, 20))
fy = np.einsum("nki,ni->nk", describe(fx, 0.2), true_w) + rng.normal(0, 1, fx.shape)
_, _, found = learn_habit(fx, fy, 0.2, rounds=60)
assert abs(found - 1) < 0.03, found

# the same world comes out the same, and hill kiosks change only their own notes
a, b = past_notes(1), past_notes(1, hills=12, hill_size=3)
assert (a[0] == b[0]).all() and (a[1][12:] == b[1][12:]).all() and (a[1][:12] != b[1][:12]).any()
print("all tests passed")
