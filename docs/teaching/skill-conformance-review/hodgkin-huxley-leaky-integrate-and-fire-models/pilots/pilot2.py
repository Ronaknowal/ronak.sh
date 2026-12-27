"""Pilot 2 (development settings): does a shunt at rest divide or subtract the firing rate of the
squid HH membrane, and which simple rule predicts the shunted f-I curve from the unshunted one?
Steady current and noisy (OU) current. Spikes = upward crossings of -20 mV."""
import sys, time, json
import numpy as np
from scipy.optimize import least_squares
from hhlib import Squid, rest, steady, lif_rate, simulate_lif

t0 = time.process_time()
M = Squid(6.3)
ER = rest(M)
g0 = 0.1 / (rest(M, I=0.1) - ER)       # slope conductance at rest
I = np.arange(0.0, 40.01, 1.0)          # development grid
GC = np.array([0.0, 0.15, 0.3, 0.6])   # mS/cm2, shunt at Ec = rest
SIG = float(sys.argv[1]) if len(sys.argv) > 1 else 0.0
SEED = 11
T, WARM, DT, TAUN = 2000.0, 200.0, 0.01, 5.0


def run_hh(gc_list, Igrid, sig, seed):
    shape = (len(gc_list), len(Igrid))
    rng = np.random.default_rng(seed)
    V = np.full(shape, ER); n0, m0, h0 = steady(M, ER)
    n = np.full(shape, n0); m = np.full(shape, m0); h = np.full(shape, h0)
    gc = np.asarray(gc_list)[:, None] * np.ones(shape)
    xi = np.zeros(len(Igrid)); a = np.exp(-DT / TAUN); b = sig * np.sqrt(1 - a * a)
    cnt = np.zeros(shape, int); vsum = np.zeros(shape); nsum = 0
    above = V > -20.0
    for k in range(int(T / DT)):
        t = k * DT
        xi = a * xi + b * rng.standard_normal(len(Igrid))   # same noise for every shunt (paired)
        Iin = Igrid[None, :] + xi[None, :]
        an, bn, am, bm, ah, bh = M.rates(V)
        n = an / (an + bn) + (n - an / (an + bn)) * np.exp(-DT * M.phi * (an + bn))
        m = am / (am + bm) + (m - am / (am + bm)) * np.exp(-DT * M.phi * (am + bm))
        h = ah / (ah + bh) + (h - ah / (ah + bh)) * np.exp(-DT * M.phi * (ah + bh))
        gna = M.gNa * m**3 * h; gk = M.gK * n**4
        gt = gna + gk + M.gL + gc
        Vi = (gna * M.ENa + gk * M.EK + M.gL * M.EL + gc * ER + Iin) / gt
        V = Vi + (V - Vi) * np.exp(-DT * gt / M.C)
        up = V > -20.0
        if t >= WARM:
            cnt += up & ~above; vsum += V; nsum += 1
        above = up
    return cnt / ((T - WARM) / 1000.0), vsum / nsum


f, vbar = run_hh(GC, I, SIG, SEED)
f0, v0 = f[0], vbar[0]

# rivals, each told f0 (and what is named)
def interp(x):  # f0 at arbitrary current, linear interpolation, 0 below grid
    return np.interp(x, I, f0, left=0.0)

# threshold voltage from rest measurements: theta = ER + I_rh / g0, I_rh = first current with f0 > 0
Irh = I[np.argmax(f0 > 0)]
theta = ER + Irh / g0
pred = {}
for j, gc in enumerate(GC[1:], 1):
    p = {}
    p["ignore"] = f0
    p["divide input"] = interp(I * g0 / (g0 + gc))
    p["divide output"] = f0 * g0 / (g0 + gc)
    p["subtract at mark"] = interp(I - gc * (theta - ER))
    p["subtract at mean V"] = interp(I - gc * (v0 - ER))
    pred[gc] = p

# LIF fitted to the steady unshunted curve (C = 1, E = rest), parameters g, theta, Vreset, tref
def lif_f(par, Igrid, gc=0.0):
    g, th, vr, tr = par
    return lif_rate(1.0, g, ER, th, vr, tr, Igrid, gc=gc, Ec=ER)

fit = least_squares(lambda p: lif_f(p, I) - f0, x0=[g0, ER + 6.0, ER - 8.0, 3.0],
                    bounds=([0.05, ER + 0.5, ER - 30, 0.1], [5.0, ER + 30, ER + 0.0, 20.0]))
par = fit.x
for j, gc in enumerate(GC[1:], 1):
    if SIG == 0:
        pred[gc]["LIF fitted"] = lif_f(par, I, gc)
    else:
        rng = np.random.default_rng(SEED)
        # same noise path as HH: simulate LIF with OU input
        shape = (len(I),)
        xi = np.zeros(len(I)); a = np.exp(-DT / TAUN); b = SIG * np.sqrt(1 - a * a)
        noise = []
        class Box: pass
        state = {"xi": xi}
        def Ifn(t, r):
            state["xi"] = a * state["xi"] + b * rng.standard_normal(len(I))
            return I + state["xi"]
        out = simulate_lif(1.0, par[0], ER, par[1], par[2], par[3], Ifn, T, dt=DT, gc=gc, Ec=ER,
                           shape=shape, count_from=WARM)
        pred[gc]["LIF fitted"] = out["count"] / ((T - WARM) / 1000.0)

res = {"sigma": SIG, "g0": g0, "theta": theta, "Irh": Irh, "lif": list(par),
       "lif_fit_rms": float(np.sqrt(np.mean((lif_f(par, I) - f0) ** 2))), "f": f.tolist(), "vbar": vbar.tolist(), "rms": {}}
print(f"sigma {SIG}: g0 {g0:.4f}, I_rh {Irh}, theta {theta:.2f} mV, LIF fit g {par[0]:.3f} th {par[1]:.2f} vr {par[2]:.2f} tref {par[3]:.2f} (rms {res['lif_fit_rms']:.2f} Hz)")
print("f0 at 0,5,10,20,30,40:", [round(float(f0[int(i)]), 1) for i in (0, 5, 10, 20, 30, 40)],
      "mean V at 10,20,40:", [round(float(v0[i]), 2) for i in (10, 20, 40)])
for j, gc in enumerate(GC[1:], 1):
    truth = f[j]
    row = {k: float(np.sqrt(np.mean((v - truth) ** 2))) for k, v in pred[gc].items()}
    res["rms"][str(gc)] = row
    print(f" gc {gc}: truth at 10,20,30,40: {[round(float(truth[i]),1) for i in (10,20,30,40)]}")
    print("   rms Hz: " + ", ".join(f"{k} {v:.1f}" for k, v in row.items()))
json.dump(res, open(f"pilot2_sig{SIG:g}.json", "w"), indent=1)
print("cpu s", round(time.process_time() - t0, 1))
