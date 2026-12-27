"""Pilot 3 (development settings, seen): shunt at rest on the f-I curve of two conductance membranes.
usage: python pilot3.py <S|W> <noise 0|1>
Shape: best one-dial fits (subtract a current, divide the current, divide the rate).
Prediction: rules told the unshunted curve f0 (same condition), plus what each names; LIF fitted to the steady f0.
Spikes = upward crossings of -20 mV, counted 200..2000 ms."""
import sys, time, json
import numpy as np
from scipy.optimize import least_squares
from hhlib import Squid, WangBuzsaki, rest, steady, lif_rate

t0 = time.process_time()
key, noisy = sys.argv[1], int(sys.argv[2])
M = Squid(6.3) if key == "S" else WangBuzsaki()
I = np.arange(0.0, 40.01, 0.5) if key == "S" else np.arange(0.0, 3.001, 0.05)
K = np.array([0.0, 0.5, 1.0, 2.0])             # shunt in multiples of the leak g_L
T, WARM, DT, TAUN, SEED = 2000.0, 200.0, 0.01, 5.0, 21
ER = rest(M)
g0 = 0.01 / (rest(M, I=0.01) - ER)
tau0 = M.C / g0
SIG = (2.0 * g0 / np.sqrt(TAUN / (TAUN + tau0))) if noisy else 0.0   # 2 mV SD at rest, linear estimate
GC = K * M.gL


def run(model_step, shape, Igrid, sig, seed):
    rng = np.random.default_rng(seed)
    a = np.exp(-DT / TAUN); b = sig * np.sqrt(1 - a * a)
    xi = np.zeros(len(Igrid))
    st = model_step("init", shape)
    cnt = np.zeros(shape, int); vs = np.zeros(shape); ns = 0
    for k in range(int(T / DT)):
        t = k * DT
        xi = a * xi + b * rng.standard_normal(len(Igrid))
        Iin = Igrid[None, :] + xi[None, :]
        V, spk = model_step(st, Iin)
        if t >= WARM:
            cnt += spk; vs += V; ns += 1
    return cnt / ((T - WARM) / 1000.0), vs / ns


def hh_step_factory(gcs):
    def step(st, Iin):
        if st == "init":
            shape = Iin
            n0, m0, h0 = steady(M, ER)
            return dict(V=np.full(shape, ER), n=np.full(shape, n0), m=np.full(shape, m0), h=np.full(shape, h0),
                        gc=gcs[:, None] * np.ones(shape), above=np.zeros(shape, bool))
        V, n, m, h = st["V"], st["n"], st["m"], st["h"]
        an, bn, am, bm, ah, bh = M.rates(V)
        n = an / (an + bn) + (n - an / (an + bn)) * np.exp(-DT * M.phi * (an + bn))
        if getattr(M, "minst", False):
            m = am / (am + bm)
        else:
            m = am / (am + bm) + (m - am / (am + bm)) * np.exp(-DT * M.phi * (am + bm))
        h = ah / (ah + bh) + (h - ah / (ah + bh)) * np.exp(-DT * M.phi * (ah + bh))
        gna = M.gNa * m**3 * h; gk = M.gK * n**4
        gt = gna + gk + M.gL + st["gc"]
        Vi = (gna * M.ENa + gk * M.EK + M.gL * M.EL + st["gc"] * ER + Iin) / gt
        V = Vi + (V - Vi) * np.exp(-DT * gt / M.C)
        up = V > -20.0
        spk = up & ~st["above"]
        st.update(V=V, n=n, m=m, h=h, above=up)
        return V, spk
    return step


def lif_step_factory(par, gcs):
    g, th, vr, tr = par
    def step(st, Iin):
        if st == "init":
            shape = Iin
            return dict(V=np.full(shape, ER), hold=np.zeros(shape), gc=gcs[:, None] * np.ones(shape))
        gt = g + st["gc"]
        Vi = (g * ER + st["gc"] * ER + Iin) / gt
        V = Vi + (st["V"] - Vi) * np.exp(-DT * gt / M.C)
        V = np.where(st["hold"] > 0, vr, V)
        hold = np.maximum(st["hold"] - DT, 0.0)
        fire = V >= th
        V = np.where(fire, vr, V); hold = np.where(fire, tr, hold)
        st.update(V=V, hold=hold)
        return V, fire
    return step


shape = (len(GC), len(I))
f, vbar = run(hh_step_factory(GC), shape, I, SIG, SEED)
f0, v0 = f[0], vbar[0]
# for the LIF fit use the steady curve always (computed here if noisy)
if noisy:
    fs, _ = run(hh_step_factory(GC[:1]), (1, len(I)), I, 0.0, SEED)
    fsteady = fs[0]
else:
    fsteady = f0


def F0(x):
    return np.interp(x, I, f0, left=0.0, right=np.nan)


def rms(p, truth):
    ok = ~np.isnan(p)
    return float(np.sqrt(np.mean((p[ok] - truth[ok]) ** 2))), int(ok.sum())


def lif_f(par, Igrid, gc=0.0):
    g, th, vr, tr = par
    return lif_rate(M.C, g, ER, th, vr, tr, Igrid, gc=gc, Ec=ER)


best = None
for th0 in (2.0, 5.0, 10.0, 20.0):
    for tr0 in (1.0, 3.0, 8.0):
        x0 = [g0 if g0 > 0.02 else 0.05, ER + th0, ER - 5.0, tr0]
        try:
            fit = least_squares(lambda p: lif_f(p, I) - fsteady, x0=x0,
                                bounds=([0.005, ER + 0.2, ER - 40, 0.05], [10.0, ER + 40, ER + 0.0, 30.0]))
        except ValueError:
            continue
        if best is None or fit.cost < best.cost:
            best = fit
par = best.x
fl, _ = run(lif_step_factory(par, GC), shape, I, SIG, SEED) if noisy else (np.array([lif_f(par, I, gc) for gc in GC]), None)

Irh = I[np.argmax(fsteady > 0)]
theta = ER + Irh / g0
out = dict(model=M.name, noisy=noisy, sigma=SIG, rest=ER, g0=g0, tau0=tau0, theta=theta, Irh=float(Irh),
           lif=list(map(float, par)), lif_fit_rms=rms(lif_f(par, I), fsteady)[0], I=I.tolist(), K=K.tolist(),
           f=f.tolist(), vbar=vbar.tolist(), flif=np.asarray(fl).tolist(), shape={}, rules={})
print(f"{M.name}, noise sigma {SIG:.3f} uA/cm2: rest {ER:.2f} mV, g0 {g0:.4f} mS/cm2, tau0 {tau0:.2f} ms, "
      f"I_rh {Irh}, theta {theta:.2f}, LIF g {par[0]:.3f} th {par[1]:.2f} vr {par[2]:.2f} tref {par[3]:.2f} (fit rms {out['lif_fit_rms']:.2f} Hz)")
for j in range(1, len(GC)):
    truth, gc = f[j], GC[j]
    # shape: one-dial families, dial searched on a fine list
    S = np.linspace(0, I.max(), 1201)
    sub = min((rms(F0(I - s), truth)[0], s) for s in S)
    din = min((rms(F0(I / a), truth)[0], a) for a in np.linspace(1, 4, 601))
    dout = min((rms(f0 / d, truth)[0], d) for d in np.linspace(1, 4, 601))
    out["shape"][str(K[j])] = dict(subtract=sub, divide_current=din, divide_rate=dout)
    rules = {
        "ignore": f0,
        "divide current by (g0+gc)/g0": F0(I * g0 / (g0 + gc)),
        "divide rate by (g0+gc)/g0": f0 * g0 / (g0 + gc),
        "subtract gc(theta-E)": F0(I - gc * (theta - ER)),
        "subtract gc(mean V-E)": F0(I - gc * (v0 - ER)),
        "LIF fitted": np.asarray(fl)[j],
    }
    out["rules"][str(K[j])] = {k: rms(v, truth) for k, v in rules.items()}
    print(f" shunt {K[j]} gL: best subtract {sub[1]:.3f} (rms {sub[0]:.2f} Hz), divide current {din[1]:.3f} ({din[0]:.2f}), "
          f"divide rate {dout[1]:.3f} ({dout[0]:.2f}); implied subtract/gc = {sub[1]/gc:.1f} mV")
    print("   rules rms Hz: " + ", ".join(f"{k} {v[0]:.2f}" for k, v in out["rules"][str(K[j])].items()))
print("  mean V during firing at 25/50/100% of grid:", [round(float(v0[int(q * (len(I) - 1))]), 2) for q in (0.25, 0.5, 1.0)])
json.dump(out, open(f"pilot3_{key}_n{noisy}.json", "w"))
print("cpu s", round(time.process_time() - t0, 1))
