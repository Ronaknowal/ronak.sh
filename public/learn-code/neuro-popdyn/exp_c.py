"""Experiment C: deep rocking. One linear model, a switching linear model and a flow network are
fitted to the same estimated latents and compared on forecasts of held-out trials, beside the last
value and the limit (true state, true rule). Usage: python -B exp_c.py SEED OUTFILE"""
import sys, json, time
import numpy as np
import popdyn as pd

seed, outfile = int(sys.argv[1]), sys.argv[2]
t0 = time.process_time()
rng = np.random.default_rng(seed)
N, T, NTR, NTE = 40, 200, 100, 50
W = 2                                  # latent smoothing width (bins), fixed for every arm
CUTS = [40, 80, 120]
HS = {'1s': 20, '3s': 60}

C, b = pd.make_boards(rng, N, gain=0.8)
Ztr, Ptr = pd.simulate_deep(rng, NTR, T); Zte, Pte = pd.simulate_deep(rng, NTE, T)
Ytr = pd.tr(rng.poisson(np.exp(b + Ztr @ C.T)))
Yte = pd.tr(rng.poisson(np.exp(b + Zte @ C.T)))
fa = pd.FA(2).fit(pd.smooth(Ytr, W).reshape(-1, N))
Ltr = fa.latents(pd.smooth(Ytr, W))
Lte = fa.latents(pd.smooth(Yte, W, causal=True))
mean_tr = Ytr.reshape(-1, N).mean(0)
rate_te = np.exp(b + Zte @ C.T)


def affine(X0, X1):
    return np.linalg.lstsq(np.c_[X0, np.ones(len(X0))], X1, rcond=None)[0]


def run_forecast(step, L, H, cut):
    x = L[:, cut - 1].copy(); out = []
    for h in range(H):
        x = step(x, h); out.append(x)
    return np.stack(out, 1)


def score_states(pred_by_cut, H):
    """U: (prediction - E[sqrt(K+3/8)])^2 over the flat training mean's, pooled over cuts and steps."""
    err = base = 0.0
    for cut, S in pred_by_cut.items():
        pred = fa.m + S @ fa.L.T
        tg = pd.exp_sqrt(rate_te[:, cut:cut + H])
        err += ((pred - tg) ** 2).mean(); base += ((mean_tr - tg) ** 2).mean()
    return float(err / base)


def make_switch(L, K, stay):
    m = pd.fit_switching(L, K=K, stay=stay)
    state = {}
    def step(x, h):
        if h == 0:
            state['k'] = pd.switching_regime_now(m, state['past'])
        k = state['k']
        return np.stack([np.r_[x[i], 1] @ m['W'][k[i]] for i in range(len(x))])
    step.state = state; step.model = m
    return step


def run_switch(step, L, H, cut):
    step.state['past'] = L[:, :cut]
    return run_forecast(step, L, H, cut)


def inner(S_fn, Lval):
    """Choice score on training trials: latent forecast error 1 s ahead on the last 30 training trials."""
    return float(sum(((S_fn(c) - Lval[:, c:c + 20]) ** 2).mean() for c in CUTS))


Lfit, Lval = Ltr[:70], Ltr[70:]
res = dict(seed=seed)
Wl = affine(Ltr[:, :-1].reshape(-1, 2), Ltr[:, 1:].reshape(-1, 2))
res['linear_eig'] = pd.eig_list(Wl[:2].T)

sw_scores = {}
for K in (2, 3):
    for stay in (0.9, 0.95, 0.98, 0.995):
        st = make_switch(Lfit, K, stay)
        sw_scores[f'{K}_{stay}'] = inner(lambda c: run_switch(st, Lval, 20, c), Lval)
kbest = min(sw_scores, key=sw_scores.get)
K_, stay_ = int(kbest.split('_')[0]), float(kbest.split('_')[1])
res['switch_inner'] = sw_scores; res['switch_choice'] = [K_, stay_]
sw = make_switch(Ltr, K_, stay_)
res['switch_eigs'] = [pd.eig_list(Wk[:2].T) for Wk in sw.model['W']]
lab = sw.model['labels']; feet = Ptr[:, 1:]
res['switch_feet_agreement'] = float(max(np.mean((lab == k) == feet) for k in range(K_)))

x0f, x1f = Lfit[:, :-1].reshape(-1, 2), Lfit[:, 1:].reshape(-1, 2)
fl_scores = {}
for H in (8, 32):
    p = pd.fit_flow(x0f, x1f, H=H, seed=0)
    fl_scores[str(H)] = inner(lambda c: run_forecast(lambda x, h: pd.flow_step(p, x), Lval, 20, c), Lval)
Hbest = int(min(fl_scores, key=fl_scores.get))
res['flow_inner'] = fl_scores; res['flow_H'] = Hbest
cands = []
for s in range(3):
    p = pd.fit_flow(x0f, x1f, H=Hbest, seed=s)
    cands.append((inner(lambda c: run_forecast(lambda x, h: pd.flow_step(p, x), Lval, 20, c), Lval), s))
s_best = min(cands)[1]; res['flow_start'] = s_best
pflow = pd.fit_flow(Ltr[:, :-1].reshape(-1, 2), Ltr[:, 1:].reshape(-1, 2), H=Hbest, seed=s_best)

for name, Hh in HS.items():
    out = {}
    out['last_value'] = score_states({c: np.repeat(Lte[:, c - 1:c], Hh, 1) for c in CUTS}, Hh)
    out['linear'] = score_states({c: run_forecast(lambda x, h: np.c_[x, np.ones(len(x))] @ Wl, Lte, Hh, c) for c in CUTS}, Hh)
    out['switching'] = score_states({c: run_switch(sw, Lte, Hh, c) for c in CUTS}, Hh)
    out['flow'] = score_states({c: run_forecast(lambda x, h: pd.flow_step(pflow, x), Lte, Hh, c) for c in CUTS}, Hh)
    err = base = 0.0
    for c in CUTS:
        S = pd.run_deep_forward(Zte[:, c - 1], Pte[:, c - 1], Hh)
        pr = pd.exp_sqrt(np.exp(b + S @ C.T)); tg = pd.exp_sqrt(rate_te[:, c:c + Hh])
        err += ((pr - tg) ** 2).mean(); base += ((mean_tr - tg) ** 2).mean()
    out['limit'] = float(err / base)
    res['U_' + name] = out

starts = Ltr.reshape(-1, 2)[np.random.default_rng(seed + 7).choice(NTR * T, 30)]
fps = pd.fixed_points(pflow, starts)
res['flow_fixed_points'] = [dict(point=[float(v) for v in f], eig=pd.eig_list(pd.flow_jacobian(pflow, f))) for f in fps]
eps = 1e-6; J = np.zeros((2, 2))
for j in range(2):
    e = np.zeros(2); e[j] = eps
    J[:, j] = (pd.run_deep_forward(e[None], np.array([True]), 1)[0, 0]
               - pd.run_deep_forward(-e[None], np.array([True]), 1)[0, 0]) / (2 * eps)
res['true_upright_feet_eig'] = pd.eig_list(J)
res['feet_share'] = float(Ptr.mean())
res['flow_weights'] = [w.tolist() for w in pflow]
res['cpu_s'] = round(time.process_time() - t0, 1)
json.dump(res, open(outfile, 'w'), indent=1)
print(json.dumps({k: res[k] for k in ['seed', 'U_1s', 'U_3s', 'switch_choice', 'flow_H', 'cpu_s']}))
