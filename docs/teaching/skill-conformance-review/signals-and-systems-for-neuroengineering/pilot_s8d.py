"""Pilot 4 (after design review, round 8).
Part A: section 8 reframed. The depressing synapse (Neuronal Dynamics eq. 3.8, tau_P 500 ms as in their
Fig. 3.3 [para, to re-open], phi 0.5 [choice]) driving a linear membrane at rest: run the delay test and
the adding test of section 2. A static synapse through the same membrane is the control that passes both.
Part B: E2's near-rest claim with E_L = -65 mV, with the measured arm averaged over 75 and over 300 test spikes.
Time grid 0.1 ms; exact exponential steps.
pilot_s8d: as s8c plus a two-number shape fitted to the noisy average (amplitude and membrane decay; tau_e fixed), budgets 75, 300, 1200. pilot_s8c: the measured arm averages the voltage on test spikes (no twin run). pilot_s8b: as pilot_s8, but the measured arm centres the input on the run's own mean count (pilot_s8 used the nominal rate, which put each run's count error into an offset)."""
import numpy as np, time

DT = 0.1e-3
TAU_M, TAU_E, TAU_P, PHI = 10e-3, 5e-3, 0.5, 0.5
E_L, E_E = -65.0, 0.0
DE = E_E - E_L
t0 = time.process_time()


# ---------- Part A ----------
def membrane_current(drive):
    """Linear membrane at rest driven by a current-like synaptic input (response to one unit: 0.5 mV peak)."""
    k = np.arange(int(0.2 / DT)) * DT
    h = (np.exp(-k / TAU_M) - np.exp(-k / TAU_E))
    h = 0.5 * h / h.max()
    return np.convolve(drive, h)[:drive.size]


def synapse(spk, depressing):
    P = 1.0; out = np.zeros(spk.size); dec = np.exp(-DT / TAU_P)
    for i in range(spk.size):
        P = 1.0 + (P - 1.0) * dec
        if spk[i]:
            out[i] = spk[i] * (P if depressing else 1.0)
            if depressing:
                P *= (1 - PHI) ** spk[i]
    return out


def system(spk, depressing):
    return membrane_current(synapse(spk, depressing))


n = int(3.0 / DT)
rng = np.random.default_rng(7)
A = (rng.random(n) < 10 * DT).astype(float)        # 10 Hz Poisson train
B = (rng.random(n) < 10 * DT).astype(float)
B[A > 0] = 0
shift = int(0.137 / DT)
for dep in (False, True):
    yA = system(A, dep)
    Ad = np.zeros(n); Ad[shift:] = A[:-shift]
    yAd = system(Ad, dep)
    delay_err = np.abs(yAd[shift:] - yA[:-shift]).max()
    yB = system(B, dep); yAB = system(A + B, dep)
    add_err = np.abs(yAB - (yA + yB)).max() / np.abs(yAB).max()
    mean_ratio = (yA + yB).mean() / yAB.mean()
    print(f"{'depressing' if dep else 'static   '}: delay test max diff {delay_err:.2e} mV | adding test: "
          f"largest gap {100*add_err:.1f}% of the largest output; sum of answers / answer to the sum (mean) {mean_ratio:.3f}")

print("paired spikes: second answer / first, 1 - phi*exp(-d/tau_P), and simulated")
for d_ms in (10, 50, 200, 500, 1000, 2000):
    s = np.zeros(int(3 / DT)); s[100] = 1; s[100 + int(d_ms * 1e-3 / DT)] = 1
    out = synapse(s, True)
    sim = out[100 + int(d_ms * 1e-3 / DT)] / out[100]
    print(f"   {d_ms:5d} ms: formula {1 - PHI*np.exp(-d_ms*1e-3/TAU_P):.3f}  simulated {sim:.3f}")
for phi in (0.2, 0.5, 0.8):
    print(f"   phi {phi}: overshoot 1 + phi R tau_P at 20 Hz = {1 + phi*20*TAU_P:.1f}")


# ---------- Part B ----------
DEC = np.exp(-DT / TAU_E)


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
LAGS = int(0.1 / DT); PERIOD = int(0.25 / DT); B0 = int(0.2 / DT)


def measured_kernel(rate, seed, ntest):
    """What an experimenter can do: add test spikes to the activity and average the voltage aligned on
    them, minus the mean voltage. No twin run with the same background (pilot_s8/s8b used one)."""
    ks = []; s = seed
    while sum(len(k) for k in ks) < ntest:
        rng = np.random.default_rng(s); s += 1
        m = int(20.0 / DT)
        spk = rng.poisson(rate * DT, m).astype(float)
        test = spk.copy(); idx = np.arange(B0, m - LAGS, PERIOD); test[idx] += 1
        V = simulate(test, GU)
        ks.append([V[i:i + LAGS] - V[B0:].mean() for i in idx])
    allk = np.concatenate(ks)[:ntest]
    return allk.mean(0)


def shape_fit(k):
    t = np.arange(k.size) * DT
    best = None
    for tau in np.linspace(1e-3, 20e-3, 381):
        if abs(tau - TAU_E) < 1e-5:
            continue
        b = np.exp(-t / tau) - np.exp(-t / TAU_E)
        a = (b @ k) / (b @ b); r = ((k - a * b) ** 2).sum()
        if best is None or r < best[0]:
            best = (r, a, tau)
    return best[1] * (np.exp(-t / best[2]) - np.exp(-t / TAU_E)), best[2]


print(f"\nPart B: E_L -65, g unit {GU:.4f} g_L; 10 % point at {DE/11:.2f} mV")
for rate in (200, 500, 1000, 1500):
    km = {nt: measured_kernel(rate, 1000 * rate, nt) for nt in (75, 300, 1200)}
    fits = {nt: shape_fit(km[nt]) for nt in km}
    print('   fitted membrane decay (ms) at 75/300/1200:', [round(fits[nt][1]*1e3, 2) for nt in fits], ' expected about', round(TAU_M*1e3*(1-0)/(1+GU*rate*TAU_E), 2))
    rows = {k: [] for k in ('rest', 'hand', 'm300', 'm1200', 'f75', 'f300', 'f1200')}; deps = []
    nn = int(4.0 / DT); b = int(0.2 / DT)
    for seed in range(1, 6):
        rng = np.random.default_rng(seed)
        spk = rng.poisson(rate * DT, nn).astype(float)
        V = simulate(spk, GU)[b:]; deps.append(V.mean() - E_L)
        lin = np.convolve(spk, h0)[:nn][b:]
        preds = {'rest': E_L + lin, 'hand': E_L + lin / (1 + lin / DE),
                 'm300': V.mean() + np.convolve(spk - spk.mean(), km[300])[:nn][b:],
                 'm1200': V.mean() + np.convolve(spk - spk.mean(), km[1200])[:nn][b:]}
        for nt in (75, 300, 1200):
            preds[f'f{nt}'] = V.mean() + np.convolve(spk - spk.mean(), fits[nt][0])[:nn][b:]
        for k, p in preds.items():
            rows[k].append((np.sqrt(((p - V) ** 2).mean()) / V.std(), p.std() / V.std()))
    print(f"rate {rate:5d} Hz, mean dV {np.mean(deps):5.2f} mV, formula overshoot {100*np.mean(deps)/(DE-np.mean(deps)):.1f}%")
    for k, v in rows.items():
        v = np.array(v)
        print(f"     {k:5s} RMSE/SD median {np.median(v[:,0]):.3f} (seeds {np.round(v[:,0],3)})  SD ratio {np.median(v[:,1]):.3f}")
print(f"cpu {time.process_time()-t0:.1f} s")
