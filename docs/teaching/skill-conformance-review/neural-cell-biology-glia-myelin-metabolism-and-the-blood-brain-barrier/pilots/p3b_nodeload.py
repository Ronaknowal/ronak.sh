"""P3b: does the best spacing sit where the node's capacitance equals the
internode's?  Prediction written before the run:  L* = C_node / c,
with c the internode's capacitance per metre.  Test: load the node with
k times its bare capacitance (k = 1, 4, 8) and see whether the best spacing
moves in proportion.  For each k the one free number (node time) is refitted
to the same published speed, 87 m/s at 1150 um, as before.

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
TARGET = 6.0 * 14.5
_build = M.build
K = [1.0]


def build_loaded(d_in, g_ratio, L_int, n_int, seg):
    caps, gleak, g_ax, nodes, n_lam, c_int, r_int = _build(
        d_in, g_ratio, L_int, n_int, seg)
    caps = caps.copy()
    caps[nodes] *= K[0]
    return caps, gleak, g_ax, nodes, n_lam, c_int, r_int


M.build = build_loaded


def v(d, g, L, tau):
    return M.velocity(d, g, L, tau, seg=SEG)[0]


def fit():
    lo, hi = 1e-8, 40e-6
    x_hi = v(10e-6, 0.69, 1150e-6, lo)
    if not np.isfinite(x_hi) or x_hi < TARGET:
        return None, x_hi
    for _ in range(12):
        mid = np.sqrt(lo * hi)
        x = v(10.0e-6, 0.69, 1150e-6, mid)
        if not np.isfinite(x) or x > TARGET:
            lo = mid
        else:
            hi = mid
    return np.sqrt(lo * hi), None


LS = [100, 150, 250, 400, 600, 800, 1150, 1600, 2300, 3200, 4500]
d = 10e-6
c_len = None
for k in [1.0, 4.0, 8.0]:
    K[0] = k
    tau, top = fit()
    caps, gleak, g_ax, nodes, n_lam, c_int, r_int = build_loaded(d, 0.69, 1150e-6, 12, SEG)
    c_len = c_int * np.pi * d
    C_node = caps[nodes[0]]
    print(f"node load x{k:.0f}: C_node = {C_node*1e12:.3f} pF, "
          f"predicted best spacing C_node/c = {C_node/c_len*1e6:.0f} um")
    if tau is None:
        print(f"   cannot reach {TARGET:.0f} m/s at any node time "
              f"(fastest {top:.2f} m/s); sweep run at the fastest node, 0.01 us")
        tau = 1e-8
    else:
        print(f"   refitted node time {tau*1e6:.3f} us")
    vs = np.array([v(d, 0.69, L * 1e-6, tau) for L in LS])
    i = int(np.nanargmax(vs))
    ok = np.isfinite(vs)
    within = [LS[j] for j in range(len(LS)) if ok[j] and vs[j] >= 0.9 * np.nanmax(vs)]
    print("     L/um : " + " ".join(f"{L:7d}" for L in LS))
    print("     v    : " + " ".join(f"{x:7.2f}" for x in vs))
    print(f"   simulated best spacing {LS[i]} um ({vs[i]:.2f} m/s); within 10 % "
          f"of best from {min(within)} to {max(within)} um")
    vm = np.array([v(2.6e-6, 0.62, L * 1e-6, tau) for L in [200, 329, 479, 700, 1000]])
    print("   mouse-sized (d_in 2.6 um, g 0.62), L = 200 329 479 700 1000 um: "
          + " ".join(f"{x:6.2f}" for x in vm)
          + f" ; v(329)/v(479) = {vm[1]/vm[2]:.3f}")
    print(f"   [cpu {_time.process_time()-T0:.1f} s]\n")
