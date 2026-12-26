"""P3c: node length as the load.  A node k times longer has k times the
capacitance AND k times the sodium conductance (same membrane, more of it).

Prediction written before the run: the best spacing sits near
L* = C_node / c  (node capacitance over internode capacitance per metre),
so it should move out in proportion to node length: 244, 976, 1953 um for
1, 4, 8 um nodes at inner diameter 10 um, g = 0.69.

p3b (node capacitance alone, refit per load) is recorded as a failed pilot:
its refit drove the node time below the integration step and returned nan.
Here the node time stays at the value fitted once for the 1 um node.

Design evidence only.
"""
import sys
import time as _time

import numpy as np

sys.path.insert(0, sys.argv[1] if len(sys.argv) > 1 else ".")
sys.stdout.reconfigure(encoding="utf-8")
import chain as M                                          # noqa: E402

T0 = _time.process_time()
SEG = 4
TAU = 2.125e-6      # fitted in p3 for the 1 um node (87 m/s at 1150 um)
LS = [100, 150, 250, 400, 600, 800, 1150, 1600, 2300, 3200, 4500, 6400]
MOUSE = [200, 329, 479, 700, 1000, 1500]


def v(d, g, L):
    return M.velocity(d, g, L, TAU, seg=SEG)[0]


for k in [1.0, 2.0, 4.0, 8.0]:
    M.NODE_LEN = k * 1e-6
    d = 10e-6
    caps, gleak, g_ax, nodes, n_lam, c_int, r_int = M.build(d, 0.69, 1150e-6, 12, SEG)
    c_len = c_int * np.pi * d
    C_node = caps[nodes[0]]
    vs = np.array([v(d, 0.69, L * 1e-6) for L in LS])
    ok = np.isfinite(vs)
    i = int(np.nanargmax(vs))
    within = [LS[j] for j in range(len(LS)) if ok[j] and vs[j] >= 0.9 * np.nanmax(vs)]
    print(f"node length {k:.0f} um: C_node = {C_node*1e12:.3f} pF, "
          f"predicted best spacing C_node/c = {C_node/c_len*1e6:.0f} um")
    print("     L/um : " + " ".join(f"{L:7d}" for L in LS))
    print("     v    : " + " ".join(f"{x:7.2f}" for x in vs))
    print(f"   simulated best spacing {LS[i]} um ({vs[i]:.2f} m/s); within 10 % "
          f"of best from {min(within)} to {max(within)} um "
          f"({max(within)/min(within):.1f}-fold)")
    dm = 2.6e-6
    capm, _, _, nm, _, cim, _ = M.build(dm, 0.62, 329e-6, 12, SEG)
    vm = np.array([v(dm, 0.62, L * 1e-6) for L in MOUSE])
    print(f"   mouse-sized (d_in 2.6 um, g 0.62; C_node/c = "
          f"{capm[nm[0]]/(cim*np.pi*dm)*1e6:.0f} um)")
    print("     L/um : " + " ".join(f"{L:7d}" for L in MOUSE))
    print("     v    : " + " ".join(f"{x:7.2f}" for x in vm)
          + f"   v(329)/v(479) = {vm[1]/vm[2]:.3f}")
    print(f"   [cpu {_time.process_time()-T0:.1f} s]\n")
