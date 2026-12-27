"""Pilot 1 (experiment A): static vs dynamical latent models on held-out
pinwheels (co-smoothing) and on held-out future bins (forecasting).
Free swing, 4 push conditions. Usage: python pilot1.py seed sig_w"""
import sys, os, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import psutil
from lds import *

seed = int(sys.argv[1]); sig_w = float(sys.argv[2])
rng = np.random.default_rng(seed)
N, T, PUSH = 40, 120, 10
NTR, NTE = 120, 60
pushes = [[0, 0.4], [0, 0.8], [0, -0.4], [0, -0.8]]
A = swing_A()
C, b = make_obs(rng, N)
tr_ = simulate(rng, A, C, b, NTR, T, PUSH, pushes, sig_w)
te_ = simulate(rng, A, C, b, NTE, T, PUSH, pushes, sig_w)
Ytr, Yte = tr(tr_['K']).astype(float), tr(te_['K']).astype(float)
Str = exp_sqrt(te_['rate'])              # target on test: E[sqrt(K+3/8)]
held_out = np.zeros(N, bool); held_out[rng.choice(N, 10, replace=False)] = True
hin = ~held_out
mean_tr = Ytr.reshape(-1, N).mean(0)
t0 = time.process_time()


def U(pred, sl=(slice(None), slice(None)), cols=held_out):
    tgt = Str[sl][..., cols]; p = pred[..., cols] if pred.shape[-1] == N else pred
    base = ((mean_tr[cols] - tgt) ** 2).mean()
    return ((p - tgt) ** 2).mean() / base

res = {}
# ---------- co-smoothing: predict held-out pinwheels from held-in on test trials
# trial average per condition (needs the condition label; no held-in use)
psth_raw = np.stack([Ytr[tr_['cond'] == c].mean(0) for c in range(4)])
# smoothing width of the trial average chosen on training trials (first 80 build, last 40 judge)
bw = None
for w_ in [0, 1, 2, 3, 4, 6]:
    pa = gauss_smooth(np.stack([Ytr[:80][tr_['cond'][:80] == c].mean(0) for c in range(4)]), w_)
    e_ = ((pa[tr_['cond'][80:]] - Ytr[80:]) ** 2).mean()
    if bw is None or e_ < bw[0]: bw = (e_, w_)
psth = gauss_smooth(psth_raw, bw[1]); res_avg_w = bw[1]
res['cos_trial_avg'] = U(psth[te_['cond']])
# smoothing + FA (static, two-stage), width chosen on training trials by co-smoothing
best = None
for w in [0, 1, 2, 3, 4, 6, 8]:
    for d in [1, 2, 3, 4]:
        Ys = gauss_smooth(Ytr, w)
        # inner validation: fit FA on first 80 train trials, score held-out cols on last 40
        fa = FA(d).fit(Ys[:80].reshape(-1, N))
        Z = fa.latents(Ys[80:], hin)
        pr = fa.m + Z @ fa.L.T
        err = ((pr[..., held_out] - Ytr[80:][..., held_out]) ** 2).mean()
        if best is None or err < best[0]:
            best = (err, w, d)
_, w, d = best
fa = FA(d).fit(gauss_smooth(Ytr, w).reshape(-1, N))
Z = fa.latents(gauss_smooth(Yte, w), hin)
res['cos_smooth_fa'] = U(fa.m + Z @ fa.L.T); res['cos_smooth_fa_wd'] = (w, d)
# FA without smoothing (static, no time at all)
fa0 = FA(2).fit(Ytr.reshape(-1, N)); Z0 = fa0.latents(Yte, hin)
res['cos_fa_raw'] = U(fa0.m + Z0 @ fa0.L.T)
# LDS (dynamical), latent dim chosen by inner validation over 2..4
bestl = None
for d in [2, 3, 4]:
    m = LDS(d).init_from(Ytr[:80]).em(Ytr[:80], iters=40)
    xs, _, _ = m.smooth(Ytr[80:], hin)
    err = ((m.predict_obs(xs)[..., held_out] - Ytr[80:][..., held_out]) ** 2).mean()
    if bestl is None or err < bestl[0]:
        bestl = (err, d)
dl = bestl[1]
lds = LDS(dl).init_from(Ytr).em(Ytr, iters=60)
xs, _, _ = lds.smooth(Yte, hin)
res['cos_lds'] = U(lds.predict_obs(xs)); res['lds_d'] = dl
res['lds_eig'] = np.round(np.sort_complex(np.linalg.eigvals(lds.A)), 4).tolist()
# true model (limit): true latents smoothed? use true rates' E[sqrt]
res['true_A_eig'] = np.round(np.linalg.eigvals(A), 4).tolist()

# ---------- forecasting: cut at bin 40 (2 s), predict all pinwheels bins 40..59
TC, H = 40, 20
fsl = (slice(None), slice(TC, TC + H))
allc = np.ones(N, bool)
def F(pred):
    return U(pred, fsl, allc)
res['fc_flat'] = F(np.broadcast_to(mean_tr, (NTE, H, N)))
res['fc_trial_avg'] = F(psth[te_['cond']][:, TC:TC + H])
# persistence of a causal smoothed value (width tuned on training)
bp = None
for w in [1, 2, 4, 8, 16]:
    Yc = gauss_smooth(Ytr, w, causal=True)
    e = ((Yc[:, TC - 1:TC] - Ytr[:, TC:TC + H]) ** 2).mean()
    if bp is None or e < bp[0]: bp = (e, w)
Yc = gauss_smooth(Yte, bp[1], causal=True)
res['fc_persist'] = F(np.repeat(Yc[:, TC - 1:TC], H, 1))
# LDS: filter on bins < TC, then propagate
xf, Pf, xp, Pp = lds.filter(Yte[:, :TC])
x = xf[:, -1]; preds = []
for h in range(H):
    x = x @ lds.A.T; preds.append(lds.predict_obs(x))
res['fc_lds'] = F(np.stack(preds, 1))
# PCA + least-squares A on smoothed scores (static latents, fitted dynamics)
def pca_var(Ya, Yb, w_, d_):
    Ys = gauss_smooth(Ya, w_, causal=True); mu = Ys.reshape(-1, N).mean(0)
    _, _, Vt = np.linalg.svd(Ys.reshape(-1, N) - mu, full_matrices=False)
    V = Vt[:d_].T; Zs = (Ys - mu) @ V
    X0 = np.c_[Zs[:, :-1].reshape(-1, d_), np.ones(Zs[:, :-1].size // d_)]
    Wv = np.linalg.lstsq(X0, Zs[:, 1:].reshape(-1, d_), rcond=None)[0]
    x = ((gauss_smooth(Yb[:, :TC], w_, causal=True) - mu) @ V)[:, -1]; preds = []
    for h in range(H):
        x = np.c_[x, np.ones(len(x))] @ Wv; preds.append(mu + x @ V.T)
    return np.stack(preds, 1)
bv = None
for w_ in [0.5, 1, 2, 4]:
    for d_ in [2, 3, 4, 6]:
        e_ = ((pca_var(Ytr[:80], Ytr[80:], w_, d_) - Ytr[80:, TC:TC + H]) ** 2).mean()
        if bv is None or e_ < bv[0]: bv = (e_, w_, d_)
res['fc_pca_var'] = F(pca_var(Ytr, Yte, bv[1], bv[2])); res['pca_var_wd'] = bv[1:]
res['trial_avg_width'] = res_avg_w
# trial average + LDS on residuals (residual dynamics)
Rtr = Ytr - psth[tr_['cond']]
lr = LDS(dl).init_from(Rtr).em(Rtr, iters=60)
Rte = Yte - psth[te_['cond']]
xf, _, _, _ = lr.filter(Rte[:, :TC])
x = xf[:, -1]; preds = []
for h in range(H):
    x = x @ lr.A.T; preds.append(psth[te_['cond']][:, TC + h] + x @ lr.C.T + lr.m)
res['fc_avg_plus_resid'] = F(np.stack(preds, 1))
# limit: true latent at TC propagated by the true A (reads the simulation)
z = te_['z'][:, TC - 1]; preds = []
for h in range(H):
    z = z @ A.T; preds.append(exp_sqrt(np.exp(b + z @ C.T)))
res['fc_limit'] = F(np.stack(preds, 1))
res['cpu_s'] = round(time.process_time() - t0, 1)
res['peak_mb'] = round(psutil.Process().memory_info().peak_wset / 2**20)
for k, v in res.items():
    print(k, v if not isinstance(v, float) else round(v, 4))
