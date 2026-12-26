"""Pilot 3: tau_m 10 ms [source: Neuronal Dynamics 1.3.1], tau_s 5 ms and E_s 0 mV [source: ND 3.1],
E_L -70 mV and PSP 0.5 mV [choice]. Arms: rest kernel, driving-force hand rule, kernel MEASURED during
the activity (extra test spikes, difference of two runs on the same input), least-squares kernel fitted
on a separate seed at the same rate, mean only. Plus depression (ND eq. 3.8, tau_P 500 ms, f_D 0.5 choice)."""
import numpy as np, time

DT = 0.1e-3
TAU_M, TAU_S = 10e-3, 5e-3
E_L, E_S = -70.0, 0.0
D = E_S - E_L
PSP = 0.5
T_SIM, BURN = 4.0, 0.2
n = int(T_SIM / DT); b = int(BURN / DT)
DEC = np.exp(-DT / TAU_S)


def simulate(spk, gw):
    """gw: conductance added per spike (units of g_L), per time step (array) or scalar."""
    gw = np.broadcast_to(gw, spk.shape)
    V = np.empty(spk.size); v = E_L; g = 0.0
    for i in range(spk.size):
        g = g * DEC + gw[i] * spk[i]
        tot = 1.0 + g
        vinf = (E_L + g * E_S) / tot
        v = vinf + (v - vinf) * np.exp(-DT * tot / TAU_M)
        V[i] = v
    return V


def rest_kernel(gu, L=0.2):
    s = np.zeros(int(L / DT)); s[0] = 1
    return simulate(s, gu) - E_L


lo, hi = 1e-4, 1.0
for _ in range(60):
    mid = (lo + hi) / 2
    lo, hi = (mid, hi) if rest_kernel(mid).max() < PSP else (lo, mid)
GU = (lo + hi) / 2
h0 = rest_kernel(GU)
print(f"g unit {GU:.4f} gL, peak {h0.max():.3f} mV at {h0.argmax()*DT*1e3:.1f} ms, area {h0.sum()*DT*1e3:.2f} mV ms")

LAGS = int(0.1 / DT)


def measured_kernel(rate, seed, period=0.25):
    rng = np.random.default_rng(seed)
    spk = rng.poisson(rate * DT, n).astype(float)
    base = simulate(spk, GU)
    test = spk.copy(); idx = np.arange(b, n - LAGS, int(period / DT)); test[idx] += 1
    diff = simulate(test, GU) - base
    # windows after each test spike; tails overlap little at period >> tau
    return np.mean([diff[i:i + LAGS] for i in idx], axis=0)


def fitted_kernel(rate, seed, step=5, lags=100):
    """least squares on a 0.5 ms grid: V - mean = sum_k w_k * count(t - k)."""
    rng = np.random.default_rng(seed)
    spk = rng.poisson(rate * DT, n).astype(float)
    V = simulate(spk, GU)[b:]; s = spk[b:]
    m = (V.size // step) * step
    Vc = V[:m].reshape(-1, step).mean(1); sc = s[:m].reshape(-1, step).sum(1)
    X = np.stack([np.roll(sc, k) for k in range(lags)], 1)[lags:]
    X = X - X.mean(0); y = Vc[lags:] - Vc[lags:].mean()
    w = np.linalg.lstsq(X, y, rcond=None)[0]
    return w, Vc.mean(), step, lags


def predict_fitted(spk, fit):
    w, mu, step, lags = fit
    s = spk[b:]; m = (s.size // step) * step
    sc = s[:m].reshape(-1, step).sum(1)
    p = np.convolve(sc - sc.mean(), w)[:sc.size]
    return mu + np.repeat(p, step), m


t0 = time.process_time()
for rate in (200, 500, 1000, 2000, 3000, 4000):
    hm = measured_kernel(rate, 900 + rate)
    fit = fitted_kernel(rate, 800 + rate)
    res = {k: [] for k in ('rest', 'hand', 'meas', 'fit', 'mean')}
    deps = []
    for seed in range(3):
        rng = np.random.default_rng(seed)
        spk = rng.poisson(rate * DT, n).astype(float)
        V = simulate(spk, GU)[b:]
        dep = V.mean() - E_L; deps.append(dep); sd = V.std()
        lin = np.convolve(spk, h0)[:n][b:]
        preds = {'rest': E_L + lin, 'hand': E_L + lin / (1 + lin / D),
                 'meas': V.mean() + np.convolve(spk - rate * DT, hm)[:n][b:],  # mean taken as measured (no-model)
                 'mean': np.full(V.size, V.mean())}
        pf, m = predict_fitted(spk, fit); preds['fit'] = pf
        for k, p in preds.items():
            VV = V[:p.size]
            res[k].append(((p.mean() - E_L) / (VV.mean() - E_L) - 1, np.sqrt(((p - VV) ** 2).mean()) / VV.std(), p.std() / VV.std()))
    hdec = np.argmax(hm < hm.max() / np.e) * DT * 1e3
    print(f"rate {rate:5d}: dep {np.mean(deps):5.2f} mV, formula err {100*np.mean(deps)/(D-np.mean(deps)):5.1f}%, measured-kernel peak {hm.max():.3f} mV, 1/e fall at {hdec:.1f} ms (rest {np.argmax(h0 < h0.max()/np.e)*DT*1e3:.1f})")
    for k, v in res.items():
        v = np.array(v).mean(0)
        print(f"     {k:5s} mean err {100*v[0]:+6.1f}%  rmse/sd {v[1]:.3f}  sd ratio {v[2]:.3f}")
print(f"cpu {time.process_time()-t0:.1f}s")

# depression: share of the first PSP's conductance at steady state
TAU_P, F_D = 0.5, 0.5
for R in (1, 2, 5, 10, 20, 50):
    e = np.exp(-1 / (R * TAU_P))
    print(f"depression {R:3d} Hz: periodic steady share {(1-e)/(1-(1-F_D)*e):.3f}, Poisson mean share {1/(1+F_D*R*TAU_P):.3f}")
