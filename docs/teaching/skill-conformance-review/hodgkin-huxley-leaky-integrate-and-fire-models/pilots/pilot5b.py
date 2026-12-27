"""Pilot 5b: LIF with its leak fixed (slope at rest, or the leak g_L) and threshold/reset/dead time fitted to f0; then the shunt added."""
import json
import numpy as np
from scipy.optimize import least_squares
from hhlib import lif_rate
for key in ("S", "W"):
    d = json.load(open(f"pilot3_{key}_n0.json"))
    I = np.array(d["I"]); f = np.array(d["f"]); K = np.array(d["K"]); ER = d["rest"]; g0 = d["g0"]
    gL = 0.3 if key == "S" else 0.1
    for name, g in (("free", None), ("slope g0", g0), ("leak gL", gL)):
        best = None
        for th0 in (1., 3., 6., 12., 20.):
            for tr0 in (0.5, 2., 6.):
                for vr0 in (-2., -10., -25.):
                    if g is None:
                        fun = lambda p: lif_rate(1, p[0], ER, p[1], p[2], p[3], I) - f[0]
                        x0 = [g0, ER + th0, ER + vr0, tr0]; lb = [0.005, ER + .2, ER - 60, .05]; ub = [10, ER + 40, ER, 30]
                    else:
                        fun = lambda p: lif_rate(1, g, ER, p[0], p[1], p[2], I) - f[0]
                        x0 = [ER + th0, ER + vr0, tr0]; lb = [ER + .2, ER - 60, .05]; ub = [ER + 40, ER, 30]
                    try: r = least_squares(fun, x0=x0, bounds=(lb, ub))
                    except ValueError: continue
                    if best is None or r.cost < best.cost: best = r
        p = best.x if g is None else np.r_[g, best.x]
        out = []
        for j in range(1, 4):
            pr = lif_rate(1, p[0], ER, p[1], p[2], p[3], I, gc=K[j] * gL, Ec=ER); tr = f[j]
            ok = (pr > 0) | (tr > 0)
            out.append(np.sqrt(np.mean((pr[ok] - tr[ok]) ** 2)))
        fit = np.sqrt(np.mean((lif_rate(1, *p[:1], ER, *p[1:], I) - f[0]) ** 2))
        print(f"{key} LIF {name}: g {p[0]:.3f} th {p[1]:.2f} vr {p[2]:.2f} tref {p[3]:.2f}; fit rms {fit:.2f}; shunt rms {[round(x,2) for x in out]}")
