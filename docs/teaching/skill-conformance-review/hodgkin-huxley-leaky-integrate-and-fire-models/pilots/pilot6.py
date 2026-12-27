"""Pilot 6: rescore pilot 3 with one rule for every arm (rms in Hz over currents where truth or
prediction fires; a prediction outside f0's grid is dropped), add the I-V rule, and test whether the
fitted LIF's own shunted curve is a shift or a division of its unshunted curve."""
import json
import numpy as np
from hhlib import Squid, WangBuzsaki, steady


def rms(p, truth):
    ok = ~np.isnan(p) & ((p > 0) | (truth > 0))
    return float(np.sqrt(np.mean((p[ok] - truth[ok]) ** 2)))


def families(f0, truth, I):
    F0 = lambda x: np.interp(x, I, f0, left=0.0, right=np.nan)
    sub = min((rms(F0(I - s), truth), s) for s in np.linspace(0, I.max(), 1201))
    din = min((rms(F0(I / a), truth), a) for a in np.linspace(1, 4, 601))
    dout = min((rms(f0 / d, truth), d) for d in np.linspace(1, 4, 601))
    return sub, din, dout


for key, M in (("S", Squid(6.3)), ("W", WangBuzsaki())):
    for noisy in (0, 1):
        d = json.load(open(f"pilot3_{key}_n{noisy}.json"))
        I = np.array(d["I"]); f = np.array(d["f"]); K = np.array(d["K"]); ER = d["rest"]; g0 = d["g0"]
        f0, v0 = f[0], np.array(d["vbar"])[0]
        F0 = lambda x: np.interp(x, I, f0, left=0.0, right=np.nan)
        Vg = np.arange(ER, -30.0, 0.01); n, m, h = steady(M, Vg)
        Iss = M.gNa * m**3 * h * (Vg - M.ENa) + M.gK * n**4 * (Vg - M.EK) + M.gL * (Vg - M.EL)
        def rh(gc):
            c = Iss + gc * (Vg - ER); dc = np.diff(c)
            return c[np.argmax(dc < 0)] if np.any(dc < 0) else np.nan
        flif = np.array(d["flif"])
        print(f"{M.name}, noise {'2 mV' if noisy else 'none'}")
        for j in range(1, len(K)):
            gc = K[j] * M.gL; truth = f[j]
            sub, din, dout = families(f0, truth, I)
            shift_iv = rh(gc) - rh(0.0)
            rules = {
                "ignore": f0,
                "divide current": F0(I * g0 / (g0 + gc)),
                "divide rate": f0 * g0 / (g0 + gc),
                "subtract at mark": F0(I - gc * (d["theta"] - ER)),
                "subtract at mean V": F0(I - gc * (v0 - ER)),
                "I-V rule": F0(I - shift_iv) if not np.isnan(shift_iv) else np.full_like(I, np.nan),
                "LIF fitted": flif[j],
            }
            lsub, ldin, ldout = families(flif[0], flif[j], I)
            print(f"  shunt {K[j]} gL  shape: subtract {sub[0]:.2f} (s {sub[1]:.3f}), divide current {din[0]:.2f}, divide rate {dout[0]:.2f}"
                  f" | LIF's own: subtract {lsub[0]:.2f}, divide current {ldin[0]:.2f}, divide rate {ldout[0]:.2f}")
            print("     rules: " + ", ".join(f"{k} {rms(v, truth):.2f}" for k, v in rules.items())
                  + (f"  (I-V shift {shift_iv:.3f})" if not np.isnan(shift_iv) else "  (no knee)"))
