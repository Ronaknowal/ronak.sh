"""P1f: the three sweeps that matter, at seg = 4 (p1e showed seg = 1 reads
about 7 % high), plus the sodium charge a spike costs per millimetre.
"""
import sys
import time as _time

import numpy as np

sys.path.insert(0, "glia")
sys.stdout.reconfigure(encoding="utf-8")
import p1d_myelin as M                                     # noqa: E402

_T0 = _time.process_time()
TARGET = 6.0 * 14.5
SEG = 4


def cpu():
    return _time.process_time() - _T0


def v(d, g, L, tau, **kw):
    kw.setdefault("seg", SEG)
    return M.velocity(d, g, L, tau, **kw)[0]


lo, hi = 1e-7, 40e-6
for _ in range(12):
    mid = np.sqrt(lo * hi)
    x = v(10.0e-6, 0.69, 1150e-6, mid)
    if not np.isfinite(x) or x > TARGET:
        lo = mid
    else:
        hi = mid
TAU = np.sqrt(lo * hi)
print(f"P1f, seg = {SEG}. fitted TAU_M = {TAU*1e6:.3f} us -> "
      f"v = {v(10e-6,0.69,1150e-6,TAU):.2f} m/s (target {TARGET:.0f})")
print(f"[cpu {cpu():.1f} s]\n")

print("A. internode length, inner diameter 10 um, g = 0.69")
print("   L/um   L/d_in    v (m/s)   nodes/mm   nodal Na charge per mm per")
print("                                          spike (pC/mm)")
d = 10e-6
for L in [50, 150, 400, 800, 1150, 1600, 2500, 4000, 6000, 9000, 14000]:
    x = v(d, 0.69, L * 1e-6, TAU)
    nodes_mm = 1e-3 / (L * 1e-6)
    # charge to swing one node's membrane by E_NA: C_node * E_NA
    q_node = M.C_AX * np.pi * d * M.NODE_LEN * M.E_NA
    print(f"  {L:6d} {L/10:7.1f} {x:10.2f} {nodes_mm:10.2f} "
          f"{q_node*nodes_mm*1e12:14.3f}")
print(f"[cpu {cpu():.1f} s]\n")

print("C. inner diameter, internode = 100 x inner diameter, g = 0.69")
print("   d_in/um  D_out/um     v (m/s)   6 D (m/s)  model/6D   "
      "unmyel. 0.984 sqrt(D)")
for d_um in [0.5, 1, 2, 5, 10, 20]:
    dd = d_um * 1e-6
    x = v(dd, 0.69, 100 * dd, TAU)
    D = d_um / 0.69
    print(f"  {d_um:8.1f} {D:9.2f} {x:11.2f} {6*D:11.2f} {x/(6*D):9.2f} "
          f"{0.9839*np.sqrt(D):17.2f}")
print(f"[cpu {cpu():.1f} s]\n")

print("D. g-ratio at fixed OUTER diameter 14.5 um, internode = 100 x inner")
print("     g   d_in/um   L/um  lamellae    v (m/s)   v / v(g=0.77)")
rows = []
for g in [0.30, 0.45, 0.50, 0.55, 0.60, 0.65, 0.69, 0.73, 0.77, 0.82, 0.88, 0.94]:
    dd = 14.5e-6 * g
    nl = max(1.0, (14.5e-6 - dd) / 2.0 / M.WRAP)
    rows.append((g, dd, nl, v(dd, g, 100 * dd, TAU)))
ref = [r[3] for r in rows if abs(r[0] - 0.77) < 1e-9][0]
for g, dd, nl, x in rows:
    print(f"  {g:5.2f} {dd*1e6:8.2f} {100*dd*1e6:6.0f} {nl:8.0f} {x:10.2f} "
          f"{x/ref:14.3f}")
print(f"\n[cpu {cpu():.1f} s]  TAU_M = {TAU*1e6:.3f} us")
