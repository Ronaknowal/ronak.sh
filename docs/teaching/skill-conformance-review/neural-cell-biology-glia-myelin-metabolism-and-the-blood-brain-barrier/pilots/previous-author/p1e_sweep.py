"""P1e: the sweeps, with the stimulus fixed (node 0 held at E_Na for 0.1 ms).

One free parameter, the nodal activation time TAU_M, is fitted to ONE published
velocity: 6 x 14.5 = 87 m/s for a 14.5 um outer-diameter fibre with a 1150 um
internode (Hursh 1939, via Scurfield & Latimer 2018). Everything else is a
prediction of the model.
"""
import sys
import time as _time

import numpy as np

sys.path.insert(0, "glia")
sys.stdout.reconfigure(encoding="utf-8")
import p1d_myelin as M                                     # noqa: E402

TARGET = 6.0 * 14.5


_T0 = _time.process_time()


def cpu():
    return _time.process_time() - _T0


def v(d, g, L, tau, **kw):
    out = M.velocity(d, g, L, tau, **kw)
    return out[0]


print("P1e saltatory conduction, pilot (design evidence, no number goes on a page)")
lo, hi = 1e-6, 40e-6
for _ in range(11):
    mid = np.sqrt(lo * hi)
    x = v(10.0e-6, 0.69, 1150e-6, mid)
    if not np.isfinite(x) or x > TARGET:
        lo = mid
    else:
        hi = mid
TAU = np.sqrt(lo * hi)
print(f"fitted TAU_M = {TAU*1e6:.2f} us  -> v = {v(10e-6,0.69,1150e-6,TAU):.2f} m/s"
      f"  (target {TARGET:.0f} m/s)")
print(f"[cpu so far {cpu():.1f} s]\n")

print("A. internode length, inner diameter 10 um, g = 0.69 (outer 14.5 um)")
print("   L/um   L/d_in    v (m/s)")
for L in [50, 150, 400, 800, 1150, 1600, 2500, 4000, 6000, 9000, 14000]:
    print(f"  {L:6d} {L/10:7.1f} {v(10e-6, 0.69, L*1e-6, TAU):10.2f}")
print(f"[cpu {cpu():.1f} s]\n")

print("B. internode length, inner diameter 1 um, g = 0.69 (outer 1.45 um)")
print("   L/um   L/d_in    v (m/s)")
for L in [10, 30, 70, 120, 200, 350, 600, 1000, 1600]:
    print(f"  {L:6d} {L/1:7.1f} {v(1e-6, 0.69, L*1e-6, TAU):10.2f}")
print(f"[cpu {cpu():.1f} s]\n")

print("C. inner diameter, internode = 100 x inner diameter, g = 0.69")
print("   d_in/um  D_out/um   L/um     v (m/s)   6 D (m/s)   model/6D")
for d_um in [0.5, 1, 2, 5, 10, 20]:
    d = d_um * 1e-6
    x = v(d, 0.69, 100 * d, TAU)
    D = d_um / 0.69
    print(f"  {d_um:8.1f} {D:9.2f} {100*d_um:6.0f} {x:11.2f} {6*D:11.2f} "
          f"{x/(6*D):10.2f}")
print(f"[cpu {cpu():.1f} s]\n")

print("D. g-ratio at fixed OUTER diameter 14.5 um, internode = 100 x inner")
print("     g   d_in/um   L/um  lamellae    v (m/s)")
for g in [0.30, 0.45, 0.55, 0.60, 0.65, 0.69, 0.73, 0.77, 0.82, 0.88, 0.94]:
    d = 14.5e-6 * g
    nl = max(1.0, (14.5e-6 - d) / 2.0 / M.WRAP)
    print(f"  {g:5.2f} {d*1e6:8.2f} {100*d*1e6:6.0f} {nl:8.0f} "
          f"{v(d, g, 100*d, TAU):10.2f}")
print(f"[cpu {cpu():.1f} s]\n")

print("E. g-ratio at fixed OUTER diameter 14.5 um, internode FIXED at 1150 um")
print("     g   d_in/um  lamellae    v (m/s)")
for g in [0.30, 0.45, 0.55, 0.60, 0.65, 0.69, 0.73, 0.77, 0.82, 0.88, 0.94]:
    d = 14.5e-6 * g
    nl = max(1.0, (14.5e-6 - d) / 2.0 / M.WRAP)
    print(f"  {g:5.2f} {d*1e6:8.2f} {nl:8.0f} {v(d, g, 1150e-6, TAU):10.2f}")
print(f"[cpu {cpu():.1f} s]\n")

print("F. convergence in the number of internode compartments, L = 1150 um")
print("   seg    v (m/s)")
for seg in [1, 2, 4, 8]:
    print(f"  {seg:4d} {v(10e-6, 0.69, 1150e-6, TAU, seg=seg):10.3f}")
print("\nG. convergence in the step size, L = 1150 um, seg = 1")
print("   safety    v (m/s)")
for s in [0.4, 0.2, 0.1, 0.05]:
    print(f"  {s:6.2f} {v(10e-6, 0.69, 1150e-6, TAU, safety=s):10.3f}")
print(f"\nTAU_M = {TAU*1e6:.3f} us ; total cpu {cpu():.1f} s")
