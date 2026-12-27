"""Inverse pilot 2b (every area-based arm gets its own window and scale tuned on past S27 cases): adds the shape lookup built on the WRONG cell (S10's table and transfer
resistances used on S27), with and without one scale tuned on past S27 cases; slow OU noise at
0.02 and 0.05 mV; scores also binned by somatic peak / noise r.m.s. One world (dev seeds)."""
import time, numpy as np, sys
sys.path.insert(0, '.')
from cablesim import build, run, comp_at, dc_transfer
t0 = time.process_time()
Ri, Cm, d, L = 100.0, 0.9, 2.0, 1200.0
dt, tmax, on = 0.025, 120.0, 5.0
locs = np.arange(0, 1200, 50.0)
taus = np.array([0.3, 0.6, 1.2, 2.4])
def units(Rm):
    cell = build([dict(parent=-1, diam=d, L=L, nseg=120)], Rm, Ri, Cm)
    u = {}
    for x in locs:
        c = 0 if x == 0 else comp_at(cell, 0, x)
        for tau in taus:
            _, o = run(cell, [(c, 'I', 1.0 / (tau * np.e), tau, on)], tmax, dt, [0])
            u[(x, tau)] = o[:, 0]
        u[(x, 'dc')] = dc_transfer(cell, c, 0)[0]
    return u
U27, U10 = units(30000.0), units(11111.1)
print("sims cpu", time.process_time() - t0)
t = np.arange(len(U27[(0, taus[0])])) * dt
def ou(sigma, rng, tn=20.0):
    if sigma == 0: return np.zeros(len(t))
    a = np.exp(-dt / tn); e = rng.standard_normal(len(t)) * sigma * np.sqrt(1 - a * a)
    z = np.empty(len(t)); z[0] = sigma * rng.standard_normal()
    for i in range(1, len(t)): z[i] = a * z[i - 1] + e[i]
    return z
def draw(U, n, rng, sigma):
    out = []
    for _ in range(n):
        x = rng.choice(locs); tau = rng.choice(taus); Q = np.exp(rng.uniform(np.log(0.005), np.log(0.05)))
        clean = Q * U[(x, tau)]
        out.append((x, tau, Q, clean + ou(sigma, rng), clean.max()))
    return out
def feats(v):
    w = v - v[t < on].mean(); pk = w.max(); ip = w.argmax()
    return pk, t[ip] - on, dt * np.sum(w >= pk / 2), w
def area(v, W):
    w = feats(v)[3]; m = (t >= on) & (t < on + W); return w[m].sum() * dt
for sigma in [0.0, 0.02, 0.05]:
    past = draw(U27, 400, np.random.default_rng(10), sigma); test = draw(U27, 400, np.random.default_rng(20), sigma)
    # the wrong cell's own simulated past (no noise known to it? give it the same noise)
    past10 = draw(U10, 400, np.random.default_rng(30), sigma)
    Rin = U27[(0, 'dc')]; pk1 = U27[(0, 0.6)].max()
    best = None
    for W in [10, 20, 40, 60, 80, 100, 115]:
        r = np.array([np.log(max(area(v, W), 1e-6) / Rin / Q) for x, tau, Q, v, _ in past])
        e = np.median(np.abs(r - np.median(r)))
        if best is None or e < best[0]: best = (e, W)
    W = best[1]
    def table(P):
        F = np.array([[feats(v)[1], feats(v)[2]] for *_, v, _ in P]); X = np.array([p[0] for p in P]); return F, X, F.std(0)
    F27, X27, s27 = table(past); F10, X10, s10 = table(past10)
    def place(v, F, X, s, k=15):
        _, rise, hw, _ = feats(v); dd = np.sqrt((((F - [rise, hw]) / s) ** 2).sum(1)); return np.median(X[np.argsort(dd)[:k]])
    arms = {
      'peak read at soma': lambda v, x, W: np.log(max(feats(v)[0], 1e-6) / pk1),
      'area read at soma': lambda v, x, W: np.log(max(area(v, W), 1e-6) / Rin),
      'shape lookup (right cell)': lambda v, x, W: np.log(max(area(v, W), 1e-6) / U27[(place(v, F27, X27, s27), 'dc')]),
      'shape lookup (S10 table)': lambda v, x, W: np.log(max(area(v, W), 1e-6) / U10[(place(v, F10, X10, s10), 'dc')]),
      'told the place (limit)': lambda v, x, W: np.log(max(area(v, W), 1e-6) / U27[(x, 'dc')]),
    }
    Ws = [10, 20, 40, 60, 80, 100, 115]
    names = list(arms) + ['S10 table, untuned']
    E = {k: [] for k in names}; snr = []; chosen = {}
    for k, fn in arms.items():
        best = None
        for Wc in (Ws if k != 'peak read at soma' else [None]):
            r = np.array([fn(v, x, Wc) - np.log(Q) for x, tau, Q, v, _ in past])
            sc = np.median(r); e = np.median(np.abs(r - sc))
            if best is None or e < best[0]: best = (e, Wc, sc)
        chosen[k] = best[1:]
    print("chosen (window, log scale):", {k: (w, round(c, 3)) for k, (w, c) in chosen.items()})
    for x, tau, Q, v, cpk in test:
        for k, fn in arms.items():
            Wc, sc = chosen[k]; E[k].append(fn(v, x, Wc) - sc - np.log(Q))
        E['S10 table, untuned'].append(arms['shape lookup (S10 table)'](v, x, 115) - np.log(Q))
        snr.append(cpk / sigma if sigma > 0 else np.inf)
    snr = np.array(snr)
    print(f"\nnoise {sigma} mV (OU 20 ms); clean somatic peaks {np.min([c[4] for c in test]):.3f}-{np.max([c[4] for c in test]):.3f} mV")
    bins = [('all', snr > -1)] + ([] if sigma == 0 else [('peak/noise <4', snr < 4), ('4-20', (snr >= 4) & (snr <= 20)), ('>20', snr > 20)])
    for bn, m in bins:
        print(f"  [{bn}: {m.sum()} cases]")
        for k in names:
            e = np.abs(np.array(E[k]))[m]
            print(f"    {k:28s} median |ln| {np.median(e):.3f}  within 20% {np.mean(e < np.log(1.2)):.3f}  90th {np.quantile(e, .9):.3f}")
print("cpu", time.process_time() - t0)
