"""The same four-part fit two ways: written out by hand, and with scipy.optimize.least_squares.

One synthetic spectrum (N6's 1.2 MOhm electrode, n 0.90, leak 100 MOhm, 1 % scatter, 1 Hz to
100 kHz).  The hand-written route is Levenberg-Marquardt: linearise the residuals with a
numerical Jacobian, solve (J^T J + lam I) step = -J^T r, accept the step if the sum of squares
falls (and trust the linearisation more), otherwise reject it (and trust it less).
"""
import numpy as np
from scipy.optimize import least_squares

from fit import ELECTRODES, four_part, residuals

e = ELECTRODES[4]                                   # 1.2 MOhm, n 0.90, leak 100 MOhm
f = np.logspace(0, 5, 51)
rng = np.random.default_rng(7)
truth = four_part(f, e['r_s'], e['z_c'], e['n'], e['r_ct'])
measured = truth * (1 + 0.01 * (rng.normal(size=f.size) + 1j * rng.normal(size=f.size)) / np.sqrt(2))
start = np.array([np.log(abs(measured[-1])), np.log(abs(measured[30])), 0.8, np.log(abs(measured[0]))])


def by_hand(p, steps=200):
    lam = 1e-2
    r = residuals(p, f, measured, 4)
    for _ in range(steps):
        J = np.empty((r.size, p.size))
        for k in range(p.size):                     # numerical Jacobian, one column per parameter
            dp = np.zeros(p.size); dp[k] = 1e-6
            J[:, k] = (residuals(p + dp, f, measured, 4) - r) / 1e-6
        step = np.linalg.solve(J.T @ J + lam * np.eye(p.size), -J.T @ r)
        trial = p + step
        trial[2] = min(max(trial[2], 0.3), 1.0)     # keep the exponent in its range
        r_trial = residuals(trial, f, measured, 4)
        if r_trial @ r_trial < r @ r:
            p, r, lam = trial, r_trial, lam / 3
        else:
            lam *= 4
        if np.linalg.norm(step) < 1e-10:
            break
    return p, 0.5 * r @ r


hand, cost_hand = by_hand(start.copy())
lib = least_squares(residuals, start, args=(f, measured, 4), x_scale='jac')
names = ['R_s (ohm)', 'Z_c (ohm)', 'n', 'R_ct (ohm)']
true = [e['r_s'], e['z_c'], e['n'], e['r_ct']]
for k, name in enumerate(names):
    h = hand[k] if k == 2 else np.exp(hand[k])
    s = lib.x[k] if k == 2 else np.exp(lib.x[k])
    print(f"{name:11s} true {true[k]:.4g}   by hand {h:.4g}   scipy {s:.4g}")
print(f"half sum of squares: by hand {cost_hand:.6g}, scipy {lib.cost:.6g}")
