"""Fixture values added or changed by Differential Geometry design r2.

design-fixtures-r1.py remains the source for every unchanged r1 value. Run with python -B.
Sections K-S need NumPy only. Section T probes Pymanopt and geoopt when they import;
run it from a scratch environment outside the repository.
"""
import math
import sys

import numpy as np

sys.dont_write_bytecode = True
deg = math.radians


def show(label, value):
    if isinstance(value, float):
        value = round(value, 6)
    elif isinstance(value, np.ndarray):
        value = np.round(value, 6).tolist()
    print(f"{label}: {value}")


def section(name):
    print(f"\n## {name}")


def sphere_exp(x, v):
    length = np.linalg.norm(v)
    return math.cos(length) * x + np.sinc(length / math.pi) * v


# ------------------------------------------- K step-size contrast (replaces r1 DG29 claim)
section("K Rayleigh step-size contrast at one tolerance (M1)")
H = np.diag([1.0, 2.0, 4.0])
x0 = np.array([1.0, 1, 1]) / math.sqrt(3)
show("Hessian curvatures at the minimum e1: 2(mu-1) for mu=2,4", (2.0, 6.0))
show("fixed-step local factors 1 - t*6 for t=0.1, 0.25, 0.4", (1 - 0.6, 1 - 1.5, 1 - 2.4))


def fixed_step(t, steps=200, tol=1e-6):
    x, trace = x0.copy(), [x0.copy()]
    for k in range(steps):
        val = float(x @ H @ x)
        g = 2 * (H @ x - val * x)
        if np.linalg.norm(g) <= tol:
            return x, trace, k, "stationary"
        x = x - t * g
        x /= np.linalg.norm(x)
        trace.append(x.copy())
    return x, trace, steps, "not stationary"


for t in (0.1, 0.4):
    x, trace, k, status = fixed_step(t)
    show(f"DG29 fixed step {t}: status, steps, final value", (status, k, round(float(x @ H @ x), 6)))
    show(f"DG29 fixed step {t}: z-component of iterates 0..6", np.array([p[2] for p in trace[:7]]))
    show(f"DG29 fixed step {t}: |z| at iterates 20, 40, 60, last",
         [round(abs(float(trace[i][2])), 6) for i in (20, 40, 60, min(200, len(trace) - 1))])


def armijo(first_step, tol):
    x = x0.copy()
    for k in range(500):
        val = float(x @ H @ x)
        g = 2 * (H @ x - val * x)
        size = float(np.linalg.norm(g))
        if size <= tol:
            return "stationary", k, size
        step, moved = first_step, False
        for _ in range(50):
            cand = x - step * g
            cand /= np.linalg.norm(cand)
            if float(cand @ H @ cand) <= val - 1e-4 * step * size ** 2:
                x, moved = cand, True
                break
            step /= 2
        if not moved:
            return "line-search limit", k, size
    return "iteration limit", 500, size


for first in (1.0, 0.25):
    for tol in (1e-6, 1e-8):
        status, k, size = armijo(first, tol)
        show(f"Armijo first step {first}, tol {tol:g}: status, iterations, |grad|", (status, k, f"{size:.3e}"))

# ------------------------------------------- L the 90 degrees found four ways (M2)
section("L one quantity, four routes, and Gauss-Bonnet by triangulation (M2)")


def transport(x, y, v):
    return v - (v @ y) / (1 + x @ y) * (x + y)


def triangle_angles(P, Q, S):
    def angle_at(u, v, w):
        t1, t2 = v - (u @ v) * u, w - (u @ w) * u
        return math.acos(float(np.clip(t1 @ t2 / np.linalg.norm(t1) / np.linalg.norm(t2), -1, 1)))
    return angle_at(P, Q, S), angle_at(Q, S, P), angle_at(S, P, Q)


N = np.array([0.0, 0, 1])
for wedge in (30, 50, 90, 135):
    phi = deg(wedge)
    P, Q = np.array([1.0, 0, 0]), np.array([math.cos(phi), math.sin(phi), 0])
    arrow = np.array([1.0, 0, 0])
    for a, b in ((N, P), (P, Q), (Q, N)):
        arrow = transport(a, b, arrow)
    turn = math.degrees(math.atan2(arrow[1], arrow[0]))
    excess = math.degrees(sum(triangle_angles(N, P, Q)) - math.pi)
    show(f"wedge {wedge}: loop turn (deg), triangle excess (deg), K*area (deg, unit sphere)",
         (round(turn, 6), round(excess, 6), wedge))
octahedron = [np.array(v, float) for v in ((1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1))]
faces = [(i, j, k) for i in (0, 1) for j in (2, 3) for k in (4, 5)]
excesses = [sum(triangle_angles(octahedron[i], octahedron[j], octahedron[k])) - math.pi for i, j, k in faces]
show("octahedral triangulation: faces, each excess (rad)", (len(faces), round(excesses[0], 6)))
show("sum of excesses, 4pi", (sum(excesses), 4 * math.pi))
V, E, F = 6, 12, 8
show("V - E + F, 2pi*chi", (V - E + F, 2 * math.pi * (V - E + F)))
show("torus chi from Betti numbers (1,2,1)", 1 - 2 + 1)

# ------------------------------------------- M geodesic rings and one hyperbolic geometry (M3)
section("M geodesic rings and one K = -1 geometry in three charts (M3)")
for s in (0.5, 1.0, 1.5):
    show(f"curvature length l=1, geodesic radius s={s}: ring length flat, sphere, hyperbolic",
         (2 * math.pi * s, 2 * math.pi * math.sin(s), 2 * math.pi * math.sinh(s)))
for rho in (1.5, 3.0):
    r = math.tanh(rho / 2)
    show(f"disk ring of hyperbolic radius {rho}: 2*pi*r*2/(1-r^2) vs 2*pi*sinh(rho)",
         (2 * math.pi * r * 2 / (1 - r * r), 2 * math.pi * math.sinh(rho)))


def conformal_curvature(lam, x, y, h=1e-4):
    lap = (lam(x + h, y) + lam(x - h, y) + lam(x, y + h) + lam(x, y - h) - 4 * lam(x, y)) / h ** 2
    return -math.exp(-2 * lam(x, y)) * lap


show("Poincare disk K at (0.3,0.2) [metric e^(2 lam), lam = log 2 - log(1-|x|^2)]",
     conformal_curvature(lambda x, y: math.log(2) - math.log(1 - x * x - y * y), 0.3, 0.2))
show("upper half-plane K at (0.4,1.7) [lam = -log y]", conformal_curvature(lambda x, y: -math.log(y), 0.4, 1.7))
w = lambda u: math.exp(u)
u0, hh = 0.7, 1e-4
show("warped chart w(u)=e^u: K = -w''/w at u=0.7",
     -(w(u0 + hh) - 2 * w(u0) + w(u0 - hh)) / hh ** 2 / w(u0))


def poincare(p, q):
    p, q = np.asarray(p, float), np.asarray(q, float)
    return math.acosh(1 + 2 * float((p - q) @ (p - q)) / ((1 - p @ p) * (1 - q @ q)))


show("dg_poincare.py main-text pair d((0.5,0),(0,0.5)) (M4)", poincare((0.5, 0), (0, 0.5)))
show("dg_poincare.py centre distances r=0.5,0.9", (2 * math.atanh(0.5), 2 * math.atanh(0.9)))

# ------------------------------------------- N practice and lab-range changes (minors 1, 2, 7)
section("N practice values and lab ranges")
deg_label = 310
show("PRACTICE 1 at 310 deg: labels (phi-, phi+)", (deg_label - 360, deg_label))
show("PRACTICE 1 unit tangent (-sin, cos)", np.array([-math.sin(deg(deg_label)), math.cos(deg(deg_label))]))
show("L1 positions: multiples of 15 deg; 310 reachable?", 310 % 15 == 0)
show("L5 b range 0.25..1.75 step 0.25 includes practice 6's b=2?", 2.0 in [0.25 * k for k in range(1, 8)])
show("PRACTICE 4 R=3, polar angle theta=20: circle length; latitude-20 length (not used)",
     (2 * math.pi * 3 * math.sin(deg(20)), 2 * math.pi * 3 * math.cos(deg(20))))
for shear in (-1.5, 0.0, 1.0, 1.5):
    J = np.array([[1.0, shear], [0.0, 1.0]])
    velocity_world = np.array([3.0, 2.0])
    coords = np.linalg.solve(J, velocity_world)
    for cost in (0.5, 2.5):
        G = J.T @ np.diag([1.0, cost ** 2]) @ J
        omega = J.T @ np.array([2.0, -1.0])
        xi = np.linalg.solve(G, omega)
        if cost == 0.5:
            show(f"L2 shear {shear}: coordinate v, omega, df(v), <xi,v>_G (cost 0.5 and 2.5 equal)",
                 (np.round(coords, 6).tolist(), np.round(omega, 6).tolist(),
                  round(float(omega @ coords), 6), round(float(xi @ G @ coords), 6)))
show("L2 ranges: shear -1.5..1.5 (step 0.1), cost 0.5..2.5 (step 0.1); practice 3 shear 2 or cost 3 reachable?", False)

# ------------------------------------------- O vector transport, Fisher link, Hopf-Rinow, SGD
section("O vector transport, continuity links and new hurdle examples")
x = np.array([1.0, 0, 0])
v = np.array([0.0, 1, 0])
y = sphere_exp(x, v * 1.0)
projected = v - (y @ v) * y
parallel = transport(x, y, v)
show("DG31 alpha=1: y", y)
show("DG31 projection transport, length (= cos 1)", (projected, float(np.linalg.norm(projected))))
show("DG31 parallel transport, length", (parallel, float(np.linalg.norm(parallel))))
show("Bernoulli Fisher at p=0.2 (Second-Order Methods section 4)", 1 / (0.2 * 0.8))
show("Hopf-Rinow example: Bernoulli p=0.5 to boundary distance (pi/2)", 2 * math.asin(math.sqrt(0.5)))
show("Theorema Egregium example: cylinder w(u)=R constant, K", 0.0)
rng = np.random.default_rng(20261018)
x = x0.copy()
values = []
for k in range(1, 401):
    val = float(x @ H @ x)
    g = 2 * (H @ x - val * x) + rng.normal(0, 0.5, 3)
    g -= (x @ g) * x
    x = x - (0.2 / math.sqrt(k)) * g
    x /= np.linalg.norm(x)
    values.append(float(x @ H @ x))
show("Riemannian SGD (noise sd 0.5, step 0.2/sqrt(k), seed 20261018): value at k=10, 100, 400",
     (round(values[9], 6), round(values[99], 6), round(values[399], 6)))
show("Riemannian SGD mean value over k=301..400", float(np.mean(values[300:])))

# ------------------------------------------- P Stiefel deeper block (R2)
section("P Stiefel St(3,2)")
X = np.linalg.qr(np.array([[1.0, 0], [1, 1], [1, 0]]))[0]
X = X * np.sign(np.diag(X))  # fix QR sign convention: positive R diagonal
show("X (QR of [[1,0],[1,1],[1,0]])", X)
show("X^T X - I residual", float(np.linalg.norm(X.T @ X - np.eye(2))))
f = lambda M: float(np.trace(M.T @ H @ M))
show("f(X) = tr(X^T H X)", f(X))
Z = 2 * H @ X
sym = lambda A: (A + A.T) / 2
gradient = Z - X @ sym(X.T @ Z)
show("Riemannian gradient Z - X sym(X^T Z)", gradient)
show("tangent check ||X^T V + V^T X||", float(np.linalg.norm(X.T @ gradient + gradient.T @ X)))
t = 0.1
Q, Rr = np.linalg.qr(X - t * gradient)
Q = Q * np.sign(np.diag(Rr))
U_, _, Vt = np.linalg.svd(X - t * gradient, full_matrices=False)
polar = U_ @ Vt
show("QR retraction: f, residual", (f(Q), float(np.linalg.norm(Q.T @ Q - np.eye(2)))))
show("polar retraction: f, residual", (f(polar), float(np.linalg.norm(polar.T @ polar - np.eye(2)))))
show("minimum tr(X^T H X) over St(3,2) = 1 + 2", 3.0)
x1 = np.array([1.0, 0, 0])
show("St(3,1) projection equals sphere projector", np.allclose(np.eye(3) - np.outer(x1, x1) @ np.eye(3),
                                                                  np.eye(3) - np.outer(x1, x1)))

# ------------------------------------------- T library probes (scratch environment)
section("T library probes")
try:
    import pymanopt
    from pymanopt.manifolds import Stiefel
    from pymanopt.optimizers import SteepestDescent
    manifold = Stiefel(3, 2)

    @pymanopt.function.numpy(manifold)
    def cost(point):
        return np.trace(point.T @ H @ point)

    @pymanopt.function.numpy(manifold)
    def euclidean_gradient(point):
        return 2 * H @ point

    result = SteepestDescent(verbosity=0).run(pymanopt.Problem(manifold, cost, euclidean_gradient=euclidean_gradient),
                                              initial_point=X)
    show("pymanopt Stiefel(3,2) cost, feasibility residual", (round(float(result.cost), 9),
         float(np.linalg.norm(result.point.T @ result.point - np.eye(2)))))
except Exception as error:  # noqa: BLE001
    print("pymanopt probe unavailable:", type(error).__name__, error)
try:
    import geoopt
    import torch
    ball = geoopt.PoincareBall(c=1.0)
    d = ball.dist(torch.tensor([0.5, 0.0], dtype=torch.float64), torch.tensor([0.0, 0.5], dtype=torch.float64))
    show("geoopt PoincareBall.dist((0.5,0),(0,0.5)) vs formula", (round(float(d), 6), round(poincare((0.5, 0), (0, 0.5)), 6)))
except Exception as error:  # noqa: BLE001
    print("geoopt probe unavailable:", type(error).__name__, error)
print("\nnumpy", np.__version__)
