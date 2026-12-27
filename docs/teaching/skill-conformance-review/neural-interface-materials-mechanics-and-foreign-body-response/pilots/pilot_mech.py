"""Pilot A (design only): a tethered shank on an elastic (Winkler) foundation.

The brain moves sideways by delta relative to the skull; the shank is clamped where it
is tethered (x = 0) and free at its tip (x = l). Relative displacement s = delta - w obeys
Y J s'''' + k_w s = 0, s(0) = delta, s'(0) = 0, s''(l) = 0, s'''(l) = 0.
In xi = x / lam, lam = (4 Y J / k_w)^(1/4): s'''' + 4 s = 0, so s/delta depends on l/lam only.
Exact solution by the four basis functions; checked against a finite-difference solve.
Also: cantilever stiffness k_b = 3 Y J / l^3 (Stiller et al. 2018's measure) and Euler
buckling P_cr = pi^2 Y J / (K l)^2.
"""
import sys
import numpy as np

sys.stdout.reconfigure(encoding="utf-8")


def basis(xi):
    e, c, s = np.exp(xi), np.cos(xi), np.sin(xi)
    ei = np.exp(-xi)
    # f, f', f'', f''' for: e^xi cos, e^xi sin, e^-xi cos, e^-xi sin
    F = np.array([e * c, e * s, ei * c, ei * s])
    F1 = np.array([e * (c - s), e * (s + c), ei * (-c - s), ei * (-s + c)])
    F2 = np.array([-2 * e * s, 2 * e * c, 2 * ei * s, -2 * ei * c])
    F3 = np.array([-2 * e * (s + c), 2 * e * (c - s), 2 * ei * (c - s), 2 * ei * (s + c)])
    return F, F1, F2, F3


def exact_profile(L, xi):
    """s/delta at positions xi (in units of lam) for a shank of length L (in lam)."""
    F0, F10, _, _ = basis(0.0)
    _, _, F2L, F3L = basis(L)
    A = np.array([F0, F10, F2L, F3L])
    b = np.array([1.0, 0.0, 0.0, 0.0])
    coef = np.linalg.solve(A, b)
    F, _, _, _ = basis(np.asarray(xi))
    return coef @ F


def fd_profile(L, n=400):  # n = 4000 is ill-conditioned (1/h^4 against 4): gaps of 1e-2
    """Finite-difference check: s'''' + 4 s = 0 on [0, L] with ghost nodes."""
    h = L / n
    N = n + 1
    M = np.zeros((N + 4, N + 4))
    rhs = np.zeros(N + 4)
    off = 2  # index of node 0
    for i in range(N):
        r = i + off
        M[r, r - 2:r + 3] += np.array([1, -4, 6, -4, 1]) / h**4
        M[r, r] += 4
    # BCs: s0 = 1, s'(0)=0 (central), s''(L)=0, s'''(L)=0
    M[0, off] = 1; rhs[0] = 1
    M[1, off - 1] = -1; M[1, off + 1] = 1
    e = N - 1 + off
    M[N + 2, e - 1:e + 2] = [1, -2, 1]
    M[N + 3, e - 2:e + 3] = [-1, 2, 0, -2, 1]
    sol = np.linalg.solve(M, rhs)
    return np.linspace(0, L, N), sol[off:off + N]


# --- check exact against finite differences
for L in (0.5, 1.0, 2.0, 5.0):
    x, s = fd_profile(L)
    se = exact_profile(L, x)
    print(f"check l/lam={L}: tip exact {se[-1]:.5f}, FD {s[-1]:.5f}, max gap {np.abs(se - s).max():.2e}")

print("\nl/lam   s_tip/delta   mean s/delta over shank")
for L in (0.25, 0.5, 1, 1.5, 2, 3, 4, 6):
    xi = np.linspace(0, L, 2001)
    s = exact_profile(L, xi)
    print(f"{L:5.2f}   {s[-1]:+.4f}      {np.trapezoid(s, xi) / L:+.4f}")

# --- designs [choice: illustrative geometries built from materials the sources name]
GPa = 1e9
designs = [
    # name, Y (Pa), shape, dims (m)
    ("silicon shank 15 x 100 um", 179 * GPa, "rect", (100e-6, 15e-6)),
    ("polyimide shank 15 x 100 um", 2.5 * GPa, "rect", (100e-6, 15e-6)),
    ("polyimide shank 5 x 100 um", 2.5 * GPa, "rect", (100e-6, 5e-6)),
    ("carbon fibre 7 um", 234 * GPa, "circ", (7e-6,)),
    ("tungsten wire 50 um", 411 * GPa, "circ", (50e-6,)),
    ("parylene C 20 x 35 um", 2.8 * GPa, "rect", (35e-6, 20e-6)),
    ("soft polymer 6 MPa, 20 x 280 um", 6e6, "rect", (280e-6, 20e-6)),
]
l = 2e-3          # shank length [choice]
delta = 10e-6     # sideways brain movement [choice, inside 2-25 um as reported by Weltman et al.]
F_pen = (0.5e-3, 2.48e-3)  # N, rat cortex penetration range as reported by Weltman et al. 2016
for Yt in (1e3, 3e3):       # brain modulus [choice around the ~1 kPa reported]
    for c in (1.0, 3.0):    # foundation modulus k_w = c * Y_t [choice]
        kw = c * Yt
        print(f"\nY_t = {Yt/1e3:.0f} kPa, k_w = {c:.0f} x Y_t, l = 2 mm, delta = 10 um")
        print("design | YJ (N m^2) | lam (mm) | l/lam | s_tip (um) | k_b (N/m) | P_cr K=0.7 (mN) | P_cr K=2 (mN)")
        for name, Y, shape, dims in designs:
            if shape == "rect":
                w, t = dims; J = w * t**3 / 12
            else:
                d, = dims; J = np.pi * d**4 / 64
            YJ = Y * J
            lam = (4 * YJ / kw) ** 0.25
            st = exact_profile(l / lam, [l / lam])[0] * delta
            kb = 3 * YJ / l**3
            P07 = np.pi**2 * YJ / (0.7 * l) ** 2
            P2 = np.pi**2 * YJ / (2 * l) ** 2
            print(f"{name} | {YJ:.3e} | {lam*1e3:.3f} | {l/lam:.2f} | {st*1e6:.2f} | {kb:.2e} | {P07*1e3:.3f} | {P2*1e3:.4f}")

print("\nP_cr / k_b = pi^2 l / (3 K^2): material-free. l = 2 mm:")
for K in (0.5, 0.7, 1.0, 2.0):
    print(f"K = {K}: {np.pi**2 * l / (3 * K**2) * 1e3:.3f} mm -> at k_b = 0.1 N/m P_cr = {np.pi**2 * l / (3 * K**2) * 0.1 * 1e3:.3f} mN; at 0.01 N/m {np.pi**2 * l / (3 * K**2) * 0.01 * 1e3:.4f} mN")
