"""P1b: saltatory conduction, with a node that takes time to fire.

P1 failed for two reasons, both recorded in research.md:
  * an instantaneous nodal conductance made every node cross threshold within
    a few steps, because one internode is only about 0.15 length constants
    long, so the spike reaches the next node almost undiminished;
  * fine internode compartments made explicit Euler unstable.
Here the node has an activating sodium conductance with a fixed activation
time constant TAU_M and an inactivating gate, the internode is lumped into
`seg` compartments, and the step is chosen from the stability limit.

One free parameter, TAU_M, is fitted to ONE published velocity (see --fit).
Everything else is predicted.
"""
import sys
import numpy as np

sys.stdout.reconfigure(encoding="utf-8")

RHO = 0.70            # ohm m
R_AX = 4.7e4 * 1e-4   # ohm m^2
C_AX = 1e-2           # F/m^2
R_MY_L = 800e-4       # ohm m^2 per lamella
C_MY_L = 0.6e-2       # F/m^2 per lamella
WRAP = 15.4e-9        # m per lamella
R_NODE = 50e-4        # ohm m^2
E_NA = 0.115          # V above rest
G_NA = 1e4            # S/m^2 peak nodal sodium conductance
NODE_LEN = 1.0e-6     # m
V_HALF, K_M = 0.030, 0.006     # V, V
V_HH, K_H = 0.025, 0.007       # V, V
TAU_H = 0.5e-3        # s
V_MEAS = 0.020        # V, the level whose crossing times define the velocity


def build(d_in, g_ratio, L_int, n_int, seg):
    d_out = d_in / g_ratio
    n_lam = max(1.0, (d_out - d_in) / 2.0 / WRAP)
    c_my = C_MY_L / n_lam
    r_my = R_MY_L * n_lam
    c_int = 1.0 / (1.0 / C_AX + 1.0 / c_my)
    r_int = R_AX + r_my
    seg_len = (L_int - NODE_LEN) / seg
    lens, caps, gleak, is_node = [], [], [], []
    for k in range(n_int + 1):
        a = np.pi * d_in * NODE_LEN
        lens.append(NODE_LEN); caps.append(C_AX * a); gleak.append(a / R_NODE)
        is_node.append(True)
        if k < n_int:
            a = np.pi * d_in * seg_len
            for _ in range(seg):
                lens.append(seg_len); caps.append(c_int * a)
                gleak.append(a / r_int); is_node.append(False)
    lens = np.array(lens); caps = np.array(caps)
    gleak = np.array(gleak); is_node = np.array(is_node)
    area_x = np.pi * d_in ** 2 / 4.0
    half = lens / 2.0
    g_ax = area_x / (RHO * (half[:-1] + half[1:]))
    return caps, gleak, g_ax, np.where(is_node)[0], n_lam, c_int, r_int


def run(d_in, g_ratio, L_int, tau_m, n_int=12, seg=1, t_max=None, safety=0.2):
    caps, gleak, g_ax, nodes, n_lam, c_int, r_int = build(
        d_in, g_ratio, L_int, n_int, seg)
    n = len(caps)
    gsum = gleak.copy()
    gsum[:-1] += g_ax
    gsum[1:] += g_ax
    gsum[nodes] += G_NA * np.pi * d_in * NODE_LEN
    dt = safety * float(np.min(caps / gsum))
    if t_max is None:
        t_max = 0.5e-3 + 2.0 * n_int * L_int / 8.0
    steps = int(t_max / dt)
    if steps > 4_000_000:
        return None, n_lam, dt, steps
    V = np.zeros(n)
    m = np.zeros(nodes.size)
    h = np.ones(nodes.size)
    g_na_max = G_NA * np.pi * d_in * NODE_LEN
    t_cross = np.full(nodes.size, np.nan)
    crossed = np.zeros(nodes.size, bool)
    stim_until = 0.10e-3   # node 0 is voltage-clamped to E_NA for this long
    t = 0.0
    for _ in range(steps):
        vn = V[nodes]
        I = -gleak * V
        ax = g_ax * (V[1:] - V[:-1])
        I[:-1] += ax
        I[1:] -= ax
        I[nodes] += g_na_max * (m ** 3) * h * (E_NA - vn)
        V = V + dt * I / caps
        if t < stim_until:
            V[nodes[0]] = E_NA
        m_inf = 1.0 / (1.0 + np.exp(-(vn - V_HALF) / K_M))
        h_inf = 1.0 / (1.0 + np.exp((vn - V_HH) / K_H))
        m = m + dt * (m_inf - m) / tau_m
        h = h + dt * (h_inf - h) / TAU_H
        new = (~crossed) & (V[nodes] >= V_MEAS)
        if new.any():
            t_cross[new] = t
            crossed[new] = True
            if crossed[:10].all():
                break
        t += dt
    return t_cross, n_lam, dt, steps


def velocity(d_in, g_ratio, L_int, tau_m, a=4, b=9, **kw):
    out, n_lam, dt, steps = run(d_in, g_ratio, L_int, tau_m, **kw)
    if out is None:
        return np.nan, n_lam, dt, steps
    if np.isnan(out[a]) or np.isnan(out[b]) or out[b] <= out[a]:
        return np.nan, n_lam, dt, steps
    return (b - a) * L_int / (out[b] - out[a]), n_lam, dt, steps


if __name__ == "__main__":
    # ---- fit TAU_M so that a 14.5 um outer-diameter fibre with a 1150 um
    # ---- internode conducts at 6 * 14.5 = 87 m/s (Hursh 1939 via Scurfield 2018)
    target = 6.0 * 14.5
    print("P1b saltatory conduction, pilot (design evidence, not page numbers)")
    print(f"fit: one parameter TAU_M to one number, v = {target:.0f} m/s at")
    print("     outer diameter 14.5 um, g = 0.69, internode 1150 um\n")
    lo, hi = 5e-6, 300e-6
    for _ in range(12):
        mid = np.sqrt(lo * hi)
        v, _, _, _ = velocity(10.0e-6, 0.69, 1150e-6, mid)
        if not np.isfinite(v):
            hi = mid
        elif v > target:
            lo = mid
        else:
            hi = mid
    TAU_M = np.sqrt(lo * hi)
    v0, nl0, dt0, st0 = velocity(10.0e-6, 0.69, 1150e-6, TAU_M)
    print(f"TAU_M = {TAU_M*1e6:.2f} us  -> v = {v0:.2f} m/s "
          f"({nl0:.0f} lamellae, dt = {dt0*1e9:.2f} ns, {st0} steps)\n")

    print("A. velocity against internode length, inner diameter 10 um, g = 0.69")
    print("   L/um   L/d_in   v (m/s)   dt/ns")
    for L_um in [50, 100, 200, 400, 600, 800, 1150, 1600, 2300, 3200, 4500, 6400, 9000]:
        v, nl, dt, st = velocity(10e-6, 0.69, L_um * 1e-6, TAU_M)
        print(f"  {L_um:6.0f} {L_um/10:7.1f}  {v:9.2f}  {dt*1e9:7.2f}")

    print("\nB. velocity against internode length, inner diameter 1 um, g = 0.69")
    print("   L/um   L/d_in   v (m/s)   dt/ns")
    for L_um in [10, 20, 40, 80, 120, 170, 230, 320, 450, 640, 900]:
        v, nl, dt, st = velocity(1e-6, 0.69, L_um * 1e-6, TAU_M)
        print(f"  {L_um:6.0f} {L_um/1:7.1f}  {v:9.2f}  {dt*1e9:7.2f}")

    print("\nC. velocity against inner diameter, internode = 100 x inner diameter,")
    print("   g = 0.69; compare with 6 x outer diameter")
    print("   d_in/um  D_out/um  L/um    v (m/s)   6*D (m/s)  ratio")
    for d_um in [0.5, 1, 2, 5, 10, 15, 20]:
        d = d_um * 1e-6
        v, nl, dt, st = velocity(d, 0.69, 100 * d, TAU_M)
        D = d_um / 0.69
        print(f"  {d_um:7.1f} {D:9.2f} {100*d_um:6.0f} {v:9.2f} {6*D:10.2f} "
              f"{v/(6*D) if np.isfinite(v) else float('nan'):7.2f}")

    print("\nD. velocity against g-ratio, OUTER diameter fixed at 14.5 um,")
    print("   internode = 100 x inner diameter")
    print("     g    d_in/um  L/um   lamellae   v (m/s)")
    for g in [0.3, 0.4, 0.5, 0.6, 0.65, 0.69, 0.73, 0.77, 0.82, 0.88, 0.94]:
        d = 14.5e-6 * g
        v, nl, dt, st = velocity(d, g, 100 * d, TAU_M)
        print(f"  {g:5.2f} {d*1e6:8.2f} {100*d*1e6:6.0f} {nl:9.0f} {v:9.2f}")

    print("\nE. velocity against g-ratio, OUTER diameter fixed at 14.5 um,")
    print("   internode FIXED at 1150 um")
    print("     g    d_in/um  lamellae   v (m/s)")
    for g in [0.3, 0.4, 0.5, 0.6, 0.65, 0.69, 0.73, 0.77, 0.82, 0.88, 0.94]:
        d = 14.5e-6 * g
        v, nl, dt, st = velocity(d, g, 1150e-6, TAU_M)
        print(f"  {g:5.2f} {d*1e6:8.2f} {nl:9.0f} {v:9.2f}")

    print("\nF. convergence: internode split into seg compartments, L = 1150 um")
    print("   seg   dt/ns     v (m/s)")
    for seg in [1, 2, 3, 4, 6]:
        v, nl, dt, st = velocity(10e-6, 0.69, 1150e-6, TAU_M, seg=seg)
        print(f"  {seg:4d} {dt*1e9:8.2f} {v:11.3f}")

    print("\nG. convergence: step size at L = 1150 um, seg = 1")
    print("   safety   dt/ns     v (m/s)")
    for s in [0.4, 0.2, 0.1, 0.05]:
        v, nl, dt, st = velocity(10e-6, 0.69, 1150e-6, TAU_M, safety=s)
        print(f"  {s:6.2f} {dt*1e9:8.2f} {v:11.3f}")

    print(f"\nTAU_M used = {TAU_M*1e6:.3f} us")
