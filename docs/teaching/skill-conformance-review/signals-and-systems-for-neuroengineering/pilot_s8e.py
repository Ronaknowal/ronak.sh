"""Pilot 5 (after round 15). The averaged response during the activity, with each test spike's baseline
taken from the 5 ms BEFORE that test spike (pilot_s8d subtracted the whole trace's mean, which holds the
test spikes' own answers). Part 1 validates the estimator on the current-driven linear membrane, where the
true answer is known: its error must fall as 1/sqrt(N). Part 2 reruns the comparison at E_L = -65 mV with
75, 300, 1200 and 4800 test spikes, raw and with a two-number shape fitted, beside the driving-force rule,
the rest response and the fitted kernel (least squares on 20 s of the input train and the voltage)."""
import numpy as np, time

DT = 0.1e-3
TAU_M, TAU_E = 10e-3, 5e-3
E_L, E_E = -65.0, 0.0
DE = E_E - E_L
LAGS = int(0.1 / DT); PERIOD = int(0.25 / DT); B0 = int(0.2 / DT); PRE = int(5e-3 / DT)
DEC = np.exp(-DT / TAU_E)
t0 = time.process_time()


def simulate(spk, gu):
    V = np.empty(spk.size); v = E_L; g = 0.0
    for i in range(spk.size):
        g = g * DEC + gu * spk[i]
        tot = 1.0 + g
        vinf = (E_L + g * E_E) / tot
        v = vinf + (v - vinf) * np.exp(-DT * tot / TAU_M)
        V[i] = v
    return V


def rest_kernel(gu, L=0.2):
    s = np.zeros(int(L / DT)); s[0] = 1
    return simulate(s, gu) - E_L


lo, hi = 1e-4, 1.0
for _ in range(60):
    mid = (lo + hi) / 2
    lo, hi = (mid, hi) if rest_kernel(mid).max() < 0.5 else (lo, mid)
GU = (lo + hi) / 2
h0 = rest_kernel(GU)
H0 = h0[:LAGS]


def linear_membrane(spk):
    return E_L + np.convolve(spk, h0)[:spk.size]


def averaged_response(rate, seed, ntest, system):
    """Voltage averaged on added test spikes; each window's baseline is the mean of the 5 ms before it."""
    ws = []; s = seed
    while len(ws) < ntest:
        rng = np.random.default_rng(s); s += 1
        m = int(20.0 / DT)
        spk = rng.poisson(rate * DT, m).astype(float)
        idx = np.arange(B0, m - LAGS, PERIOD); spk[idx] += 1
        V = system(spk)
        ws += [V[i:i + LAGS] - V[i - PRE:i].mean() for i in idx]
    return np.mean(ws[:ntest], axis=0)


# ---------- Part 1: validation where the truth is known ----------
print("Part 1: current-driven linear membrane, 500 Hz background; error of the averaged response against the true response")
errs = {}
for nt in (75, 300, 1200, 4800):
    e = [np.sqrt(((averaged_response(500, 5000 + 97 * r, nt, linear_membrane) - H0) ** 2).mean()) for r in range(4)]
    errs[nt] = np.mean(e)
    print(f"   {nt:5d} test spikes: RMS error {errs[nt]:.4f} mV (repeats {np.round(e, 4)}), x sqrt(N) = {errs[nt]*np.sqrt(nt):.3f}")
print(f"   ratio 75 -> 4800: {errs[75]/errs[4800]:.2f} (1/sqrt(N) predicts {np.sqrt(4800/75):.2f})")


# ---------- Part 2 ----------
def shape_fit(k):
    t = np.arange(k.size) * DT
    best = None
    for tau in np.arange(1.0e-3, 20.0001e-3, 0.05e-3):
        if abs(tau - TAU_E) < 1e-6:
            continue
        b = np.exp(-t / tau) - np.exp(-t / TAU_E)
        a = (b @ k) / (b @ b); r = ((k - a * b) ** 2).sum()
        if best is None or r < best[0]:
            best = (r, a, tau)
    return best[1] * (np.exp(-t / best[2]) - np.exp(-t / TAU_E)), best[2]


def fitted_kernel(rate, seed, step=5, lags=200):
    """Least squares on a 0.5 ms grid, 100 ms of lags, from 20 s of the input train and the voltage."""
    rng = np.random.default_rng(seed)
    m = int(20.0 / DT)
    spk = rng.poisson(rate * DT, m).astype(float)
    V = simulate(spk, GU)[B0:]; s = spk[B0:]
    mm = (V.size // step) * step
    Vc = V[:mm].reshape(-1, step).mean(1); sc = s[:mm].reshape(-1, step).sum(1)
    X = np.stack([np.roll(sc, k) for k in range(lags)], 1)[lags:]
    X = X - X.mean(0); y = Vc[lags:] - Vc[lags:].mean()
    w = np.linalg.lstsq(X, y, rcond=None)[0]
    return w, step


def predict_fitted(spk, fit, mean_v, b):
    w, step = fit
    s = spk[b:]; mm = (s.size // step) * step
    sc = s[:mm].reshape(-1, step).sum(1)
    return mean_v + np.repeat(np.convolve(sc - sc.mean(), w)[:sc.size], step), mm


sim = lambda s: simulate(s, GU)
print(f"\nPart 2: conductance membrane, E_L -65, g unit {GU:.4f} g_L")
for rate in (200, 500, 1000, 1500, 2000):
    km = {nt: averaged_response(rate, 1000 * rate, nt, sim) for nt in (75, 300, 1200, 4800)}
    fits = {nt: shape_fit(km[nt]) for nt in km}
    fk = fitted_kernel(rate, 201)
    names = ['rest', 'hand', 'fitk'] + [f'a{nt}' for nt in km] + [f's{nt}' for nt in km]
    rows = {k: [] for k in names}; deps = []
    nn = int(4.0 / DT); b = int(0.2 / DT)
    for seed in range(1, 6):
        rng = np.random.default_rng(seed)
        spk = rng.poisson(rate * DT, nn).astype(float)
        V = simulate(spk, GU)[b:]; deps.append(V.mean() - E_L)
        lin = np.convolve(spk, h0)[:nn][b:]
        preds = {'rest': E_L + lin, 'hand': E_L + lin / (1 + lin / DE)}
        pf, mm = predict_fitted(spk, fk, V.mean(), b); preds['fitk'] = pf
        for nt in km:
            preds[f'a{nt}'] = V.mean() + np.convolve(spk - spk[b:].mean(), km[nt])[:nn][b:]
            preds[f's{nt}'] = V.mean() + np.convolve(spk - spk[b:].mean(), fits[nt][0])[:nn][b:]
        for k, p in preds.items():
            VV = V[:p.size]
            rows[k].append((np.sqrt(((p - VV) ** 2).mean()) / VV.std(), p.std() / VV.std()))
    print(f"rate {rate:5d} Hz, mean dV {np.mean(deps):5.2f} mV; fitted decay (ms) 75/300/1200/4800: "
          f"{[round(fits[nt][1]*1e3, 2) for nt in fits]}; tau_m(1-dV/dE) = {10*(1-np.mean(deps)/DE):.2f}")
    for k in names:
        v = np.array(rows[k])
        print(f"     {k:6s} RMSE/SD median {np.median(v[:,0]):.3f}  SD ratio {np.median(v[:,1]):.3f}")
print(f"cpu {time.process_time()-t0:.1f} s")
