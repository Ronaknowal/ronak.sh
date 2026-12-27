"""Pilot 5 (steady current only, reuses pilot 3's saved truth): two more rules.
(a) the I-V rule: shift f0 by the change in the steady-state rheobase, read from the steady I-V curve plus the shunt.
(b) LIF from rest measurements: g = slope conductance at rest, theta = voltage of the I-V curve's knee
    (where the steady current stops rising), reset = the trough after a spike, tref = spike width at -20 mV."""
import json
import numpy as np
from hhlib import Squid, WangBuzsaki, rest, steady, lif_rate, simulate_hh

for key, M in (("S", Squid(6.3)), ("W", WangBuzsaki())):
    d = json.load(open(f"pilot3_{key}_n0.json"))
    I = np.array(d["I"]); f = np.array(d["f"]); K = np.array(d["K"]); ER = d["rest"]; g0 = d["g0"]
    f0 = f[0]
    V = np.arange(ER, -30.0, 0.01)
    n, m, h = steady(M, V)
    Iss = M.gNa * m**3 * h * (V - M.ENa) + M.gK * n**4 * (V - M.EK) + M.gL * (V - M.EL)
    def rh(gc):
        c = Iss + gc * (V - ER)
        dc = np.diff(c)
        k = np.argmax(dc < 0) if np.any(dc < 0) else None
        return (c[k], V[k]) if k else (np.nan, np.nan)
    r0, vk = rh(0.0)
    print(f"{key}: steady I-V knee at {vk:.2f} mV, steady rheobase {r0:.3f} uA/cm2 (firing onset on grid {I[np.argmax(f0>0)]})")
    # spike shape for the LIF from rest
    a = np.array([3.0 * d["Irh"] + 0.0])
    o = simulate_hh(M, lambda t, r: a, 300.0, dt=0.005, shape=a.shape, record=1)
    Vt = np.array([r[1][0] for r in o["rec"]]); tt = np.array([r[0] for r in o["rec"]])
    late = tt > 150
    trough = Vt[late].min()
    above = Vt[late] > -20; width = above.mean() * (tt[late][-1] - tt[late][0]) / max(1, np.sum(np.diff(above.astype(int)) == 1))
    print(f"   trough {trough:.2f} mV, width at -20 mV per spike {width:.2f} ms")
    for j in range(1, len(K)):
        gc = K[j] * M.gL; truth = f[j]
        rj, _ = rh(gc)
        p_iv = np.interp(I - (rj - r0), I, f0, left=0.0, right=np.nan) if not np.isnan(rj) else np.full_like(I, np.nan)
        p_lif = lif_rate(M.C, g0, ER, vk if not np.isnan(vk) else d["theta"], trough, width, I, gc=gc, Ec=ER)
        p_lif0 = lif_rate(M.C, g0, ER, vk if not np.isnan(vk) else d["theta"], trough, width, I)
        def rms(p):
            ok = ~np.isnan(p) & ((p > 0) | (truth > 0))
            return np.sqrt(np.mean((p[ok] - truth[ok]) ** 2)) if ok.any() else np.nan
        print(f"   shunt {K[j]} gL: I-V shift {rj - r0:.3f} -> rms {rms(p_iv):.2f} Hz; LIF from rest rms {rms(p_lif):.2f} Hz "
              f"(its own unshunted curve vs f0: {np.sqrt(np.mean((p_lif0 - f0)**2)):.2f} Hz)")
