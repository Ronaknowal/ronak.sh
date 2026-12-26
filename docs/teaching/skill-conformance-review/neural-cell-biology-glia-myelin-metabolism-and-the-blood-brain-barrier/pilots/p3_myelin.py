"""P3: the chain of nodes, read as arithmetic.

Reuses chain.py (the previous author's p1d_myelin.py, unchanged) at seg = 4.
Design evidence only: no number here goes on a page.

Asks four things:
  S  at fixed proportions (internode = 100 x inner diameter, g = 0.69), is the
     time per internode the same at every size?
  L  at one diameter, how does speed change with spacing alone, and does
     delay(L) = t_n + a L + b L^2 describe it?
  N  if the node is made slower (activation time x4, x16), where does the
     best spacing go?  Closed form says: out by sqrt(4) = 2 and sqrt(16) = 4.
  M  mouse-sized fibre (inner 2.6 um, g = 0.62): 329 um against 479 um.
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


def cpu():
    return _time.process_time() - T0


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
print(f"fitted node time TAU = {TAU*1e6:.3f} us -> "
      f"{v(10e-6, 0.69, 1150e-6, TAU):.2f} m/s (target {TARGET:.0f})")
print(f"[cpu {cpu():.1f} s]\n")

print("S. same proportions, different sizes (L = 100 d_in, g = 0.69)")
print("   d_in/um  D_out/um   L/um   v (m/s)  time per internode (us)")
ts = []
for d_um in [0.5, 1, 2, 5, 10, 20]:
    d = d_um * 1e-6
    x = v(d, 0.69, 100 * d, TAU)
    t = 100 * d / x
    ts.append(t)
    print(f"  {d_um:7.1f} {d_um/0.69:9.2f} {100*d_um:6.0f} {x:9.2f} {t*1e6:12.2f}")
ts = np.array(ts)
print(f"   time per internode: min {ts.min()*1e6:.2f}, max {ts.max()*1e6:.2f} us,"
      f" spread {100*(ts.max()/ts.min()-1):.1f} %")
print(f"[cpu {cpu():.1f} s]\n")

LS = [100, 150, 250, 400, 600, 800, 1150, 1600, 2500, 4000, 6000]


def sweep(d, g, tau, Ls):
    out = []
    for L in Ls:
        out.append(v(d, g, L * 1e-6, tau))
    return np.array(out)


print("L and N. spacing alone, d_in = 10 um, g = 0.69, three node times")
res = {}
for mult in [1, 4, 16]:
    vs = sweep(10e-6, 0.69, TAU * mult, LS)
    res[mult] = vs
    ok = np.isfinite(vs)
    Lm = np.array(LS, float)[ok] * 1e-6
    delay = Lm / vs[ok]
    A = np.vstack([np.ones_like(Lm), Lm, Lm ** 2]).T
    coef, *_ = np.linalg.lstsq(A, delay, rcond=None)
    fit = A @ coef
    err = np.max(np.abs(fit / delay - 1))
    t_n, a, b = coef
    Lstar = np.sqrt(t_n / b) if (t_n > 0 and b > 0) else np.nan
    vmax_cf = 1.0 / (a + 2 * np.sqrt(t_n * b)) if np.isfinite(Lstar) else np.nan
    i = int(np.nanargmax(vs))
    within = [LS[k] for k in range(len(LS)) if ok[k] and vs[k] >= 0.9 * np.nanmax(vs)]
    print(f"  node time x{mult:<2d} ({TAU*mult*1e6:.2f} us)")
    print("     L/um : " + " ".join(f"{L:7d}" for L in LS))
    print("     v    : " + " ".join(f"{x:7.2f}" for x in vs))
    print(f"     simulated best spacing {LS[i]} um at {vs[i]:.2f} m/s; "
          f"within 10 % of best from {min(within)} to {max(within)} um "
          f"(a {max(within)/min(within):.1f}-fold range)")
    print(f"     closed form delay = t_n + a L + b L^2: t_n = {t_n*1e6:.2f} us, "
          f"a = {a*1e3:.3f} us/mm... (a*1mm = {a*1e-3*1e6:.2f} us), "
          f"b*(1mm)^2 = {b*1e-6*1e6:.2f} us; worst misfit {100*err:.1f} %")
    print(f"     closed-form best spacing sqrt(t_n/b) = {Lstar*1e6:.0f} um, "
          f"closed-form top speed {vmax_cf:.2f} m/s")
print(f"[cpu {cpu():.1f} s]\n")

# what the passive numbers alone say b should be
d = 10e-6
caps, gleak, g_ax, nodes, n_lam, c_int, r_int = M.build(d, 0.69, 1150e-6, 12, SEG)
r_a = M.RHO / (np.pi * d ** 2 / 4.0)          # ohm per m
c_len = c_int * np.pi * d                     # F per m
C_node = M.C_AX * np.pi * d * M.NODE_LEN      # F
print(f"passive numbers at d_in = 10 um: r_a = {r_a:.3e} ohm/m, "
      f"c = {c_len:.3e} F/m, node capacitance {C_node:.3e} F")
print(f"   r_a c (1 mm)^2 = {r_a*c_len*1e-6*1e6:.2f} us ; "
      f"r_a C_node (1 mm) = {r_a*C_node*1e-3*1e6:.3f} us")
print()

print("M. mouse-sized fibre, d_in = 2.6 um, g = 0.62")
print("   node time     L/um:   200     329     479     700    1000    1500")
for mult in [1, 4, 16]:
    vs = sweep(2.6e-6, 0.62, TAU * mult, [200, 329, 479, 700, 1000, 1500])
    print(f"   x{mult:<2d}               " + " ".join(f"{x:7.2f}" for x in vs)
          + f"    v(329)/v(479) = {vs[1]/vs[2]:.3f}")
print(f"\n[total cpu {cpu():.1f} s]")
