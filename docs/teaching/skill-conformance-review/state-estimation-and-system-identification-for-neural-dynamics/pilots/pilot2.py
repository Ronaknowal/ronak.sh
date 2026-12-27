"""Pilot 2: identifiability, observability, smoothing lag, residual checks. Pilot seeds only."""
import sys, time, json
import numpy as np
from lds import *

part = sys.argv[1]
t0 = time.process_time()
out = {}


def align(C_fit, C_true):
    """T with C_fit ~ C_true T  (least squares), so fitted state = T true state in these coordinates."""
    T = np.linalg.lstsq(C_true, C_fit, rcond=None)[0]
    return T


if part == 'starts':
    # (a) ten random EM starts on one data set: fitted A differ, eigenvalues and likelihood agree
    rng = np.random.default_rng(11)
    w = make_world(rng, period=10)
    x, y = simulate(rng, w, 3000)
    ytr, yte = y[:1000], y[1000:]
    rows = []
    for s in range(10):
        r = np.random.default_rng(100 + s)
        init = dict(A=r.normal(0, 0.5, (2, 2)), Q=np.eye(2), C=r.normal(0, 1, (30, 2)), d=ytr.mean(0), R=np.full(30, 4.0))
        th = em(ytr, 2, iters=300, init=init, tol=1e-9)
        ev = np.linalg.eigvals(th['A'])
        kf = kalman(y, th['A'], th['Q'], th['C'], th['d'], th['R'])
        U = ((yte - (kf['mp'] @ th['C'].T + th['d'])[1000:]) ** 2).mean() / ((yte - ytr.mean(0)) ** 2).mean()
        T = align(th['C'], w['C'])
        rows.append(dict(start=s, iters=len(th['lls']), ll_train=th['lls'][-1], U_test=U, A=th['A'].round(3).tolist(),
                         C0=th['C'][0].round(3).tolist(), eig_mod=float(abs(ev[0])), eig_angle=float(abs(np.angle(ev[0]))),
                         TAT=(np.linalg.inv(T) @ th['A'] @ T).round(3).tolist() if abs(np.linalg.det(T)) > 1e-6 else None))
        print(rows[-1], flush=True)
    out['starts'] = rows
    out['truth'] = dict(A=w['A'].round(3).tolist(), C0=w['C'][0].round(3).tolist())

if part == 'dims':
    # (b) choose latent count: training likelihood vs held-out one-step likelihood; truth has 2 turning + 1 slow weakly read
    res = []
    for seed in [1, 2]:
        for eps in [1.0, 0.3, 0.1]:
            rng = np.random.default_rng(seed * 10 + int(eps * 100))
            w = make_world(rng, period=10)
            A3 = np.zeros((3, 3)); A3[:2, :2] = w['A']; A3[2, 2] = 0.995
            Q3 = np.diag([1 - 0.97 ** 2, 1 - 0.97 ** 2, 1 - 0.995 ** 2])
            C3 = np.column_stack([w['C'], eps * rng.normal(0, 1, 30)])
            w3 = dict(A=A3, Q=Q3, C=C3, d=w['d'], R=w['R'])
            x, y = simulate(rng, w3, 4000)
            ytr = y[:2000]
            for k in [1, 2, 3, 4]:
                th = em(ytr, k, iters=200, tol=1e-8)
                kf = kalman(y, th['A'], th['Q'], th['C'], th['d'], th['R'])
                ll_te = kf['ll'] - kalman(ytr, th['A'], th['Q'], th['C'], th['d'], th['R'])['ll']
                ev = sorted(np.abs(np.linalg.eigvals(th['A'])))
                res.append(dict(seed=seed, eps=eps, k=k, ll_train=th['lls'][-1] / 2000, ll_test=ll_te / 2000, eig=[round(float(e), 4) for e in ev]))
                print(res[-1], flush=True)
    out['dims'] = res

if part == 'observe':
    # (d) every neuron reads only the first state component; does the filter recover the second?
    res = []
    for seed in [1, 2, 3]:
        for period in [10, 40, None]:
            rng = np.random.default_rng(seed + (period or 0))
            w = make_world(rng, period=period, rho=0.97)
            w['C'][:, 1] = 0.0
            x, y = simulate(rng, w, 3000)
            kf = kalman(y, w['A'], w['Q'], w['C'], w['d'], w['R'])
            ms, Ps, _ = rts(kf, w['A'])
            e = lambda m, j: float(((x[500:, j] - m[500:, j]) ** 2).mean() / x[500:, j].var())
            res.append(dict(seed=seed, period=period, filt_x1=e(kf['mf'], 0), filt_x2=e(kf['mf'], 1), smooth_x2=e(ms, 1)))
            print(res[-1], flush=True)
    out['observe'] = res

if part == 'lag':
    # (e) filter, fixed lag L, full smoother: error of the noise-free readings, true model
    res = []
    for seed in [1, 2, 3]:
        for period in [10, 40, None]:
            for noise in [2.0, 4.0]:
                rng = np.random.default_rng(seed * 7 + (period or 0))
                w = make_world(rng, period=period, rho=0.97 if period else 0.99, noise_sd=noise)
                x, y = simulate(rng, w, 3000)
                truth = x @ w['C'].T
                sig = truth.var(0).mean()
                kf = kalman(y, w['A'], w['Q'], w['C'], w['d'], w['R'])
                errs = {}
                Gs = [kf['Pf'][s] @ w['A'].T @ np.linalg.inv(kf['Pp'][s + 1]) for s in range(2999)]
                for L in [0, 1, 2, 3, 5, 8, 12, 20]:
                    # fixed lag: smooth each window [t, t+L] -> estimate at t (computed by running RTS on blocks ending at t+L)
                    est = np.zeros_like(x)
                    for t in range(3000):
                        end = min(t + L, 2999)
                        if L == 0:
                            est[t] = kf['mf'][t]; continue
                        # backward pass from end to t, starting at filtered end
                        m = kf['mf'][end]
                        for s in range(end - 1, t - 1, -1):
                            m = kf['mf'][s] + Gs[s] @ (m - kf['mp'][s + 1])
                        est[t] = m
                    errs[L] = float((((est - x) @ w['C'].T)[200:2800] ** 2).mean() / sig)
                ms, _, _ = rts(kf, w['A'])
                errs['all'] = float((((ms - x) @ w['C'].T)[200:2800] ** 2).mean() / sig)
                res.append(dict(seed=seed, period=period, noise=noise, err=errs))
                print(res[-1], flush=True)
    out['lag'] = res

if part == 'resid':
    # (f) residual checks on held-out data: right model, wrong dynamics (no turn), too few states, drift in loadings
    res = []
    for seed in [1, 2, 3]:
        rng = np.random.default_rng(500 + seed)
        w = make_world(rng, period=10)
        x, y = simulate(rng, w, 4000)
        # drift: from bin 3000 a third of the neurons lose half their loading and shift offset by 1 SD of noise
        yd = y.copy()
        idx = np.arange(10)
        yd[3000:, idx] = (0.5 * x[3000:] @ w['C'][idx].T + w['d'][idx] + 2.0 + rng.normal(size=(1000, 10)) * 2.0)
        ytr = y[:2000]
        fits = {'fitted (2 states)': em(ytr, 2, iters=200, tol=1e-8), 'too few (1 state)': em(ytr, 1, iters=200, tol=1e-8)}
        th = fits['fitted (2 states)']
        nt = dict(th); nt['A'] = np.eye(2) * np.abs(np.linalg.eigvals(th['A'])[0])
        # refit Q for the no-turn model crudely: keep Q (pilot) -- marks the mismatch case
        fits['no turn (A forced)'] = nt
        for name, f in fits.items():
            for data_name, yy in [('clean', y), ('drift', yd)]:
                kf = kalman(yy, f['A'], f['Q'], f['C'], f['d'], f['R'])
                nis = kf['nis']
                e = kf['innov']
                sq = (e ** 2).sum(1)
                ac = float(np.mean([np.corrcoef(e[2001:3000, i], e[2000:2999, i])[0, 1] for i in range(30)]))
                res.append(dict(seed=seed, model=name, data=data_name, nis_train=float(nis[200:2000].mean()), nis_test_a=float(nis[2000:3000].mean()),
                                nis_test_b=float(nis[3000:].mean()), sq_train=float(sq[200:2000].mean()), sq_test_a=float(sq[2000:3000].mean()),
                                sq_test_b=float(sq[3000:].mean()), lag1_autocorr=ac))
                print(res[-1], flush=True)
    out['resid'] = res

print('cpu s', round(time.process_time() - t0, 1))
json.dump(out, open('pilot2_%s.json' % part, 'w'), indent=1)
