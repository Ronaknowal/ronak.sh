"""Pilot 2: the grid fixed for the finals, tau_m 10/20/40 ms, and five rules:
label, rest test, threshold rule, moment rule (E vs V0 at the moment the extra conductance
peaks), linear rule (driving force x conductance, filtered by the membrane, along V0).
Truth: full single-compartment simulation (conductances only, threshold is a drawn mark).
"""
import numpy as np, time, sys

t0 = time.process_time()
cm, EL, theta, Ee = 0.9, -65.0, -50.0, 0.0
tau_e, tau_c = 2.0, 10.0
dt, T, t_e = 0.025, 150.0, 60.0
t = np.arange(0, T, dt)

def alpha(x, tau):
    s = x / tau
    return np.where(s > 0, s * np.exp(1 - s), 0.0)

ge_shape = alpha(t - t_e, tau_e)

def run(gL, ge_peak, gc_peak, Ec, offset, keep=False):
    n = ge_peak.shape[0]
    V = np.full(n, EL); vmax = V.copy(); tr = []
    for k in range(len(t)):
        ge = ge_peak * ge_shape[k]
        gc = gc_peak * alpha(t[k] - (t_e + offset), tau_c)
        G = gL + ge + gc
        Vinf = (gL * EL + ge * Ee + gc * Ec) / G
        V = Vinf + (V - Vinf) * np.exp(-G * dt / cm)
        vmax = np.maximum(vmax, V)
        if keep: tr.append(V.copy())
    return (vmax, np.array(tr)) if keep else vmax

def needed(gL, gc_peak, Ec, offset, iters=30):
    n = gc_peak.shape[0]
    lo = np.zeros(n); hi = np.full(n, 80 * gL)
    for _ in range(iters):
        mid = 0.5 * (lo + hi)
        ok = run(gL, mid, gc_peak, Ec, offset) >= theta
        hi = np.where(ok, mid, hi); lo = np.where(ok, lo, mid)
    return hi

Ecs = np.arange(-85, -34.9, 2.5)
strengths = np.array([0.5, 1, 2, 4.0])
offsets = np.arange(-40, 5.1, 5.0)
E, S, O = [a.ravel() for a in np.meshgrid(Ecs, strengths, offsets, indexing='ij')]

for tau_m in [10.0, 20.0, 40.0]:
    gL = cm / tau_m
    base = needed(gL, np.zeros(1), np.array([EL]), np.array([0.0]))[0]
    _, tr0 = run(gL, np.array([base]), np.zeros(1), np.array([EL]), np.array([0.0]), keep=True)
    V0 = tr0[:, 0]
    kpk = int(np.argmax(V0))
    need = needed(gL, S * gL, E, O)
    eff = np.log(need / base)
    # rules
    label = np.ones(E.size)
    rest = np.where(E < EL - 0.5, 1, np.where(E > EL + 0.5, -1, 0))
    thr = np.where(E < theta, 1, -1)
    tpk = t_e + O + tau_c
    Vat = np.interp(tpk, t, V0)
    moment = np.where(E < Vat, 1, -1)
    # linear rule: d(delta)/dt = -(G0/C) delta + gc (E - V0)/C, sign of delta at V0's peak
    G0 = gL + base * ge_shape
    delta = np.zeros(E.size)
    for k in range(kpk + 1):
        gc = S * gL * alpha(t[k] - (t_e + O), tau_c)
        delta = delta * np.exp(-G0[k] * dt / cm) + gc * (E - V0[k]) * dt / cm
    linear = np.where(delta < 0, 1, -1)   # lowered peak -> harder -> silences
    big = np.abs(eff) >= 0.02
    truth = np.sign(eff)
    print(f"tau_m {tau_m:.0f} ms: base {base/gL:.3f} gL, V0 peak at {t[kpk]-t_e:.2f} ms after onset; cells {E.size}, |eff|>=0.02: {big.sum()}")
    for nm, p in [('label', label), ('rest test', rest), ('threshold rule', thr), ('moment rule', moment), ('linear rule', linear)]:
        print(f"   {nm:15s} {np.mean(p[big] == truth[big]):.3f}")
    # boundary per offset (strength 1): E where effect changes sign
    m1 = S == 1
    bnd = []
    for o in offsets:
        mm = m1 & (O == o)
        e, f = E[mm], eff[mm]
        idx = np.where(np.diff(np.sign(f)) != 0)[0]
        bnd.append(np.interp(0, [f[idx[0]+1], f[idx[0]]], [e[idx[0]+1], e[idx[0]]]) if len(idx) else np.nan)
    print("   boundary E (strength 1) by offset:", " ".join(f"{o:+.0f}:{b:.1f}" for o, b in zip(offsets, bnd)))
    for s in strengths:
        mm = S == s
        bb = []
        for o in [-40, -20, 0]:
            q = mm & (O == o); e, f = E[q], eff[q]
            idx = np.where(np.diff(np.sign(f)) != 0)[0]
            bb.append(np.interp(0, [f[idx[0]+1], f[idx[0]]], [e[idx[0]+1], e[idx[0]]]) if len(idx) else np.nan)
        print(f"   strength {s}: boundary at offsets -40/-20/0: " + " ".join(f"{b:.1f}" for b in bb))
    sys.stdout.flush()
print(f"cpu {time.process_time()-t0:.1f}s")
