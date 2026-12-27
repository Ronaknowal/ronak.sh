"""The lesson's experiments on simulated neural worlds (nothing here is a recording).

    python finals.py A 2301      # one world of experiment A (writes runs/A_2301.json)
    python finals.py B 2301      # ... and so on for B, C, D, E, F; then
    python finals.py merge       # collects runs/*.json into finals.json

World [choice]: 30 neurons read 2 hidden components; the hidden state turns once every 10 or 40 bins
and keeps 0.97 of its size per bin, or does not turn and keeps 0.99 ("the slow world"); reading
noise SD 2 (or 4); Gaussian readings. One long run of 5,000 bins per world: bins 3,000-4,999 are
scored, the training stretch is the 300, 1,000 or 3,000 bins just before bin 3,000.
"""
import sys, os, json, time, glob
import numpy as np
from lds import (stationary_cov, simulate, kalman_filter, rts_smoother, fixed_lag, two_step_fit,
                 em, eig_summary)

ALPHAS = [0.0, 0.005, 0.01, 0.02, 0.03, 0.05, 0.07, 0.1, 0.15, 0.2, 0.3, 0.5, 0.7, 1.0]
WINDOWS = [1, 2, 4, 8, 16, 32, 64]
RIDGES = [float(v) for v in np.logspace(0, 6, 13)]
SCORED = (3000, 5000)
OUT = 'runs'


# ----------------------------------------------------------------------------- worlds

def make_world(seed, period, noise_sd, n_neurons=30):
    rng = np.random.default_rng([seed, 0])                  # the neurons: same in every setting of a world
    C = rng.normal(0, 1, (n_neurons, 2))
    d = rng.normal(0, 0.5, n_neurons)
    if period is None:
        keep = 0.99
        A = keep * np.eye(2)
    else:
        keep = 0.97
        c, s = np.cos(2 * np.pi / period), np.sin(2 * np.pi / period)
        A = keep * np.array([[c, -s], [s, c]])
    Q = (1 - keep ** 2) * np.eye(2)
    R = np.full(n_neurons, noise_sd ** 2)
    code = 0 if period is None else period
    run = np.random.default_rng([seed, 1, code, int(noise_sd * 10)])   # the run: one per setting
    chi, Y = simulate(run, A, Q, C, d, R, SCORED[1])
    return dict(A=A, Q=Q, C=C, d=d, R=R, chi=chi, Y=Y)


# ----------------------------------------------------------------------------- rivals

def smooth(Y, alpha, start):
    """Exponential smoother: value before bin t (prediction) and after bin t (present estimate)."""
    s = np.array(start, float)
    pred = np.zeros_like(Y); now = np.zeros_like(Y)
    for t in range(len(Y)):
        pred[t] = s
        s = (1 - alpha) * s + alpha * Y[t]
        now[t] = s
    return pred, now


def one_step_err(Y, pred, lo):
    return float(((Y[lo:] - pred[lo:]) ** 2).mean())


def tune_smoother(Ytr, start):
    """One weight for all channels, chosen on the last quarter of the training stretch (warm start on the first)."""
    cut = int(len(Ytr) * 0.75)
    scores = []
    for a in ALPHAS:
        p, _ = smooth(Ytr, a, start)
        scores.append(one_step_err(Ytr, p, cut))
    i = int(np.argmin(scores))                                # ties: first in the list
    return ALPHAS[i], scores


def pca_axes(Ytr, k):
    d = Ytr.mean(0)
    _, _, Vt = np.linalg.svd(Ytr - d, full_matrices=False)
    return d, Vt[:k].T


def ar2_fit(Y):
    T, N = Y.shape
    co = []
    for i in range(N):
        X = np.column_stack([Y[1:T - 1, i], Y[0:T - 2, i], np.ones(T - 2)])
        co.append(np.linalg.lstsq(X, Y[2:, i], rcond=None)[0])
    return np.array(co)


def ar2_predict(Y, co, fill):
    pred = np.tile(fill, (len(Y), 1)).astype(float)
    pred[2:] = co[:, 0] * Y[1:-1] + co[:, 1] * Y[:-2] + co[:, 2]
    return pred


def lagged(Y, L, include_now=False):
    """Rows t hold Y[t-1], ..., Y[t-L] (and Y[t] first if include_now); zeros before the start."""
    T, N = Y.shape
    lags = list(range(0 if include_now else 1, L + 1))
    X = np.zeros((T, N * len(lags)))
    for j, lag in enumerate(lags):
        X[lag:, j * N:(j + 1) * N] = Y[:T - lag] if lag > 0 else Y
    return X


def ridge_fit(X, Y, lam):
    mx, my = X.mean(0), Y.mean(0)
    Xc, Yc = X - mx, Y - my
    if Xc.shape[1] > Xc.shape[0]:
        W = Xc.T @ np.linalg.solve(Xc @ Xc.T + lam * np.eye(len(Xc)), Yc)
    else:
        W = np.linalg.solve(Xc.T @ Xc + lam * np.eye(Xc.shape[1]), Xc.T @ Yc)
    return W, mx, my


def window_regression(Yall, lo, hi, target_cols=None, source_cols=None, include_now=False):
    """Ridge from the last L bins (of source columns) to the target columns, window and ridge tuned
    on the last quarter of the training stretch Yall[lo:hi]; returns predictions for all bins."""
    tc = slice(None) if target_cols is None else target_cols
    sc = slice(None) if source_cols is None else source_cols
    best = None; table = []
    cut = lo + int((hi - lo) * 0.75)
    for L in WINDOWS:
        X = lagged(Yall[:, sc], L, include_now)
        for lam in RIDGES:
            W, mx, my = ridge_fit(X[lo + L:cut], Yall[lo + L:cut][:, tc], lam)
            p = (X[cut:hi] - mx) @ W + my
            e = float(((Yall[cut:hi][:, tc] - p) ** 2).mean())
            table.append((L, lam, e))
            if best is None or e < best[2]:
                best = (L, lam, e)
    L, lam, _ = best
    X = lagged(Yall[:, sc], L, include_now)
    W, mx, my = ridge_fit(X[lo + L:hi], Yall[lo + L:hi][:, tc], lam)
    return (X - mx) @ W + my, dict(window=L, ridge=lam, numbers=int(W.size + my.size)), table


# ----------------------------------------------------------------------------- scoring

def scores(w, pred, now, lo):
    """U on bins 3000-4999 (next reading, against the training mean) and present-estimate error."""
    Y, a, b = w['Y'], SCORED[0], SCORED[1]
    mean_err = float(((Y[a:b] - Y[lo:a].mean(0)) ** 2).mean())
    out = {'U': float(((Y[a:b] - pred[a:b]) ** 2).mean()) / mean_err}
    if now is not None:
        truth = w['chi'] @ w['C'].T + w['d']
        sig = float(((truth[a:b] - truth[a:b].mean(0)) ** 2).mean())
        out['present'] = float(((truth[a:b] - now[a:b]) ** 2).mean()) / sig
    return out


def model_arm(w, th, lo):
    Ys = w['Y'][lo:]
    f = kalman_filter(Ys, th['A'], th['Q'], th['C'], th['d'], th['R'], m0=th.get('m0'), P0=th.get('P0'))
    pad = lambda M: np.vstack([np.zeros((lo, M.shape[1])), M])
    return pad(f['mp'] @ th['C'].T + th['d']), pad(f['mf'] @ th['C'].T + th['d']), f


def heldout_ll(Ytr, k, iters=150):
    """Fit k hidden components on the first three quarters, score the last quarter's one-step log-likelihood."""
    cut = int(len(Ytr) * 0.75)
    th = em(Ytr[:cut], k, iters=iters, tol=1e-7)
    whole = kalman_filter(Ytr, th['A'], th['Q'], th['C'], th['d'], th['R'], m0=th['m0'], P0=th['P0'])['ll']
    first = kalman_filter(Ytr[:cut], th['A'], th['Q'], th['C'], th['d'], th['R'], m0=th['m0'], P0=th['P0'])['ll']
    return (whole - first) / (len(Ytr) - cut)


def run_A_cell(w, Ttr, told=True):
    a = SCORED[0]; lo = a - Ttr
    Y = w['Y']; Ytr = Y[lo:a]
    res = {}; tuning = {}
    res['training mean'] = scores(w, np.tile(Ytr.mean(0), (len(Y), 1)), np.tile(Ytr.mean(0), (len(Y), 1)), lo)
    last = np.vstack([Ytr.mean(0)[None, :], Y[:-1]])
    res['last reading'] = scores(w, last, Y, lo)
    al, sc = tune_smoother(Ytr, Ytr.mean(0))
    p, n = smooth(Y[lo:], al, Ytr.mean(0)); pad = np.zeros((lo, Y.shape[1]))
    res['smoother on each neuron'] = scores(w, np.vstack([pad, p]), np.vstack([pad, n]), lo)
    tuning['smoother on each neuron'] = dict(chosen=al, scores=sc)
    # pooling then smoothing, 2 axes (told)
    d, V = pca_axes(Ytr, 2)
    Z = (Y[lo:] - d) @ V
    al2, sc2 = tune_smoother(Z[:Ttr], np.zeros(2))
    pz, nz = smooth(Z, al2, np.zeros(2))
    res['pooling then smoothing'] = scores(w, np.vstack([pad, d + pz @ V.T]), np.vstack([pad, d + nz @ V.T]), lo)
    tuning['pooling then smoothing'] = dict(chosen=al2, scores=sc2)
    co = ar2_fit(Ytr)
    res['autoregression on each neuron'] = scores(w, ar2_predict(Y, co, Ytr.mean(0)), None, lo)
    wp, info, _ = window_regression(Y, lo, a)
    res['window regression'] = scores(w, wp, None, lo); tuning['window regression'] = info
    ts = two_step_fit(Ytr, 2)
    p, n, _ = model_arm(w, ts, lo); res['two-step fit'] = scores(w, p, n, lo)
    th = em(Ytr, 2, iters=150, init=ts, tol=1e-7)
    p, n, _ = model_arm(w, th, lo); res['fitted model'] = scores(w, p, n, lo)
    tuning['fitted model'] = dict(rounds=len(th['lls']), eig=eig_summary(th['A']))
    true = dict(A=w['A'], Q=w['Q'], C=w['C'], d=w['d'], R=w['R'])
    p, n, _ = model_arm(w, true, lo); res['true model (limit)'] = scores(w, p, n, lo)
    return res, tuning


def run_A_chosen(w, Ttr=1000):
    """A1/A2 cells with every count chosen on the last quarter of the training stretch, plus co-smoothing."""
    a = SCORED[0]; lo = a - Ttr; cut = lo + int(Ttr * 0.75)
    Y = w['Y']; Ytr = Y[lo:a]; pad = np.zeros((lo, Y.shape[1]))
    res = {}; tuning = {}
    # fitted model: count by held-out likelihood
    lls = {k: heldout_ll(Ytr, k) for k in (1, 2, 3, 4)}
    k_m = max(lls, key=lambda k: (lls[k], -k))
    th = em(Ytr, k_m, iters=150, tol=1e-7)
    p, n, _ = model_arm(w, th, lo); res['fitted model'] = scores(w, p, n, lo)
    tuning['fitted model'] = dict(chosen=k_m, heldout_ll=lls, eig=eig_summary(th['A']))
    # pooling then smoothing: axes and weight on the last quarter
    best = None
    for k in (1, 2, 3, 4):
        d, V = pca_axes(Ytr[:int(Ttr * 0.75)], k)
        Z = (Ytr - d) @ V
        for al in ALPHAS:
            pz, _ = smooth(Z, al, np.zeros(k))
            e = one_step_err(Ytr, d + pz @ V.T, int(Ttr * 0.75))
            if best is None or e < best[2]:
                best = (k, al, e)
    k_p, al, _ = best
    d, V = pca_axes(Ytr, k_p); Z = (Y[lo:] - d) @ V
    pz, nz = smooth(Z, al, np.zeros(k_p))
    res['pooling then smoothing'] = scores(w, np.vstack([pad, d + pz @ V.T]), np.vstack([pad, d + nz @ V.T]), lo)
    tuning['pooling then smoothing'] = dict(axes=k_p, weight=al)
    # two-step fit: axes by one-step error on the last quarter
    errs = {}
    for k in (1, 2, 3, 4):
        ts = two_step_fit(Ytr[:int(Ttr * 0.75)], k)
        f = kalman_filter(Ytr, ts['A'], ts['Q'], ts['C'], ts['d'], ts['R'])
        errs[k] = one_step_err(Ytr, f['mp'] @ ts['C'].T + ts['d'], int(Ttr * 0.75))
    k_t = min(errs, key=lambda k: (errs[k], k))
    ts = two_step_fit(Ytr, k_t)
    p, n, _ = model_arm(w, ts, lo); res['two-step fit'] = scores(w, p, n, lo)
    tuning['two-step fit'] = dict(axes=k_t, errors=errs)
    # co-smoothing: neurons 20-29 held out on the scored bins, predicted from neurons 0-19 up to t
    held, keep = np.arange(20, 30), np.arange(20)
    sl = slice(SCORED[0], SCORED[1])
    mean_err = float(((Y[sl][:, held] - Ytr[:, held].mean(0)) ** 2).mean())
    cos = {}
    Yh = Y[lo:].copy(); Yh[SCORED[0] - lo:, 20:] = np.nan
    f = kalman_filter(Yh, th['A'], th['Q'], th['C'], th['d'], th['R'], m0=th['m0'], P0=th['P0'])
    est = f['mf'] @ th['C'][held].T + th['d'][held]
    cos['fitted model'] = float(((Y[sl][:, held] - est[SCORED[0] - lo:]) ** 2).mean()) / mean_err
    d, V = pca_axes(Ytr[:, keep], k_p)
    Zk = (Y[lo:, keep] - d) @ V
    _, nz = smooth(Zk, al, np.zeros(k_p))
    Wm, mx, my = ridge_fit(nz[:Ttr], Ytr[:, held], 1e-6)
    est = (nz - mx) @ Wm + my
    cos['pooling then smoothing'] = float(((Y[sl][:, held] - est[SCORED[0] - lo:]) ** 2).mean()) / mean_err
    wp, info, _ = window_regression(Y, lo, a, target_cols=held, source_cols=keep, include_now=True)
    cos['window regression'] = float(((Y[sl][:, held] - wp[sl]) ** 2).mean()) / mean_err
    true = dict(A=w['A'], Q=w['Q'], C=w['C'], d=w['d'], R=w['R'])
    f = kalman_filter(Yh, true['A'], true['Q'], true['C'], true['d'], true['R'])
    est = f['mf'] @ w['C'][held].T + w['d'][held]
    cos['true model (limit)'] = float(((Y[sl][:, held] - est[SCORED[0] - lo:]) ** 2).mean()) / mean_err
    tuning['co-smoothing window regression'] = info
    return res, tuning, cos


# ----------------------------------------------------------------------------- experiments

def exp_A(seed, trains=(300, 1000, 3000), noise4=True):
    out = []
    for period in (10, 40, None):
        for Ttr in trains:
            w = make_world(seed, period, 2.0)
            res, tun = run_A_cell(w, Ttr)
            out.append(dict(period=period, noise=2.0, train=Ttr, count='told', res=res, tuning=tun))
            log(out[-1])
    for period in ((10, None) if noise4 else ()):
        w = make_world(seed, period, 4.0)
        res, tun = run_A_cell(w, 1000)
        out.append(dict(period=period, noise=4.0, train=1000, count='told', res=res, tuning=tun))
        log(out[-1])
    return out


def exp_A1A2(seed):
    out = []
    for period in (10, None):
        w = make_world(seed, period, 2.0)
        res, tun, cos = run_A_chosen(w)
        out.append(dict(period=period, noise=2.0, train=1000, count='chosen', res=res, tuning=tun, cosmoothing=cos))
        log(out[-1])
    return out


LAGS = [0, 1, 2, 3, 5, 8, 12, 20]


def exp_B(seed):
    out = []
    for period in (10, 40, None):
        for noise in (2.0, 4.0):
            w = make_world(seed, period, noise)
            lo = SCORED[0] - 1000
            truth = w['chi'] @ w['C'].T
            a, b = SCORED
            sig = float(((truth[a:b] - truth[a:b].mean(0)) ** 2).mean())
            row = dict(period=period, noise=noise)
            for name in ('true model', 'fitted model'):
                if name == 'true model':
                    th = dict(A=w['A'], Q=w['Q'], C=w['C'], d=w['d'], R=w['R'], m0=None, P0=None)
                else:
                    th = em(w['Y'][lo:a], 2, iters=150, tol=1e-7)
                f = kalman_filter(w['Y'][lo:], th['A'], th['Q'], th['C'], th['d'], th['R'], m0=th['m0'], P0=th['P0'])
                errs = {}
                for L in LAGS:
                    est = fixed_lag(f, th['A'], L) @ th['C'].T + th['d'] - w['d']
                    errs[str(L)] = float(((truth[lo:][a - lo:b - lo - 20] - est[a - lo:b - lo - 20]) ** 2).mean()) / sig
                ms, _, _ = rts_smoother(f, th['A'])
                est = ms @ th['C'].T + th['d'] - w['d']
                errs['all'] = float(((truth[lo:][a - lo:b - lo - 20] - est[a - lo:b - lo - 20]) ** 2).mean()) / sig
                row[name] = errs
            out.append(row); log(row)
    return out


def exp_C(seed, n_starts=10):
    w = make_world(seed, 10, 2.0)
    a = SCORED[0]; lo = a - 1000
    Ytr = w['Y'][lo:a]
    rows = []
    for s in range(n_starts):
        r = np.random.default_rng([seed, 2, s])
        init = dict(A=r.normal(0, 0.5, (2, 2)), Q=np.eye(2), C=r.normal(0, 1, (30, 2)), d=Ytr.mean(0),
                    R=np.full(30, 4.0), m0=np.zeros(2), P0=np.eye(2))
        th = em(Ytr, 2, iters=300, init=init, tol=1e-9)
        p, n, _ = model_arm(w, th, lo)
        sc = scores(w, p, n, lo)
        M = np.linalg.lstsq(w['C'], th['C'], rcond=None)[0]        # fitted C = true C M, so M = T^-1
        aligned = M @ th['A'] @ np.linalg.inv(M)                   # T^-1 (T A T^-1) T = A, if the fit is right
        rows.append(dict(start=s, rounds=len(th['lls']), ll_per_bin=th['lls'][-1] / len(Ytr), U=sc['U'],
                         A=th['A'].tolist(), eig=eig_summary(th['A']), aligned_A=aligned.tolist()))
        log(rows[-1])
    return dict(true_A=w['A'].tolist(), starts=rows)


def exp_D(seed, eps):
    rng = np.random.default_rng([seed, 3, int(eps * 100)])
    base = make_world(seed, 10, 2.0)
    A = np.zeros((3, 3)); A[:2, :2] = base['A']; A[2, 2] = 0.995
    Q = np.diag([1 - 0.97 ** 2, 1 - 0.97 ** 2, 1 - 0.995 ** 2])
    C = np.column_stack([base['C'], eps * rng.normal(0, 1, 30)])
    chi, Y = simulate(rng, A, Q, C, base['d'], base['R'], 4000)
    Ytr = Y[:2000]
    rows = []
    for k in (1, 2, 3, 4):
        th = em(Ytr, k, iters=150, tol=1e-7)
        whole = kalman_filter(Y, th['A'], th['Q'], th['C'], th['d'], th['R'], m0=th['m0'], P0=th['P0'])['ll']
        first = kalman_filter(Ytr, th['A'], th['Q'], th['C'], th['d'], th['R'], m0=th['m0'], P0=th['P0'])['ll']
        rows.append(dict(k=k, ll_train=th['lls'][-1] / 2000, ll_heldout=(whole - first) / 2000, eig=eig_summary(th['A'])))
        log(rows[-1])
    return dict(eps=eps, rows=rows)


def exp_E(seed):
    out = []
    for period in (10, 40, None):
        w = make_world(seed, period, 2.0)
        C = w['C'].copy(); C[:, 1] = 0.0
        r = np.random.default_rng([seed, 4, 0 if period is None else period])
        chi, Y = simulate(r, w['A'], w['Q'], C, w['d'], w['R'], 3000)
        f = kalman_filter(Y, w['A'], w['Q'], C, w['d'], w['R'])
        ms, _, _ = rts_smoother(f, w['A'])
        e = lambda m, j: float(((chi[500:, j] - m[500:, j]) ** 2).mean() / chi[500:, j].var())
        rank = int(np.linalg.matrix_rank(np.vstack([C, C @ w['A']])))
        out.append(dict(period=period, rank=rank, filtered_first=e(f['mf'], 0), filtered_second=e(f['mf'], 1),
                        smoothed_second=e(ms, 1)))
        log(out[-1])
    return out


def window_stat(x, W=50):
    c = np.cumsum(np.insert(x, 0, 0.0))
    return (c[W:] - c[:-W]) / W


def exp_F(seed):
    w = make_world(seed, 10, 2.0)
    Y = w['Y'][:4000].copy(); chi = w['chi'][:4000]
    r = np.random.default_rng([seed, 5])
    idx = np.arange(10)
    Yd = Y.copy()
    Yd[3000:, idx] = 0.5 * chi[3000:] @ w['C'][idx].T + w['d'][idx] + 2.0 + r.normal(size=(1000, 10)) * 2.0
    Ytr = Y[:2000]
    fits = {'fitted model (2)': em(Ytr, 2, iters=150, tol=1e-7),
            'too few (1)': em(Ytr, 1, iters=150, tol=1e-7),
            'no turn': em(Ytr, 2, iters=150, tol=1e-7, scalar_A=True)}
    rows = []
    for name, th in fits.items():
        for data_name, YY in (('clean', Y), ('drift', Yd)):
            f = kalman_filter(YY, th['A'], th['Q'], th['C'], th['d'], th['R'], m0=th['m0'], P0=th['P0'])
            nis, e = f['nis'], f['e']
            sq = np.nansum(e ** 2, 1)
            ac = float(np.mean([np.corrcoef(e[2001:3000, i], e[2000:2999, i])[0, 1] for i in range(30)]))
            row = dict(model=name, data=data_name, nis_train=float(nis[200:2000].mean()),
                       nis_2000_3000=float(nis[2000:3000].mean()), nis_3000_4000=float(nis[3000:].mean()),
                       sq_train=float(sq[200:2000].mean()), sq_2000_3000=float(sq[2000:3000].mean()),
                       sq_3000_4000=float(sq[3000:].mean()), lag1=ac)
            # detection: window-of-50 mean above the largest window mean seen on bins 200-2000
            for key, x in (('nis', nis), ('sq', sq)):
                ws = window_stat(x)                      # ws[i] covers bins i .. i+49
                thr = float(ws[200:2000 - 49].max())
                after = np.where(ws[2000:] > thr)[0]
                first = int(after[0] + 2000 + 49) if len(after) else None
                row[key + '_alarm_first_bin'] = first
            rows.append(row); log(row)
    return rows


def exp_P(seed):
    """Poisson counts at a low rate through the Gaussian filter (a mismatch shown, nothing ranked)."""
    w = make_world(seed, 10, 2.0)
    r = np.random.default_rng([seed, 6])
    C = 0.5 * w['C']; rate = np.exp(w['chi'][:3000] @ C.T + np.log(0.5))
    K = r.poisson(rate).astype(float)
    out = {}
    for name, Yc in (('counts', K), ('square-root counts', np.sqrt(K))):
        th = em(Yc[:2000], 2, iters=150, tol=1e-7)
        f = kalman_filter(Yc, th['A'], th['Q'], th['C'], th['d'], th['R'], m0=th['m0'], P0=th['P0'])
        z = (f['e'][2000:] / np.sqrt(np.diag(th['C'] @ f['Pp'][2000:].mean(0) @ th['C'].T) + th['R']))
        out[name] = dict(mean_count=float(K.mean()), share_zero=float((K == 0).mean()),
                         nis_heldout=float(f['nis'][2000:].mean()),
                         surprise_skew=float(((z - z.mean()) ** 3).mean() / z.std() ** 3),
                         surprise_tail=float((np.abs(z) > 3).mean()), hist=np.histogram(z, bins=np.linspace(-4, 6, 21))[0].tolist())
        log(out[name])
    return out


def log(x):
    print(json.dumps(x, default=float)[:400], flush=True)


def main():
    os.makedirs(OUT, exist_ok=True)
    part = sys.argv[1]
    if part == 'merge':
        allres = {}
        for fn in sorted(glob.glob(os.path.join(OUT, '*.json'))):
            allres[os.path.basename(fn)[:-5]] = json.load(open(fn))
        json.dump(allres, open('finals.json', 'w'), indent=0, default=float)
        print('merged', len(allres), 'runs into finals.json')
        return
    seed = int(sys.argv[2])
    t0 = time.process_time()
    if part == 'A':
        res = exp_A(seed)
    elif part == 'Ashort':                       # without the 3,000-bin cells
        res = exp_A(seed, trains=(300, 1000))
    elif part == 'A12':
        res = exp_A1A2(seed)
    elif part == 'B':
        res = exp_B(seed)
    elif part == 'C':
        res = exp_C(seed, int(sys.argv[3]) if len(sys.argv) > 3 else 10)
    elif part == 'D':
        res = exp_D(seed, float(sys.argv[3]))
    elif part == 'E':
        res = exp_E(seed)
    elif part == 'F':
        res = exp_F(seed)
    elif part == 'P':
        res = exp_P(seed)
    else:
        raise SystemExit('unknown part')
    cpu = time.process_time() - t0
    tag = part + '_' + str(seed) + ('_eps' + sys.argv[3] if part == 'D' else '')
    json.dump(dict(result=res, cpu_seconds=cpu), open(os.path.join(OUT, tag + '.json'), 'w'), default=float)
    print('cpu seconds', round(cpu, 1))


if __name__ == '__main__':
    main()
