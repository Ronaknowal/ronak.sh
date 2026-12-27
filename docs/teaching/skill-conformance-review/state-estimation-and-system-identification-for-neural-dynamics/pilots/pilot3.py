"""Pilot 3 (pilot 1 with widened lists): does the fitted state-space model beat plain rivals at predicting the next bin?
Worlds: latent turning with period 10 bins, 40 bins, or not turning (slow drift). Training 300/1000/4000 bins.
Seeds 1-3 (pilot seeds; finals use fresh seeds)."""
import sys, time, json
import numpy as np
from lds import *

t0 = time.process_time()
ALPHAS = [0.0, 0.005, 0.01, 0.02, 0.03, 0.05, 0.07, 0.1, 0.15, 0.2, 0.3, 0.5, 0.7, 1.0]
LS = [1, 2, 4, 8, 16, 32]
LAMS = list(np.logspace(0, 6, 13))
TEST = 2000
out = []
periods, NOISE = {'10': ([10], 2.0), '20': ([20], 2.0), 'none': ([None], 2.0), '10n4': ([10], 4.0), 'nonen4': ([None], 4.0)}[sys.argv[1]]
trains = [300, 1000]
seeds = [int(s) for s in sys.argv[2:]] or [1, 2, 3]
for period in periods:
    for Ttr in trains:
        for seed in seeds:
            rng = np.random.default_rng(1000 * seed + (period or 0) + Ttr)
            w = make_world(rng, period=period, rho=0.97 if period else 0.99, noise_sd=NOISE)
            x, y = simulate(rng, w, Ttr + TEST)
            ytr = y[:Ttr]
            te = slice(Ttr, Ttr + TEST)
            truth = x @ w['C'].T + w['d']           # noise-free mean of each reading
            mean_err = ((y[te] - ytr.mean(0)) ** 2).mean()
            sig = ((truth[te] - truth[te].mean(0)) ** 2).mean()
            res = {}
            def score(name, pred, filt=None):
                r = {'U': ((y[te] - pred[te]) ** 2).mean() / mean_err}
                if filt is not None:
                    r['denoise'] = ((truth[te] - filt[te]) ** 2).mean() / sig
                res[name] = r
            # last reading
            last = np.vstack([ytr.mean(0), y[:-1]])
            score('last reading', last, y)
            # EMA per channel, one alpha tuned on training
            a = tune_ema(ytr, ALPHAS)
            p, f = ema_predict(y, a, ytr[0]); score('smoother', p, f); res['smoother']['alpha'] = a
            # PCA then EMA on two factors
            pi = pca_init(ytr, 2); V, dm = pi['V'], pi['d']
            z = (y - dm) @ V
            a2 = tune_ema(z[:Ttr], ALPHAS)
            pz, fz = ema_predict(z, a2, z[0])
            score('PCA then smoother', dm + pz @ V.T, dm + fz @ V.T); res['PCA then smoother']['alpha'] = a2
            # per-channel AR(2)
            co = ar_fit(ytr, 2); score('AR(2) per neuron', ar_predict(y, co, 2))
            # Wiener: tune L and ridge on last quarter of training
            cut = int(Ttr * 0.75)
            best = None
            for L in LS:
                for lam in LAMS:
                    m = wiener_fit(ytr[:cut], L, lam)
                    pv = wiener_predict(ytr, m)
                    e = ((ytr[cut:] - pv[cut:]) ** 2).mean()
                    if best is None or e < best[0]:
                        best = (e, L, lam)
            m = wiener_fit(ytr, best[1], best[2])
            score('window regression', wiener_predict(y, m)); res['window regression'].update(L=best[1], lam=best[2])
            # PCA + fitted dynamics (two-step) through a Kalman filter
            kf = kalman(y, pi['A'], pi['Q'], pi['C'], pi['d'], pi['R'])
            score('two-step model', kf['mp'] @ pi['C'].T + pi['d'], kf['mf'] @ pi['C'].T + pi['d'])
            # EM-fitted LDS
            th = em(ytr, 2, iters=150, init=pi, tol=1e-7)
            kf = kalman(y, th['A'], th['Q'], th['C'], th['d'], th['R'])
            score('fitted model (EM)', kf['mp'] @ th['C'].T + th['d'], kf['mf'] @ th['C'].T + th['d'])
            res['fitted model (EM)']['eig'] = [float(np.abs(e)) for e in np.linalg.eigvals(th['A'])] + [float(np.abs(np.angle(np.linalg.eigvals(th['A'])[0])))]
            # true parameters: a limit
            kf = kalman(y, w['A'], w['Q'], w['C'], w['d'], w['R'])
            score('true model (limit)', kf['mp'] @ w['C'].T + w['d'], kf['mf'] @ w['C'].T + w['d'])
            out.append(dict(period=period, train=Ttr, seed=seed, res=res))
            print(period, Ttr, seed, ' '.join(f"{k}:{v['U']:.3f}/{v.get('denoise', float('nan')):.3f}" for k, v in res.items()), flush=True)
print('cpu s', round(time.process_time() - t0, 1))
json.dump(out, open('pilot3_%s_%s.json' % (sys.argv[1], '_'.join(map(str, seeds))), 'w'), indent=1)
