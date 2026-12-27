"""Checks of lds.py. Run: python test_lds.py  (prints one line per check and 'all checks passed')."""
import numpy as np
from lds import (stationary_cov, simulate, kalman_filter, kalman_filter_plain, rts_smoother,
                 fixed_lag, two_step_fit, em, eig_summary, kalman_filter_trials, rts_smoother_trials,
                 em_trials)


def world(rng, n_neurons=30, turn=2 * np.pi / 10, keep=0.97, noise_sd=2.0):
    c, s = np.cos(turn), np.sin(turn)
    A = keep * np.array([[c, -s], [s, c]])
    Q = (1 - keep ** 2) * np.eye(2)
    C = rng.normal(0, 1, (n_neurons, 2))
    d = rng.normal(0, 0.5, n_neurons)
    R = np.full(n_neurons, noise_sd ** 2)
    return A, Q, C, d, R


def check(name, ok, detail=''):
    print(('PASS ' if ok else 'FAIL ') + name + (': ' + detail if detail else ''))
    if not ok:
        raise SystemExit(1)


rng = np.random.default_rng(7)
A, Q, C, d, R = world(rng)
chi, Y = simulate(rng, A, Q, C, d, R, 400)

S = stationary_cov(A, Q)
check('stationary spread solves S = A S A\' + Q', np.allclose(S, A @ S @ A.T + Q, atol=1e-12))

f = kalman_filter(Y, A, Q, C, d, R)
g = kalman_filter_plain(Y, A, Q, C, d, R)
dm = np.abs(f['mf'] - g['mf']).max(); dP = np.abs(f['Pf'] - g['Pf']).max(); dl = abs(f['ll'] - g['ll'])
check('Woodbury filter equals the plain filter', dm < 1e-9 and dP < 1e-9 and dl < 1e-7,
      'means %.1e, covariances %.1e, log-likelihood %.1e' % (dm, dP, dl))

Yg = Y.copy(); Yg[100:110] = np.nan; Yg[200, :20] = np.nan
f1 = kalman_filter(Yg, A, Q, C, d, R); g1 = kalman_filter_plain(Yg, A, Q, C, d, R)
check('missing readings handled alike in both forms', np.abs(f1['mf'] - g1['mf']).max() < 1e-9 and abs(f1['ll'] - g1['ll']) < 1e-7)
check('a gap grows the uncertainty', np.trace(f1['Pf'][109]) > np.trace(f1['Pf'][99]))

sub = kalman_filter(Y[:, :20], A, Q, C[:20], d[:20], R[:20])
Yh = Y.copy(); Yh[:, 20:] = np.nan
fh = kalman_filter(Yh, A, Q, C, d, R)
check('NaN readings equal leaving those neurons out', np.abs(sub['mf'] - fh['mf']).max() < 1e-12)

ms, Ps, Pc = rts_smoother(f, A)
check('smoother ends on the filter', np.allclose(ms[-1], f['mf'][-1]) and np.allclose(Ps[-1], f['Pf'][-1]))
check('the smoother is at least as sure as the filter',
      all(np.trace(Ps[t]) <= np.trace(f['Pf'][t]) + 1e-12 for t in range(len(Y))))
fl = fixed_lag(f, A, 0); fl_big = fixed_lag(f, A, len(Y))
check('lag 0 is the filter and a full lag is the smoother', np.allclose(fl, f['mf']) and np.allclose(fl_big, ms))

th = em(Y, 2, iters=60)
lls = np.array(th['lls'])
check('EM log-likelihood never falls', np.all(np.diff(lls) > -1e-6 * np.abs(lls[1:])), 'from %.2f to %.2f' % (lls[0], lls[-1]))
ev = eig_summary(th['A'])
check('EM recovers the turn and the fading', abs(ev[0][0] - 0.97) < 0.03 and abs(ev[0][1] - 2 * np.pi / 10) < 0.05,
      'modulus %.4f, angle %.4f' % ev[0])

ths = em(Y, 2, iters=40, scalar_A=True)
check('scalar_A keeps A a multiple of the identity', abs(ths['A'][0, 1]) < 1e-12 and abs(ths['A'][0, 0] - ths['A'][1, 1]) < 1e-12)

# inputs: zero input changes nothing; a known input is recovered
u0 = np.zeros((len(Y), 1)); B = np.array([[0.5], [0.0]])
f0 = kalman_filter(Y, A, Q, C, d, R, B=B, u=u0)
check('a zero input changes nothing', np.allclose(f0['mf'], f['mf']) and abs(f0['ll'] - f['ll']) < 1e-9)
r2 = np.random.default_rng(8)
u = (r2.random((1500, 1)) < 0.05).astype(float) * 3.0
chi2, Y2 = simulate(r2, A, Q, C, d, R, 1500, B=B, u=u)
tw = kalman_filter(Y2, A, Q, C, d, R, B=B, u=u); tn = kalman_filter(Y2, A, Q, C, d, R)
check('telling the filter the input raises the likelihood', tw['ll'] > tn['ll'], '%.1f against %.1f' % (tw['ll'], tn['ll']))
thu = em(Y2, 2, iters=80, u=u)
# B is known only up to the hidden coordinates: compare C B, which is fixed
cb_true = C @ B; cb_fit = thu['C'] @ thu['B']
rel = np.linalg.norm(cb_fit - cb_true) / np.linalg.norm(cb_true)
check('EM with an input recovers C B (coordinate-free)', rel < 0.2, 'relative error %.3f' % rel)
lu = np.array(thu['lls'])
check('EM with an input never falls', np.all(np.diff(lu) > -1e-6 * np.abs(lu[1:])))

# many equal-length trials
r3 = np.random.default_rng(9)
trials = [simulate(r3, A, Q, C, d, R, 120)[1] for _ in range(6)]
Ys = np.stack(trials)
ft = kalman_filter_trials(Ys, A, Q, C, d, R)
mst, Pst, Pct = rts_smoother_trials(ft, A)
dm = dl = ds = 0.0
for i, Yi in enumerate(trials):
    fi = kalman_filter(Yi, A, Q, C, d, R)
    msi, Psi, Pci = rts_smoother(fi, A)
    dm = max(dm, np.abs(ft['mf'][i] - fi['mf']).max(), np.abs(ft['Pf'] - fi['Pf']).max())
    dl = max(dl, abs(ft['ll_trials'][i] - fi['ll']))
    ds = max(ds, np.abs(mst[i] - msi).max(), np.abs(Pst - Psi).max(), np.abs(Pct - Pci).max())
check('batched filter equals the filter run trial by trial', dm < 1e-12 and dl < 1e-9, 'means/covariances %.1e, log-likelihood %.1e' % (dm, dl))
check('batched smoother equals the smoother run trial by trial', ds < 1e-12, '%.1e' % ds)
e1 = em(Y, 2, iters=25); e2 = em_trials(Y[None], 2, iters=25)
de = max(np.abs(e1[k] - e2[k]).max() for k in ('A', 'Q', 'C', 'd', 'R', 'm0', 'P0'))
dll = np.abs(np.array(e1['lls']) - np.array(e2['lls'])).max()
check('em_trials on one trial equals em', de < 1e-9 and dll < 1e-6, 'parameters %.1e, log-likelihood %.1e' % (de, dll))
et = em_trials(Ys, 2, iters=40); lt = np.array(et['lls'])
check('em_trials log-likelihood never falls', np.all(np.diff(lt) > -1e-6 * np.abs(lt[1:])), 'from %.2f to %.2f' % (lt[0], lt[-1]))
ut = (r3.random((6, 120, 1)) < 0.05).astype(float)
eu = em_trials(Ys, 2, iters=20, u=ut); lu2 = np.array(eu['lls'])
check('em_trials with an input never falls', np.all(np.diff(lu2) > -1e-6 * np.abs(lu2[1:])))
print('all checks passed')
