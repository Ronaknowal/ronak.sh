"""Pilot 3 (experiment C): a big swing (pendulum, sin term) with a child who
pumps when the swing gets low and stops when it gets high (state-dependent
switching). One linear model, a switching linear model and a learned flow
field (small tanh network) are fitted to the same estimated latents and
compared on forecasts of held-out trials. Usage: python pilot3.py seed"""
import sys, os, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import psutil
from lds import *

seed = int(sys.argv[1])
rng = np.random.default_rng(seed)
N, T = 40, 200            # 10 s trials
NTR, NTE = 100, 50
GAM_C, GAM_P = 2 / TAU_DECAY, -0.25   # damping when coasting / pumping (1/s) [choice]
A_LO, A_HI = 0.6, 1.1     # child starts pumping below A_LO rad, stops above A_HI [choice]
SUB = 10
t0 = time.process_time()


def simulate_big(rng, n, sig=0.02):
    th = rng.uniform(-1.0, 1.0, n); om = rng.uniform(-1.5, 1.5, n)
    pump = rng.random(n) < 0.5
    Z = np.zeros((n, T, 2)); P = np.zeros((n, T), bool)
    h = DT / SUB
    for t in range(T):
        for _ in range(SUB):
            g = np.where(pump, GAM_P, GAM_C)
            dom = -W0 ** 2 * np.sin(th) - g * om
            th = th + h * om; om = om + h * dom
        om = om + sig * W0 * rng.standard_normal(n)
        amp = np.sqrt(th ** 2 + (om / W0) ** 2)
        pump = np.where(amp < A_LO, True, np.where(amp > A_HI, False, pump))
        Z[:, t, 0] = th; Z[:, t, 1] = om / W0; P[:, t] = pump
    return Z, P


C, b = make_obs(rng, N, gain=0.8)
Ztr, Ptr = simulate_big(rng, NTR); Zte, Pte = simulate_big(rng, NTE)
Ktr = rng.poisson(np.exp(b + Ztr @ C.T)); Kte = rng.poisson(np.exp(b + Zte @ C.T))
Ytr, Yte = tr(Ktr).astype(float), tr(Kte).astype(float)
# shared latent estimate for every dynamics model: smoothing (width 2 bins) + FA(2)
W = 2
fa = FA(2).fit(gauss_smooth(Ytr, W).reshape(-1, N))
Ltr = fa.latents(gauss_smooth(Ytr, W))
Lte_c = fa.latents(gauss_smooth(Yte, W, causal=True))   # causal estimate on test trials
mean_tr = Ytr.reshape(-1, N).mean(0)
x0, x1 = Ltr[:, :-1].reshape(-1, 2), Ltr[:, 1:].reshape(-1, 2)

# (a) one linear model with offset
X0 = np.c_[x0, np.ones(len(x0))]
Wl = np.linalg.lstsq(X0, x1, rcond=None)[0]
lin = lambda x, k=None: np.c_[x, np.ones(len(x))] @ Wl

# (b) switching linear (2 regimes), hard EM with a sticky Viterbi over each trial
def fit_slds(L, K=2, iters=15, stay=0.98):
    ntr = L.shape[0]
    lab = (np.arange(ntr * (T - 1)) // 7 % K).reshape(ntr, T - 1)
    for _ in range(iters):
        Ws, s2 = [], []
        for k in range(K):
            m = lab.ravel() == k
            Wk = np.linalg.lstsq(X0[m], x1[m], rcond=None)[0]; Ws.append(Wk)
            s2.append(((X0[m] @ Wk - x1[m]) ** 2).mean() + 1e-6)
        # per-step costs
        cost = np.stack([((X0 @ Ws[k] - x1) ** 2).sum(1) / (2 * s2[k]) + np.log(s2[k])
                         for k in range(K)], 1).reshape(ntr, T - 1, K)
        lt = -np.log(np.full((K, K), (1 - stay) / (K - 1)) + np.eye(K) * (stay - (1 - stay) / (K - 1)))
        D = cost[:, 0].copy(); bp = np.zeros((ntr, T - 1, K), int)
        for t in range(1, T - 1):
            tot = D[:, :, None] + lt[None]
            bp[:, t] = tot.argmin(1); D = tot.min(1) + cost[:, t]
        lab = np.zeros((ntr, T - 1), int); lab[:, -1] = D.argmin(1)
        for t in range(T - 2, 0, -1):
            lab[:, t - 1] = bp[np.arange(ntr), t, lab[:, t]]
    return Ws, s2, lt
Ws, s2, lt = fit_slds(Ltr)

def slds_regime(L):
    """Filtered regime at the last bin of each trial (forward pass, causal)."""
    a = L[:, :-1].reshape(-1, 2); bnext = L[:, 1:].reshape(-1, 2); n = L.shape[0]; Tn = L.shape[1] - 1
    Xa = np.c_[a, np.ones(len(a))]
    cost = np.stack([((Xa @ Ws[k] - bnext) ** 2).sum(1) / (2 * s2[k]) + np.log(s2[k]) for k in range(2)], 1).reshape(n, Tn, 2)
    D = cost[:, 0].copy()
    for t in range(1, Tn):
        D = (D[:, :, None] + lt[None]).min(1) + cost[:, t]
    return D.argmin(1)

# (c) learned flow field: x_{t+1} = x_t + f(x_t), f = 2 -> 32 tanh -> 2, Adam
def fit_mlp(x0, x1, H=32, steps=3000, lr=3e-3, seed=0):
    r = np.random.default_rng(seed)
    p = [r.standard_normal((2, H)) * 0.5, np.zeros(H), r.standard_normal((H, 2)) * 0.05, np.zeros(2)]
    m = [np.zeros_like(q) for q in p]; v = [np.zeros_like(q) for q in p]
    dx = x1 - x0
    for s in range(1, steps + 1):
        idx = r.choice(len(x0), 2048)
        a = x0[idx]; y = dx[idx]
        hdn = np.tanh(a @ p[0] + p[1]); out = hdn @ p[2] + p[3]
        g = 2 * (out - y) / len(a)
        gW2 = hdn.T @ g; gb2 = g.sum(0); gh = g @ p[2].T * (1 - hdn ** 2)
        gW1 = a.T @ gh; gb1 = gh.sum(0)
        for i, gr in enumerate([gW1, gb1, gW2, gb2]):
            m[i] = 0.9 * m[i] + 0.1 * gr; v[i] = 0.999 * v[i] + 0.001 * gr ** 2
            p[i] -= lr * (m[i] / (1 - 0.9 ** s)) / (np.sqrt(v[i] / (1 - 0.999 ** s)) + 1e-8)
    return p
pm = fit_mlp(x0, x1)
mlp = lambda x, k=None: x + np.tanh(x @ pm[0] + pm[1]) @ pm[2] + pm[3]

# forecasts: cut at bins 60, 100, 140; horizon 20 bins (1 s); score in E[sqrt(K+3/8)] units
H = int(sys.argv[2]) if len(sys.argv) > 2 else 20
tgt_rate = np.exp(b + Zte @ C.T)
res = {}
def score(fn, name, regime=False):
    errs, base = [], []
    for tc in [40, 80, 120]:
        x = Lte_c[:, tc - 1].copy()
        if regime:
            k = slds_regime(Lte_c[:, :tc])
        for h in range(H):
            if regime:
                x = np.stack([np.r_[x[i], 1] @ Ws[k[i]] for i in range(len(x))])
            else:
                x = fn(x)
            pred = fa.m + x @ fa.L.T
            tg = exp_sqrt(tgt_rate[:, tc + h])
            errs.append(((pred - tg) ** 2).mean()); base.append(((mean_tr - tg) ** 2).mean())
    res[name] = round(np.mean(errs) / np.mean(base), 4)
score(lambda x: x, 'persist_latent')
score(lin, 'linear')
score(None, 'switching', regime=True)
score(mlp, 'flow_net')
# limit: the true state at the cut, run forward by the true rule without noise
errs, base = [], []
for tc in [40, 80, 120]:
    th = Zte[:, tc - 1, 0].copy(); om = Zte[:, tc - 1, 1] * W0; pump = Pte[:, tc - 1].copy(); hh = DT / SUB
    for h in range(H):
        for _ in range(SUB):
            g = np.where(pump, GAM_P, GAM_C); dom = -W0 ** 2 * np.sin(th) - g * om
            th = th + hh * om; om = om + hh * dom
        amp = np.sqrt(th ** 2 + (om / W0) ** 2)
        pump = np.where(amp < A_LO, True, np.where(amp > A_HI, False, pump))
        pr = exp_sqrt(np.exp(b + np.stack([th, om / W0], 1) @ C.T)); tg = exp_sqrt(tgt_rate[:, tc + h])
        errs.append(((pr - tg) ** 2).mean()); base.append(((mean_tr - tg) ** 2).mean())
res['limit'] = round(np.mean(errs) / np.mean(base), 4)
# flow field's fixed points: minimise q = |f(z)|^2 / 2 from 30 starts in the cloud
from scipy.optimize import minimize
def fq(z): return 0.5 * ((mlp(z[None])[0] - z) ** 2).sum()
starts = Ltr.reshape(-1, 2)[np.random.default_rng(1).choice(Ltr.shape[0] * T, 30)]
fps = []
for s0 in starts:
    r_ = minimize(fq, s0, method='BFGS', options=dict(gtol=1e-12))
    if r_.fun < 1e-10 and not any(np.linalg.norm(r_.x - f) < 1e-3 for f in fps): fps.append(r_.x)
def jac(z):
    s_ = 1 - np.tanh(z @ pm[0] + pm[1]) ** 2
    return np.eye(2) + ((pm[0] * s_) @ pm[2]).T
res['flow_fixed_points'] = [np.round(f, 3).tolist() for f in fps]
for f in fps:
    e = np.linalg.eigvals(jac(f))
    res[f'flow_fp_{np.round(f,2).tolist()}'] = f"|ev| {np.round(np.abs(e), 4).tolist()} period_s {np.round(2*np.pi/np.maximum(np.abs(np.angle(e)),1e-9)*DT, 2).tolist()}"
res['cloud_sd'] = np.round(Ltr.reshape(-1, 2).std(0), 3).tolist()
el = np.linalg.eigvals(Wl[:2].T)
res['linear_eig'] = f"|ev| {np.round(np.abs(el), 4).tolist()} period_s {np.round(2*np.pi/np.abs(np.angle(el))*DT, 2).tolist()}"
for k in range(2):
    ek = np.linalg.eigvals(Ws[k][:2].T)
    res[f'slds_eig_{k}'] = f"|ev| {np.round(np.abs(ek), 4).tolist()} period_s {np.round(2*np.pi/np.abs(np.angle(ek))*DT, 2).tolist()}"
res['true_coast_per_bin'] = round(float(np.exp(-GAM_C * DT / 2)), 4)
res['true_pump_per_bin'] = round(float(np.exp(-GAM_P * DT / 2)), 4)
res['pump_share'] = round(float(Ptr.mean()), 3)
res['cpu_s'] = round(time.process_time() - t0, 1)
res['peak_mb'] = round(psutil.Process().memory_info().peak_wset / 2**20)
for k, v in res.items(): print(k, v)
