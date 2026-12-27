"""A tethered shank in a brain that moves sideways: exact slip, tip stiffness and buckling.

The brain moves by delta_b relative to the skull. The shank is clamped at the tether (x = 0) and
free at its tip (x = l_s). The tissue is the simplest bed that has a length scale: springs per
unit length k_w = c_w * Y_t between shank and brain (no shear between layers, not viscoelastic,
quasi-static; the quasi-static assumption is not tested here). The slip zeta(x) = brain position
minus shank position obeys

    Y J_s zeta'''' + k_w zeta = 0,  zeta(0) = delta_b, zeta'(0) = 0, zeta''(l_s) = zeta'''(l_s) = 0.

With l_bend = (4 Y J_s / k_w)^(1/4) and u = x / l_bend the equation is zeta'''' + 4 zeta = 0, so
zeta / delta_b depends on l_s / l_bend alone. Solved exactly from e^(+-u) cos u, e^(+-u) sin u and
checked against finite differences. Also the tip stiffness k_tip = 3 Y J_s / l_s^3 (the number
Stiller et al. 2018 use) and Euler's load P_cr = pi^2 Y J_s / (K_e l_s)^2.

    python bend.py          prints every mechanics table of the page; writes runs/bend.json
"""
import json
import sys
from pathlib import Path

import numpy as np
from scipy import stats

sys.stdout.reconfigure(encoding="utf-8")
HERE = Path(__file__).resolve().parent
GPa = 1e9


def basis(u):
    e, c, s, ei = np.exp(u), np.cos(u), np.sin(u), np.exp(-u)
    F = np.array([e * c, e * s, ei * c, ei * s])
    F1 = np.array([e * (c - s), e * (s + c), ei * (-c - s), ei * (-s + c)])
    F2 = np.array([-2 * e * s, 2 * e * c, 2 * ei * s, -2 * ei * c])
    F3 = np.array([-2 * e * (s + c), 2 * e * (c - s), 2 * ei * (c - s), 2 * ei * (s + c)])
    return F, F1, F2, F3


def slip(L, u):
    """zeta / delta_b at positions u = x / l_bend, for a shank of l_s / l_bend = L."""
    F0, F10, _, _ = basis(0.0)
    _, _, F2L, F3L = basis(L)
    coef = np.linalg.solve(np.array([F0, F10, F2L, F3L]), np.array([1.0, 0.0, 0.0, 0.0]))
    return coef @ basis(np.asarray(u, float))[0]


def mean_slip(L, m=2001):
    u = np.linspace(0, L, m)
    return float(np.trapezoid(slip(L, u), u) / L)


def fd_slip(L, n=400):
    """Finite differences with ghost nodes (n = 4000 is ill-conditioned: 1/h^4 against 4)."""
    h, N = L / n, n + 1
    M, rhs, o = np.zeros((N + 4, N + 4)), np.zeros(N + 4), 2
    for i in range(N):
        r = i + o
        M[r, r - 2:r + 3] += np.array([1, -4, 6, -4, 1]) / h**4
        M[r, r] += 4
    M[0, o] = 1; rhs[0] = 1
    M[1, o - 1], M[1, o + 1] = -1, 1
    e = N - 1 + o
    M[N + 2, e - 1:e + 2] = [1, -2, 1]
    M[N + 3, e - 2:e + 3] = [-1, 2, 0, -2, 1]
    return np.linspace(0, L, N), np.linalg.solve(M, rhs)[o:o + N]


# Designs: materials named by the sources, shapes chosen for the page (each a [choice]).
DESIGNS = [
    ("silicon shank 15 × 100 µm", 179 * GPa, "rect", 100e-6, 15e-6),
    ("polyimide shank 15 × 100 µm", 2.5 * GPa, "rect", 100e-6, 15e-6),
    ("polyimide shank 5 × 100 µm", 2.5 * GPa, "rect", 100e-6, 5e-6),
    ("carbon fibre 7 µm", 234 * GPa, "circ", 7e-6, None),
    ("tungsten wire 50 µm", 411 * GPa, "circ", 50e-6, None),
    ("parylene C shank 20 × 35 µm", 2.8 * GPa, "rect", 35e-6, 20e-6),
    ("soft polymer (6 MPa) 20 × 280 µm", 6e6, "rect", 280e-6, 20e-6),
]
BRAIN = [("about 1 kPa", 1e3), ("0.1 MPa", 1e5)]   # the two figures of Weltman et al. 2016
DELTA_B = 10e-6                                     # [choice], inside the 2-25 µm reported


def J_of(shape, a, b):
    return a * b**3 / 12 if shape == "rect" else np.pi * a**4 / 64


def area_of(shape, a, b):
    return a * b if shape == "rect" else np.pi * a**2 / 4


def spearman(x, y):
    """Spearman's rank correlation with tied values given their average rank."""
    return float(stats.spearmanr(x, y).statistic)


def main():
    out = {}
    # 1. exact against finite differences
    checks = []
    for L in (0.5, 1.0, 2.0, 5.0):
        x, s = fd_slip(L)
        gap = float(np.abs(slip(L, x) - s).max())
        checks.append({"L": L, "max_gap": gap})
        print(f"check l_s/l_bend = {L}: exact against finite differences, largest gap {gap:.1e}")
    out["fd_checks"] = checks

    # 2. the slip table and the monotonicity of the whole-shank mean
    print("\nl_s/l_bend | slip at the tip / delta_b | mean slip over the shank / delta_b")
    rows = []
    for L in (0.5, 1, 2, 4, 6):
        u = np.linspace(0, L, 2001)
        rows.append({"L": L, "tip": float(slip(L, [L])[0]), "mean": mean_slip(L)})
        print(f"{L:4} | {rows[-1]['tip']:+.3f} | {rows[-1]['mean']:+.3f}")
    out["slip_table"] = rows
    grid = np.linspace(0.25, 8, 200)
    means = np.array([mean_slip(L) for L in grid])
    mono = bool(np.all(np.diff(means) < 0))
    print(f"mean slip falls at every one of {len(grid) - 1} steps from 0.25 to 8: {mono} "
          f"({means[0]:.3f} to {means[-1]:.3f})")
    out["monotone"] = {"grid_from": 0.25, "grid_to": 8, "steps": len(grid) - 1, "falls_every_step": mono,
                       "first": float(means[0]), "last": float(means[-1])}
    out["profiles"] = {str(L): slip(L, np.linspace(0, L, 81)).tolist() for L in (0.5, 1, 2, 4)}

    # 3. designs at both brain moduli
    l_s = 2e-3
    out["designs"] = []
    for name, Y, shape, a, b in DESIGNS:
        J = J_of(shape, a, b)
        d = {"name": name, "Y": Y, "shape": shape, "a": a, "b": b, "YJ": Y * J,
             "k_tip": 3 * Y * J / l_s**3,
             "P_cr": {str(K): np.pi**2 * Y * J / (K * l_s) ** 2 for K in (0.5, 0.7, 1.0, 2.0)},
             "brain": {}}
        for label, Yt in BRAIN:
            lb = (4 * Y * J / Yt) ** 0.25
            d["brain"][label] = {"l_bend": lb, "ratio": l_s / lb, "tip_slip": float(slip(l_s / lb, [l_s / lb])[0]) * DELTA_B,
                                 "mean_slip": mean_slip(l_s / lb) * DELTA_B}
        out["designs"].append(d)
    for label, _ in BRAIN:
        print(f"\nbrain {label}, k_w = Y_t (c_w = 1), l_s = 2 mm, delta_b = 10 µm")
        print("design | Y J_s (N m²) | l_bend (mm) | l_s/l_bend | tip slip (µm) | mean slip (µm) | k_tip (N/m) | P_cr K_e 0.7 (mN) | P_cr K_e 2 (mN)")
        for d in out["designs"]:
            v = d["brain"][label]
            print(f"{d['name']} | {d['YJ']:.3g} | {v['l_bend'] * 1e3:.3f} | {v['ratio']:.2f} | {v['tip_slip'] * 1e6:+.2f} | "
                  f"{v['mean_slip'] * 1e6:.2f} | {d['k_tip']:.3g} | {d['P_cr']['0.7'] * 1e3:.3g} | {d['P_cr']['2.0'] * 1e3:.3g}")

    # 4. M1, M2
    m1 = (179 / 2.5) ** 0.25
    print(f"\nM1: (179/2.5)^(1/4) = {m1:.4f}; c_w from 1 to 3 moves l_bend by 3^(1/4) = {3 ** 0.25:.4f}; "
          f"brain 1 kPa to 0.1 MPa by 100^(1/4) = {100 ** 0.25:.4f}, to 1.2 MPa by 1200^(1/4) = {1200 ** 0.25:.4f}")
    worst = 0.0
    for d in out["designs"]:
        for K, P in d["P_cr"].items():
            pred = np.pi**2 * l_s / (3 * float(K) ** 2) * d["k_tip"]
            worst = max(worst, abs(P - pred) / P)
    print(f"M2: P_cr / k_tip = pi^2 l_s / (3 K_e^2) for every design and support: largest relative gap {worst:.1e}")
    out["M1"] = m1
    out["M2_worst_rel_gap"] = worst
    ratio = {}
    for ls in (1e-3, 2e-3, 4e-3):
        for K in (0.5, 0.7, 1.0, 2.0):
            r = np.pi**2 * ls / (3 * K**2)
            ratio[f"{ls * 1e3:g}mm_K{K}"] = {"ratio_mm": r * 1e3, "P_at_0.1": r * 0.1, "P_at_0.01": r * 0.01}
    out["window"] = ratio
    print("M4: buckling load of a shank with k_tip 0.01 and 0.1 N/m (mN), by free length and support:")
    for k, v in ratio.items():
        print(f"  {k}: P_cr/k_tip = {v['ratio_mm']:.2f} mm -> {v['P_at_0.01'] * 1e3:.4f} to {v['P_at_0.1'] * 1e3:.3f} mN")

    # 5. M3: which simple number ranks designs by the whole-shank mean slip?
    out["M3"] = {}
    for label, Yt in BRAIN:
        for cw in (1.0, 2.0, 3.0):
            Ys, As, Ks, Rs, T = [], [], [], [], []
            for name, Y, shape, a, b in DESIGNS:
                J = J_of(shape, a, b)
                for ls in (1e-3, 2e-3, 4e-3):
                    lb = (4 * Y * J / (cw * Yt)) ** 0.25
                    Ys.append(Y); As.append(area_of(shape, a, b)); Ks.append(3 * Y * J / ls**3)
                    Rs.append(lb / ls); T.append(mean_slip(ls / lb))
            res = {"modulus rule": spearman(Ys, T), "area rule": spearman(As, T),
                   "tip stiffness": spearman(Ks, T), "bending length / shank length (check)": spearman(Rs, T)}
            out["M3"][f"{label}|c_w={cw:g}"] = res
            print(f"M3 brain {label}, c_w {cw:g}: " + ", ".join(f"{k} {v:.3f}" for k, v in res.items()))
    (HERE / "runs").mkdir(exist_ok=True)
    (HERE / "runs" / "bend.json").write_text(json.dumps(out, indent=1), encoding="utf-8")


if __name__ == "__main__":
    main()
