"""Experiment B: the free chair and the walked chair have the same average path. What tells them
apart? Usage: python -B exp_b.py SEED NUDGE N_TRAIN OUTFILE"""
import sys, json, time
import numpy as np
import lds
import popdyn as pd

seed, sig_w, NTR, outfile = int(sys.argv[1]), float(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
t0 = time.process_time()
N, T = 40, 120
P = pd.PUSH_BIN
KICK_BIN, KICK = 60, 0.3
EM = dict(iters=100, tol=1e-5)
res = dict(seed=seed, sig_w=sig_w, n_train=NTR)
C, b = pd.make_boards(np.random.default_rng(seed), N)        # the same floorboards in both worlds
for world in ['free', 'walked']:
    rng = np.random.default_rng(seed * 10 + (world == 'walked'))
    trn = pd.simulate_trials(rng, C, b, NTR, T, sig_w, world=world, jitter=0.0)
    Y, cond = pd.tr(trn['K']), trn['cond']
    mu, V, avg_s = pd.averaged_plane(Y, cond)
    Zb = (avg_s - mu) @ V
    out = {}
    out['rotation_score'], out['general_fit'] = pd.rotation_score(Zb[:, P:])
    zt_avg = pd.trial_average(trn['z'], cond)
    out['rotation_score_true'] = pd.rotation_score(zt_avg[:, P:])[0]
    # whole-trial model: a 2-D state-space model on single trials, no input
    th = lds.em_trials(Y, 2, **EM)
    out['whole_trial'] = pd.eig_list(th['A']); out['whole_trial_rounds'] = len(th['lls'])
    # observed residuals in the averaged plane (unsmoothed single trials)
    Z = (Y - mu) @ V
    Yt = (Z - pd.trial_average(Z, cond)[cond])[:, P + 1:]
    out['plain'] = pd.eig_list(pd.step_plain(Yt))
    srng = np.random.default_rng(seed * 10 + 5 + (world == 'walked'))
    for k in (2, 3):
        out[f'instrument_k{k}'] = pd.eig_list(pd.step_instrument(Yt, k))
        out[f'strength_k{k}'] = pd.instrument_strength(Yt, cond, k, srng)
    # residual state-space model (EM on the residuals of every floorboard)
    Rf = (Y - pd.trial_average(Y, cond)[cond])[:, P + 1:]
    thr = lds.em_trials(Rf, 2, **EM)
    out['residual_model'] = pd.eig_list(thr['A'])
    # limit: least squares on the true residuals
    Rz = (trn['z'] - zt_avg[cond])[:, P + 1:]
    out['limit'] = pd.eig_list(np.linalg.lstsq(Rz[:, :-1].reshape(-1, 2), Rz[:, 1:].reshape(-1, 2), rcond=None)[0].T)
    # the kick test: 200 more trials, half get an extra push at 3.0 s
    kt = pd.simulate_trials(rng, C, b, 200, T, sig_w, world=world, jitter=0.0, kick=(KICK_BIN, KICK))
    mask = kt['kicked']
    Zk = (pd.tr(kt['K']) - mu) @ V
    kicked, plain_ = mask == 1, mask == 0
    # difference kicked - not, within each push condition, then averaged over conditions
    D = np.mean([Zk[kicked & (kt['cond'] == c)].mean(0) - Zk[plain_ & (kt['cond'] == c)].mean(0) for c in range(4)], 0)
    size = np.linalg.norm(D, axis=1)
    out['kick_size'] = [float(v) for v in size[KICK_BIN - 2:KICK_BIN + 41]]
    out['kick_ratio_2s'] = float(np.mean(size[KICK_BIN + 38:KICK_BIN + 41]) / np.mean(size[KICK_BIN + 1:KICK_BIN + 3]))
    Dz = np.mean([kt['z'][kicked & (kt['cond'] == c)].mean(0) - kt['z'][plain_ & (kt['cond'] == c)].mean(0) for c in range(4)], 0)
    sz = np.linalg.norm(Dz, axis=1)
    out['kick_ratio_2s_true'] = float(np.mean(sz[KICK_BIN + 38:KICK_BIN + 41]) / np.mean(sz[KICK_BIN + 1:KICK_BIN + 3]))
    # averaged paths for the drawing (first two conditions, every 2nd bin)
    out['avg_path'] = np.round(Zb[:2, ::2], 4).tolist()
    res[world] = out
res['cpu_s'] = round(time.process_time() - t0, 1)
json.dump(res, open(outfile, 'w'), indent=1)
print(json.dumps({w: {k: res[w][k] for k in ['rotation_score', 'whole_trial', 'plain', 'instrument_k2', 'strength_k2', 'kick_ratio_2s']} for w in ['free', 'walked']} | dict(cpu=res['cpu_s'])))
