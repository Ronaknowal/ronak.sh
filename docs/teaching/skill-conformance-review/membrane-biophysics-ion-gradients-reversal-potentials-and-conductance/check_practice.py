"""Works every practice answer of the membrane lesson by program (printed in the solutions).
Run:  python check_practice.py   (needs public/learn-code/membrane/finals.py)"""
import os, sys
import numpy as np
sys.stdout.reconfigure(encoding='utf-8')
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'public', 'learn-code', 'membrane'))
import finals as F  # noqa: E402

kt = F.KT_E  # 37 C
# 1. potassium outside doubles
ek_old, ek_new = kt * np.log(5 / 140), kt * np.log(10 / 140)
ghk = lambda ko: kt * np.log((ko + 0.05 * 145) / (140 + 0.05 * 10))
print(f"1. E_K {ek_old:.1f} -> {ek_new:.1f} mV (moves {ek_new - ek_old:.1f}); GHK rest {ghk(5):.1f} -> {ghk(10):.1f} mV (moves {ghk(10) - ghk(5):.1f})")
# 2. calcium
print(f"2. E_Ca = {kt / 2 * np.log(2e-3 / 100e-9):.1f} mV; {kt / 2 * np.log(10):.2f} mV per factor of ten")
# 3. a cell of 200 MOhm and 20 ms; 2.5 nS opens at rest's reversal potential
C = 20e-3 / 200e6; gl = 1 / 200e6; gc = 2.5e-9
print(f"3. C = {C * 1e12:.0f} pF; R_in -> {1 / (gl + gc) / 1e6:.1f} MOhm; tau -> {C / (gl + gc) * 1e3:.2f} ms; steady effect divided by {(gl + gc) / gl:.2f}")
# 4. mark -45, rest -70, opening at -55 mV, 1.4 x g_L, tau_m 10 ms, onset -30 and 0 ms
F.EL, F.THETA = -70.0, -45.0
m = F.Membrane(10.0)
base = m.needed(0.0, F.EL, 0.0)[0]
for on in (-30.0, 0.0):
    eff = np.log(m.needed(1.4 * m.gL, -55.0, on)[0] / base)
    print(f"4. onset {on:+.0f} ms: natural-log effect {eff:+.3f}, factor {np.exp(eff):.3f} -> {'hinders' if eff > 0 else 'helps'}")
b = F.boundary(m, np.array([1.4, 1.4]), np.array([-30.0, 0.0]))
print(f"4. boundary in this cell: {b[0]:.2f} mV at -30 ms, {b[1]:.2f} mV at 0 ms")
