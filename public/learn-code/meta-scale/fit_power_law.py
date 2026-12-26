"""Fit a power law to the variety curve, then test it outside the fitted range.

The shape is the one the published Scaling Laws lesson uses:

    forecast miss(V) = E + A * V ** (-alpha)

Fitted on the **medians** at V = 8, 12, 16 and 32 (medians, because at eight
kinds a few unlucky notebooks carry the mean), and tested at V = 64 and 256,
which the fit never sees.  Written down before the final run.

The fit is a damped Gauss-Newton loop on the logarithms of the three numbers,
so that all three stay positive.  SciPy's least_squares is run beside it on the
same residuals as an independent implementation, when SciPy is there.

    python fit_power_law.py                 reads runs/results.json
    python fit_power_law.py --rule "the list rule"
"""
import os

for _v in ('OMP_NUM_THREADS', 'OPENBLAS_NUM_THREADS', 'MKL_NUM_THREADS',
           'NUMEXPR_NUM_THREADS'):
    os.environ.setdefault(_v, '1')

import json
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
FIT_ON = (8, 12, 16, 32)
HOLD_OUT = (64, 256)


def predict(theta, v):
    """theta = (ln E, ln A, ln alpha)."""
    E, A, alpha = np.exp(theta)
    return E + A * v ** (-alpha)


def residuals(theta, v, y):
    return predict(theta, v) - y


def jacobian(theta, v):
    """Columns: d residual / d ln E, / d ln A, / d ln alpha."""
    E, A, alpha = np.exp(theta)
    term = A * v ** (-alpha)
    return np.stack([np.full_like(v, E), term, -term * alpha * np.log(v)], axis=1)


def fit(v, y, start=(1.0, 10.0, 0.5), rounds=200):
    """Damped Gauss-Newton.  Returns theta and the sum of squared residuals."""
    theta = np.log(np.array(start, dtype=float))
    damp = 1e-3
    r = residuals(theta, v, y)
    cost = float(r @ r)
    for _ in range(rounds):
        J = jacobian(theta, v)
        step = np.linalg.solve(J.T @ J + damp * np.eye(3), -J.T @ r)
        trial = theta + step
        rt = residuals(trial, v, y)
        ct = float(rt @ rt)
        if ct < cost:
            theta, r, cost, damp = trial, rt, ct, max(damp * 0.3, 1e-12)
        else:
            damp *= 10.0
            if damp > 1e12:
                break
    return theta, cost


def run(rule, rows):
    v_all = np.array(sorted(int(v) for v in rows), dtype=float)
    med = {int(v): float(np.median(rows[v][rule])) for v in rows}
    v_fit = np.array(FIT_ON, dtype=float)
    y_fit = np.array([med[int(v)] for v in FIT_ON])
    best = None
    for s in ((1.0, 10.0, 0.5), (5.0, 50.0, 1.0), (10.0, 5.0, 0.2)):
        theta, cost = fit(v_fit, y_fit, start=s)
        if best is None or cost < best[1]:
            best = (theta, cost)
    theta, cost = best
    E, A, alpha = np.exp(theta)
    print('rule: %s' % rule)
    print('  fitted on the medians at V = %s' % (FIT_ON,))
    print('  E = %.4f   A = %.4f   alpha = %.4f   sum of squared residuals %.3g'
          % (E, A, alpha, cost))
    try:
        from scipy.optimize import least_squares
        out = least_squares(residuals, theta, args=(v_fit, y_fit))
        print('  SciPy least_squares on the same residuals: E = %.4f  A = %.4f'
              '  alpha = %.4f  (largest gap %.2e)'
              % (*np.exp(out.x), float(np.max(np.abs(np.exp(out.x) - np.exp(theta))))))
    except ImportError:
        print('  SciPy is not installed here; the hand-written fit stands alone.')
    print('    V   measured median   fitted   signed residual (fitted - measured)')
    for v in v_all:
        p = predict(theta, np.array([v]))[0]
        m = med[int(v)]
        mark = 'fitted on' if int(v) in FIT_ON else ('HELD OUT' if int(v) in HOLD_OUT
                                                     else '')
        print('  %4d   %13.3f   %6.3f   %+8.3f   %s' % (int(v), m, p, p - m, mark))
    held = [int(v) for v in HOLD_OUT if int(v) in med]
    if held:
        err = [predict(theta, np.array([float(v)]))[0] - med[v] for v in held]
        print('  held-out mean absolute error %.3f cm; signed %s'
              % (float(np.mean(np.abs(err))),
                 ', '.join('%+.3f at V = %d' % (e, v) for e, v in zip(err, held))))
    return dict(E=float(E), A=float(A), alpha=float(alpha), cost=cost,
                medians=med, fit_on=list(FIT_ON), held_out=list(HOLD_OUT))


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    path = os.path.join(HERE, 'runs', 'results.json')
    with open(path, encoding='utf-8') as f:
        data = json.load(f)
    rows = data['variety two clouds']
    want = sys.argv[sys.argv.index('--rule') + 1] if '--rule' in sys.argv else None
    out = {}
    for rule in ([want] if want else ['the careful pull', 'the list rule', 'two pulls']):
        out[rule] = run(rule, rows)
        print()
    with open(os.path.join(HERE, 'runs', 'fit.json'), 'w', encoding='utf-8') as f:
        json.dump(out, f, indent=1)
    print('wrote runs/fit.json')
