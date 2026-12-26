"""python test_learned_loss.py : checks of the programs. Prints one line for each."""
import time
import numpy as np
from beliefs import *; from losses import *; import penalties as P, formulas as F

r = np.random.default_rng(1)
def small_changes(f, x, h=1e-5): return np.array([(f(x + h * e) - f(x - h * e)) / (2 * h) for e in np.eye(len(x))])

z = 3 + 2 * r.normal(size=1_000_000) + (r.random(1_000_000) < .2) * r.exponential(8, 1_000_000)
drawn = np.where(z > 6, 3 * (z - 6), 6 - z).mean(); exact = expected_cost(3., 2., .2)
assert abs(drawn - exact) < .03; print('expected cost: exact %.3f, a million drawn trips %.3f' % (exact, drawn))
assert abs((density(np.arange(-20, 200, .01), 2., .2) * .01).sum() - 1) < 1e-6

who = commuters(r, 40); y, later = trips(r, who, 5), trips(r, who, 20); th = free_start([np.log(.1), 1.8]) + .05 * r.normal(size=14)
f = lambda t: judged(walk(t, y), later)[0].mean(); a, D = walk(th, y, slopes=True); s = (judged(a, later)[1][:, None] * D).mean(0)
gap = np.abs(s - small_changes(f, th)).max(); assert gap < 1e-4; print('slope of the judged score through 60 training steps: largest gap to small changes %.0e' % gap)

d = [np.log(.1), 1.8]; b = np.exp(d[0]); closed = (y.mean(1) + d[1] + b * AVERAGE) / (1 + b)
assert np.allclose(advice('squared + extra', d, y), closed); assert np.allclose(walk(free_start(d), np.clip(y, -4, 9), .3, 400), advice('squared + extra', d, np.clip(y, -4, 9)), atol=.3); print('place of rest of squared + extra equals its formula')
q = np.sort(y, 1); a = advice('own level', [-20, .75], y); assert np.allclose(a, q[:, 3], atol=1e-6); print('level .75 and no pull to the average: rests on the fourth of five trips')

w, X, t = P.make(r, 4, 8); lam, mu = np.exp(r.normal(size=7)), r.normal(size=7); direct = np.linalg.solve(X[0].T @ X[0] + np.diag(lam), X[0].T @ t[0] + lam * mu); assert np.allclose(P.solve(X, t, lam, mu)[0][0], direct)
w, X, t = P.make(r, 1000, 28); found = P.count_likely(X, t); assert np.allclose(found[1], P.MEAN, atol=.4) and np.allclose(found[0][[0, 1, 4]], P.BEST[[0, 1, 4]], rtol=.15); print('counted strengths from 1,000 commuters:', found[0].round(2), 'best', P.BEST.round(2))
assert F.value(('+', ('min', 'u', 4.), 1.), np.array([2., 9.])).tolist() == [3, 5]; print('formula tree: min(u, 4) + 1 at 2 and 9 gives 3 and 5')
print("all passed")
