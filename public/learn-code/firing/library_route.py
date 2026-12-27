"""The squid set's spike from rest again with SciPy's solve_ivp (adaptive steps, error control),
against the fixed-step exponential Euler of hhlib.py: peak, time of peak and sodium charge."""
import json

import numpy as np
from scipy.integrate import solve_ivp

from hhlib import Squid, rest, steady

M = Squid(6.3)
v0 = rest(M)
d = json.load(open("demos.json"))["squid"]
amp = d["pulse_used"]                         # the same 0.5 ms pulse, starting at 1 ms


def rhs(t, y):
    V, m, h, n, _ = y
    an, bn, am, bm, ah, bh = M.rates(np.array(V))
    I = amp if 1.0 <= t < 1.5 else 0.0
    ina = M.gNa * m**3 * h * (V - M.ENa)
    ik = M.gK * n**4 * (V - M.EK)
    dV = (-ina - ik - M.gL * (V - M.EL) + I) / M.C
    return [dV, am * (1 - m) - bm * m, ah * (1 - h) - bh * h, an * (1 - n) - bn * n,
            -min(ina, 0.0)]                   # the last entry integrates the inward sodium charge


n0, m0, h0 = steady(M, v0)
y0 = [v0, float(m0), float(h0), float(n0), 0.0]
# integrate in three pieces so the solver sees the pulse edges exactly
t_all, V_all = [], []
calls = 0
for a, b in ((0.0, 1.0), (1.0, 1.5), (1.5, 30.0)):
    sol = solve_ivp(rhs, (a, b), y0, method="LSODA", rtol=1e-8, atol=1e-10, max_step=0.05, dense_output=False)
    calls += sol.nfev
    t_all.append(sol.t); V_all.append(sol.y[0]); y0 = sol.y[:, -1]
t = np.concatenate(t_all); V = np.concatenate(V_all)
q = y0[4]
k = int(np.argmax(V))
print(f"solve_ivp (LSODA): peak {V[k]:.2f} mV at {t[k]:.2f} ms, sodium in {q:.1f} nC/cm2, {calls} calls of the right-hand side")
print(f"hhlib, exponential Euler 0.002 ms: peak {d['peak']:.2f} mV at {d['t_peak']:.2f} ms, sodium in {d['Q_Na']:.1f} nC/cm2")
