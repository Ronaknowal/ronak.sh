"""Experiment A: smoothing or forecasting. Static and dynamical latent models on held-out floorboards
(co-smoothing) and on the future bins of every floorboard (forecasting). The free chair, four push
conditions. Usage: python -B exp_a.py SEED NUDGE N_TRAIN OUTFILE"""
import sys, json, time
import numpy as np
import lds
import popdyn as pd

seed, sig_w, NTR, outfile = int(sys.argv[1]), float(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
t0 = time.process_time()
rng = np.random.default_rng(seed)
N, T, NTE = 40, 120, 60
TC, H = 40, 20                      # forecast from 2.0 s, 1 s ahead
EM = dict(iters=100, tol=1e-5)
C, b = pd.make_boards(rng, N)
trn = pd.simulate_trials(rng, C, b, NTR, T, sig_w)
tst = pd.simulate_trials(rng, C, b, NTE, T, sig_w)
Ytr, Yte = pd.tr(trn['K']), pd.tr(tst['K'])
target = pd.exp_sqrt(tst['rate'])
held_out = np.zeros(N, bool); held_out[rng.choice(N, 10, replace=False)] = True
hin = ~held_out
mean_tr = Ytr.reshape(-1, N).mean(0)
nfit = (2 * NTR) // 3                # inner split: first two thirds fit, last third judges
res = dict(seed=seed, sig_w=sig_w, n_train=NTR)


def U(pred, tsl=slice(None), cols=held_out, against=None):
    tg = (target if against is None else against)[:, tsl][..., cols]
    p = pred[..., cols] if pred.shape[-1] == N else pred
    return float(((p - tg) ** 2).mean() / ((mean_tr[cols] - tg) ** 2).mean())


def both(pred, tsl=slice(None), cols=held_out):
    return dict(U=U(pred, tsl, cols), U_obs=U(pred, tsl, cols, against=Yte))


def lds_cosmooth(th, Y):
    f = lds.kalman_filter_trials(Y[:, :, hin], th['A'], th['Q'], th['C'][hin], th['d'][hin], th['R'][hin],
                                 m0=th['m0'], P0=th['P0'])
    ms, _, _ = lds.rts_smoother_trials(f, th['A'])
    return ms @ th['C'].T + th['d']


def lds_forecast(th, Ypast, Hh, offset=None):
    f = lds.kalman_filter_trials(Ypast, th['A'], th['Q'], th['C'], th['d'], th['R'], m0=th['m0'], P0=th['P0'])
    x = f['mf'][:, -1]; rows = []
    for h in range(Hh):
        x = x @ th['A'].T; rows.append(x @ th['C'].T + th['d'])
    return np.stack(rows, 1)


# ---------------- co-smoothing
co, tune = {}, {}
# trial average (condition known), smoothing width chosen on the inner split
best = None
for w in [0, 1, 2, 3, 4, 6, 8]:
    pa = pd.smooth(pd.trial_average(Ytr[:nfit], trn['cond'][:nfit]), w)
    e = ((pa[trn['cond'][nfit:]] - Ytr[nfit:]) ** 2).mean()
    tune.setdefault('trial_average', {})[w] = float(e)
    if best is None or e < best[0]: best = (e, w)
w_avg = best[1]
avg = pd.smooth(pd.trial_average(Ytr, trn['cond']), w_avg)
co['trial_average'] = both(avg[tst['cond']])
# factors without smoothing (2 factors)
fa0 = pd.FA(2).fit(Ytr.reshape(-1, N))
co['factors_raw'] = both(fa0.m + fa0.latents(Yte, hin) @ fa0.L.T)
# smoothing + factors: width 0..12 bins, 1..8 factors, chosen by held-out floorboards on the inner split
best = None
for w in [0, 1, 2, 3, 4, 6, 8, 12]:
    Ys = pd.smooth(Ytr, w)
    for d in range(1, 9):
        fa = pd.FA(d).fit(Ys[:nfit].reshape(-1, N))
        pr = fa.m + fa.latents(Ys[nfit:], hin) @ fa.L.T
        e = ((pr[..., held_out] - Ytr[nfit:][..., held_out]) ** 2).mean()
        tune.setdefault('smooth_factors', {})[f'{w}_{d}'] = float(e)
        if best is None or e < best[0]: best = (e, w, d)
_, w_sf, d_sf = best
fa = pd.FA(d_sf).fit(pd.smooth(Ytr, w_sf).reshape(-1, N))
co['smooth_factors'] = both(fa.m + fa.latents(pd.smooth(Yte, w_sf), hin) @ fa.L.T)
res['smooth_factors_choice'] = [w_sf, d_sf]
# state-space model: 2..6 dimensions chosen the same way
best = None
for d in range(2, 9):
    th = lds.em_trials(Ytr[:nfit], d, **EM)
    pr = lds_cosmooth(th, Ytr[nfit:])
    e = ((pr[..., held_out] - Ytr[nfit:][..., held_out]) ** 2).mean()
    tune.setdefault('state_space', {})[d] = float(e)
    if best is None or e < best[0]: best = (e, d)
d_ss = best[1]
th = lds.em_trials(Ytr, d_ss, **EM)
res['state_space_dim'] = d_ss; res['state_space_rounds'] = len(th['lls'])
res['state_space_eig'] = pd.eig_list(th['A'])
co['state_space'] = both(lds_cosmooth(th, Yte))
# limit: the true expected transformed count
co['limit'] = both(target)
res['cosmooth'] = co

# ---------------- forecasting (every floorboard, bins TC..TC+H-1, from bins before TC)
fsl = slice(TC, TC + H); allc = np.ones(N, bool)
fc = {}


def fboth(pred):
    """Overall U over the hour-ahead block and the U at each horizon 1..H."""
    out = dict(U=U(pred, fsl, allc), U_obs=U(pred, fsl, allc, against=Yte))
    out['by_h'] = [U(pred[:, h:h + 1], slice(TC + h, TC + h + 1), allc) for h in range(H)]
    return out


fc['flat_mean'] = fboth(np.broadcast_to(mean_tr, (NTE, H, N)))
fc['trial_average'] = fboth(avg[tst['cond']][:, fsl])
best = None
for w in [1, 2, 4, 8, 16]:
    Yc = pd.smooth(Ytr[nfit:], w, causal=True)
    e = ((Yc[:, TC - 1:TC] - Ytr[nfit:, fsl]) ** 2).mean()
    tune.setdefault('last_value', {})[w] = float(e)
    if best is None or e < best[0]: best = (e, w)
fc['last_value'] = fboth(np.repeat(pd.smooth(Yte, best[1], causal=True)[:, TC - 1:TC], H, 1))


def pca_steps(Ya, Yb, w, d):
    Ys = pd.smooth(Ya, w, causal=True); mu = Ys.reshape(-1, N).mean(0)
    _, _, Vt = np.linalg.svd(Ys.reshape(-1, N) - mu, full_matrices=False)
    V = Vt[:d].T; Z = (Ys - mu) @ V
    X0 = np.c_[Z[:, :-1].reshape(-1, d), np.ones(Z[:, :-1].size // d)]
    Wv = np.linalg.lstsq(X0, Z[:, 1:].reshape(-1, d), rcond=None)[0]
    x = ((pd.smooth(Yb[:, :TC], w, causal=True) - mu) @ V)[:, -1]; rows = []
    for h in range(H):
        x = np.c_[x, np.ones(len(x))] @ Wv; rows.append(mu + x @ V.T)
    return np.stack(rows, 1)


best = None
for w in [0.5, 1, 2, 4]:
    for d in range(2, 9):
        e = ((pca_steps(Ytr[:nfit], Ytr[nfit:], w, d) - Ytr[nfit:, fsl]) ** 2).mean()
        tune.setdefault('factor_steps', {})[f'{w}_{d}'] = float(e)
        if best is None or e < best[0]: best = (e, w, d)
res['factor_steps_choice'] = list(best[1:])
fc['factor_steps'] = fboth(pca_steps(Ytr, Yte, best[1], best[2]))
fc['state_space'] = fboth(lds_forecast(th, Yte[:, :TC], H))
# trial average + state-space model of the residuals
Rtr = Ytr - avg[trn['cond']]
thr = lds.em_trials(Rtr, d_ss, **EM)
fc['average_plus_residual'] = fboth(avg[tst['cond']][:, fsl] + lds_forecast(thr, (Yte - avg[tst['cond']])[:, :TC], H))
# limit: true state at TC-1 carried by the true A
z = tst['z'][:, TC - 1]; rows = []
for h in range(H):
    z = z @ pd.free_A().T; rows.append(pd.exp_sqrt(np.exp(b + z @ C.T)))
fc['limit'] = fboth(np.stack(rows, 1))
res['forecast'] = fc
res['tuning'] = {k: {str(kk): vv for kk, vv in v.items()} for k, v in tune.items()}
res['trial_average_width'] = w_avg
res['cpu_s'] = round(time.process_time() - t0, 1)
json.dump(res, open(outfile, 'w'), indent=1)
print(json.dumps(dict(seed=seed, sig_w=sig_w, n=NTR, cos={k: round(v['U'], 4) for k, v in co.items()},
                      fc={k: round(v['U'], 4) for k, v in fc.items()}, d=d_ss, cpu=res['cpu_s'])))
