"""Inverse pilot: from the somatic trace alone, how big was a synaptic input (its charge)?
Current inputs (linear), so unit responses are reused and scaled. Noise added afterwards."""
import time, numpy as np, sys
sys.path.insert(0, '.')
from cablesim import build, run, comp_at, dc_transfer
t0 = time.process_time()
Rm, Ri, Cm, d, L = 30000.0, 100.0, 0.9, 2.0, 1200.0
dt, tmax, on = 0.025, 120.0, 5.0
cell = build([dict(parent=-1, diam=d, L=L, nseg=120)], Rm, Ri, Cm)
locs = np.arange(0, 1200, 50.0)  # 0 = soma
taus = np.array([0.3, 0.6, 1.2, 2.4])
unit = {}
for x in locs:
    c = 0 if x == 0 else comp_at(cell, 0, x)
    for tau in taus:
        q = 1.0  # pC: alpha amp*tau*e = charge -> amp = 1/(tau e)
        t, o = run(cell, [(c, 'I', q / (tau * np.e), tau, on)], tmax, dt, [0])
        unit[(x, tau)] = o[:, 0]
    unit[(x, 'dc')] = dc_transfer(cell, c, 0)[0]  # MOhm = mV per nA
print("sims cpu", time.process_time() - t0)
Rin = unit[(0, 'dc')]
t = np.arange(len(unit[(0, taus[0])])) * dt
rng = np.random.default_rng(1)
def feats(v):
    base = v[t < on].mean()
    w = v - base
    pk = w.max(); ip = w.argmax()
    rise = t[ip] - on
    hw = dt * np.sum(w >= pk / 2)
    return pk, rise, hw, w
def ou(sigma, rng, tn=20.0):
    a = np.exp(-dt / tn); e = rng.standard_normal(len(t)) * sigma * np.sqrt(1 - a * a)
    z = np.empty(len(t)); z[0] = sigma * rng.standard_normal()
    for i in range(1, len(t)): z[i] = a * z[i - 1] + e[i]
    return z
def draw(n, rng, sigma):
    X = []
    for _ in range(n):
        x = rng.choice(locs); tau = rng.choice(taus); Q = np.exp(rng.uniform(np.log(0.005), np.log(0.05)))
        v = Q * unit[(x, tau)] + ou(sigma, rng)
        X.append((x, tau, Q, v))
    return X
for sigma in [0.0, 0.1, 0.3]:
    past = draw(400, np.random.default_rng(10), sigma); test = draw(400, np.random.default_rng(20), sigma)
    # calibration from a somatic input of median kinetics
    pk_per_pC = unit[(0, 0.6)].max()
    def area(v, W):
        pk, rise, hw, w = feats(v); m = (t >= on) & (t < on + W); return w[m].sum() * dt
    # tune area window on past
    best = None
    for W in [10, 20, 40, 60, 80, 100, 115]:
        r=[np.log(max(area(v, W), 1e-6) / Rin / Q) for x, tau, Q, v in past]; e=np.median(np.abs(r-np.median(r)))
        if best is None or e < best[0]: best = (e, W)
    W = best[1]
    # shape lookup: features of past -> location ; then area / transfer(location)
    P = np.array([[feats(v)[1], feats(v)[2]] for _, _, _, v in past]); Px = np.array([x for x, *_ in past])
    sc = P.std(0)
    # fitted rival: regression of log Q on log pk, log area, rise, hw
    def F(v):
        pk, rise, hw, w = feats(v); a = area(v, W)
        return [1, np.log(max(pk, 1e-6)), np.log(max(a, 1e-6)), rise, hw]
    A = np.array([F(v) for *_, v in past]); y = np.log([Q for _, _, Q, _ in past])
    coef = np.linalg.lstsq(A, y, rcond=None)[0]
    errs = {k: [] for k in ['peak (point neuron)', 'area (point neuron)', 'shape lookup', 'fitted', 'limit: told location']}
    # each point-neuron arm gets its scale fitted on past (median log ratio)
    kp = np.median([np.log(max(feats(v)[0],1e-6)/pk_per_pC/Q) for x,tau,Q,v in past])
    ka = np.median([np.log(max(area(v,W),1e-6)/Rin/Q) for x,tau,Q,v in past])
    for x, tau, Q, v in test:
        pk, rise, hw, w = feats(v); a = area(v, W)
        errs['peak (point neuron)'].append(np.log(max(pk, 1e-6) / pk_per_pC / Q) - kp)
        errs['area (point neuron)'].append(np.log(max(a, 1e-6) / Rin / Q) - ka)
        dd = np.sqrt((((P - [rise, hw]) / sc) ** 2).sum(1)); nn = np.argsort(dd)[:15]
        xh = np.median(Px[nn])
        errs['shape lookup'].append(np.log(max(a, 1e-6) / unit[(xh, 'dc')] / Q))
        errs['fitted'].append(np.array(F(v)) @ coef - np.log(Q))
        errs['limit: told location'].append(np.log(max(a, 1e-6) / unit[(x, 'dc')] / Q))
    print(f"median soma peak {np.median([feats(v)[0] for *_,v in test]):.3f} mV");print(f"\nnoise {sigma} mV rms per {dt} ms sample; area window {W} ms")
    for k, e in errs.items():
        e = np.abs(e); print(f"  {k:24s} median |ln| {np.median(e):.3f}  share within 20% {np.mean(e<np.log(1.2)):.3f}  90th pct {np.quantile(e,.9):.3f}")
print("cpu", time.process_time() - t0)
