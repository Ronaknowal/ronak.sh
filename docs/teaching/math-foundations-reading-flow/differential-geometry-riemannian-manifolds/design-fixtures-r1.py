"""Fixture values for Differential Geometry design r1.

Every number stated in design-r1.md is printed here. Run with python -B.
Sections A-T need NumPy only. Section U probes geoopt, Pymanopt and geomstats when
they import; run it from a scratch environment outside the repository.
"""
import math
import sys

import numpy as np

sys.dont_write_bytecode = True
np.set_printoptions(precision=6, suppress=True)
deg = math.radians


def show(label, value):
    if isinstance(value, float):
        value = round(value, 6)
    elif isinstance(value, np.ndarray):
        value = np.round(value, 6).tolist()
    print(f"{label}: {value}")


def section(name):
    print(f"\n## {name}")


# ---------------------------------------------------------------- A charts
section("A charts")
def labels(degrees):
    minus = None if degrees == 180 else ((degrees + 180) % 360 - 180)
    plus = None if degrees in (0, 360) else degrees
    return minus, plus
show("225 deg labels (theta-, theta+)", labels(225))
show("practice 315 deg labels", labels(315))
show("practice 315 unit tangent", np.array([-math.sin(deg(315)), math.cos(deg(315))]))
print("transition on the overlap: theta+ = theta- on (0,pi); theta+ = theta- + 2pi on (-pi,0)")

# ------------------------------------------------- B tangent space, basis, metric
section("B tangent space and induced metric")
R, theta = 2.0, deg(60)
show("radius-2 sphere at theta=60: |d_theta F| (=R)", R)
show("radius-2 sphere at theta=60: |d_phi F| (=R sin theta)", R * math.sin(theta))
show("ratio check sqrt(3)", math.sqrt(3))
# DG07 metric ellipses on the (theta, phi) grid of a unit sphere:
# unit-length coordinate steps (dtheta, dphi) satisfy dtheta^2 + sin^2(theta) dphi^2 = 1
for t in (15, 30, 60, 90):
    show(f"DG07 theta={t}: unit ellipse semi-axes (dtheta, dphi)", (1.0, round(1 / math.sin(deg(t)), 6)))

# ------------------------------------------------- C differential and metric gradient
section("C differential and metric gradient")
def metric_gradient(shear, cost):
    J = np.array([[1.0, shear], [0.0, 1.0]])
    B = np.diag([1.0, cost ** 2])
    G = J.T @ B @ J
    omega = J.T @ np.array([2.0, -1.0])
    xi = np.linalg.solve(G, omega)
    return G, omega, xi, J @ xi
G, omega, xi, world = metric_gradient(1.0, 1.0)
show("shear 1 cost 1: G", G); show("omega", omega); show("xi", xi); show("world", world)
v = np.array([1.0, 2.0])
show("df(v) and <xi,v>_G for v=(1,2)", (float(omega @ v), float(xi @ G @ v)))
show("shear 1 cost 2 world gradient (old programme print; leaked old practice 3)", metric_gradient(1.0, 2.0)[3])
show("shear 1 cost 1.5 world gradient (new programme print)", metric_gradient(1.0, 1.5)[3])
G3, o3, x3, w3 = metric_gradient(2.0, 3.0)
show("PRACTICE 3 (shear 2, dx^2+9dy^2): G", G3); show("omega", o3); show("xi", x3); show("world", w3)
show("PRACTICE 3 world y-component -1/9", -1 / 9)
# sphere projection
x, a = np.array([1.0, 0, 0]), np.array([1.0, 2, 0])
show("unit sphere projection at (1,0,0) of (1,2,0)", a - (x @ a) * x)
x, a, Rp = np.array([0.0, 3, 0]), np.array([2.0, 5, -1]), 3.0
show("practice 2 projection", a - (x @ a) * x / Rp ** 2)

# ------------------------------------------------- D length, distance, area
section("D length, distance and area")
show("90 deg: arc, chord (unit)", (math.pi / 2, math.sqrt(2)))
for t in (30, 60, 120, 179):
    a_ = deg(t)
    show(f"separation {t}: arc, chord", (a_, 2 * math.sin(a_ / 2)))
show("band fraction [30,60] (old practice 4; not used in main text)", (math.cos(deg(30)) - math.cos(deg(60))) / 2)
show("PRACTICE 4 R=3 latitude length at 20 deg", 2 * math.pi * 3 * math.sin(deg(20)))
show("PRACTICE 4 equator length R=3", 2 * math.pi * 3)
show("PRACTICE 4 band fraction [20,50]", (math.cos(deg(20)) - math.cos(deg(50))) / 2)
bands = [(i * 18, (i + 1) * 18) for i in range(10)]
show("DG13 18-degree band area fractions",
     [round((math.cos(deg(lo)) - math.cos(deg(hi))) / 2, 6) for lo, hi in bands])
rng = np.random.default_rng(20261017)
n = 2000
theta_uniform = rng.uniform(0, math.pi, n)
z_uniform = rng.uniform(-1, 1, n)
cap = deg(30)
show("DG13 exact cap fraction within 30 deg of north pole", (1 - math.cos(cap)) / 2)
show("DG13 theta-uniform sample fraction in that cap (seed 20261017, n=2000)",
     float(np.mean(theta_uniform < cap)))
show("DG13 z-uniform sample fraction in that cap", float(np.mean(z_uniform > math.cos(cap))))
show("DG13 theta-uniform expected fraction 30/180", 30 / 180)

# ------------------------------------------------- E Exp, Log, retraction
section("E exponential, logarithm and retraction")
def sphere_exp(x, v):
    length = np.linalg.norm(v)
    return math.cos(length) * x + np.sinc(length / math.pi) * v
def sphere_log(x, y):
    cross = np.cross(x, y)
    s, c = np.linalg.norm(cross), float(x @ y)
    return np.zeros(3) if s == 0 else math.atan2(s, c) / s * np.cross(cross, x)
x = np.array([1.0, 0, 0])
for length in (0.8, 1.0):
    show(f"step {length}: Exp angle, retraction angle atan", (length, math.atan(length)))
y = sphere_exp(x, np.array([0, 4.0, 0]))
show("DG15 |v|=4: Exp endpoint", y)
show("DG15 shortest Log", sphere_log(x, y))
show("DG15 shortest Log length 2pi-4", 2 * math.pi - 4)
show("practice 5 (3pi/2) Exp endpoint", sphere_exp(x, np.array([0, 3 * math.pi / 2, 0])))
show("practice 5 shortest Log", sphere_log(x, sphere_exp(x, np.array([0, 3 * math.pi / 2, 0]))))
steps = np.array([1.0, 0.3, 0.1, 0.03, 0.01])
gaps = steps - np.arctan(steps)
show("DG16 angle gap t - atan t", gaps)
show("DG16 t^3/3", steps ** 3 / 3)
slope = np.polyfit(np.log(steps[2:]), np.log(gaps[2:]), 1)[0]
show("DG16 log-log slope (t <= 0.1)", float(slope))

# ------------------------------------------------- F connection
section("F connection in polar coordinates")
def polar(t, b):
    r = math.hypot(t, b)
    r1, th1 = t / r, -b / r ** 2
    r2, th2 = b ** 2 / r ** 3, 2 * b * t / r ** 4
    return r, r1, th1, r2, th2, r2 - r * th1 ** 2, th2 + 2 * r1 * th1 / r
for t, b in ((0, 1), (1, 1), (0, 2)):
    r, r1, th1, r2, th2, res_r, res_th = polar(t, b)
    show(f"line (t,{b}) at t={t}: r'', -r th'^2, residuals",
         (round(r2, 6), round(-r * th1 ** 2, 6), round(res_r, 12), round(res_th, 12)))

# ------------------------------------------------- G transport, path dependence, excess
section("G transport, path dependence and angle excess")
def transport(x, y, v):
    return v - (v @ y) / (1 + x @ y) * (x + y)
N, A, B = np.eye(3)[[2, 0, 1]]
arrow = np.array([1.0, 0, 0])
for p, q in ((N, A), (A, B), (B, N)):
    arrow = transport(p, q, arrow)
show("octant loop final arrow", arrow)
direct = transport(N, A, np.array([1.0, 0, 0]))
via = transport(B, A, transport(N, B, np.array([1.0, 0, 0])))
show("DG20 N->A direct arrival", direct)
show("DG20 N->B->A arrival", via)
show("DG20 angle between arrivals (deg)", math.degrees(math.acos(float(direct @ via))))
for wedge in (50, 60):
    phi = deg(wedge)
    show(f"wedge {wedge}: area on R=3, K, area*K (turn, deg)",
         (9 * phi, 1 / 9, math.degrees(9 * phi / 9)))

def spherical_triangle(P, Q, S):
    def angle_at(u, v, w):
        t1 = v - (u @ v) * u
        t2 = w - (u @ w) * u
        return math.acos(float(t1 @ t2 / np.linalg.norm(t1) / np.linalg.norm(t2)))
    angles = (angle_at(P, Q, S), angle_at(Q, S, P), angle_at(S, P, Q))
    # Van Oosterom-Strackee solid angle gives the area independently of the angles.
    num = abs(float(P @ np.cross(Q, S)))
    den = 1 + P @ Q + Q @ S + S @ P
    return angles, 2 * math.atan2(num, den)
angles, area = spherical_triangle(N, A, B)
show("DG21 octant: angle sum (deg), excess (rad), area (rad^2)",
     (math.degrees(sum(angles)), sum(angles) - math.pi, area))
h = 0.2
small = [np.array(p) / np.linalg.norm(p) for p in ((0, 0, 1), (math.sin(h), 0, math.cos(h)),
                                                   (0, math.sin(h), math.cos(h)))]
angles, area = spherical_triangle(*small)
show("DG21 small right-angle triangle (legs 0.2 rad): angle sum (deg), excess, area",
     (math.degrees(sum(angles)), sum(angles) - math.pi, area))
show("PRACTICE 12 angles 90,75,60 on R=2: excess (rad), excess (deg), area",
     (deg(90 + 75 + 60) - math.pi, 90 + 75 + 60 - 180, 4 * (deg(225) - math.pi)))

# ------------------------------------------------- H curvature family and Jacobi spread
section("H curvature family, Jacobi spread and Gauss-Bonnet")
show("practice 8 K at u=0 for a=1+u^2, scalar", (-2.0, -4.0))
for s in (0.5, 1.0, 1.5):
    show(f"s/R={s}: S/R flat, sphere, hyperbolic", (s, math.sin(s), math.sinh(s)))
show("sphere total curvature 4pi and 2pi*chi (chi=2)", (4 * math.pi, 2 * math.pi * 2))
Rt, rt = 2.0, 1.0
v = np.linspace(0, 2 * math.pi, 200001)
K = np.cos(v) / (rt * (Rt + rt * np.cos(v)))
dA = rt * (Rt + rt * np.cos(v))          # per unit u-angle, integrated over u gives 2pi
total = 2 * math.pi * np.trapezoid(K * dA, v)
show("torus R=2 r=1: K outer, K inner", (1 / (rt * (Rt + rt)), -1 / (rt * (Rt - rt))))
show("torus total curvature (numerical, chi=0)", float(total))

# ------------------------------------------------- I application geometry
section("I means, SPD paths, Fisher and hyperbolic")
show("circle chord mean of 0,0,90 (deg)", math.degrees(math.atan2(1, 2)))
show("circle intrinsic mean of 0,0,90 (deg)", 30.0)
def spd_fun(Mx, f):
    w, U = np.linalg.eigh(Mx)
    return (U * f(w)) @ U.T
def affine_mid(S1, S2, t=0.5):
    r, ir = spd_fun(S1, np.sqrt), spd_fun(S1, lambda w: 1 / np.sqrt(w))
    return r @ spd_fun(ir @ S2 @ ir, lambda w: w ** t) @ r
def logeuclid_mid(S1, S2, t=0.5):
    return spd_fun((1 - t) * spd_fun(S1, np.log) + t * spd_fun(S2, np.log), np.exp)
S1, S2 = np.diag([1.0, 4.0]), np.diag([4.0, 1.0])
show("diag(1,4)/diag(4,1): arithmetic, affine, log-Euclidean midpoint diagonals",
     (np.diag((S1 + S2) / 2), np.diag(affine_mid(S1, S2)), np.diag(logeuclid_mid(S1, S2))))
show("determinants: endpoints, arithmetic midpoint (swelling), affine midpoint",
     (float(np.linalg.det(S1)), float(np.linalg.det((S1 + S2) / 2)), float(np.linalg.det(affine_mid(S1, S2)))))
c, s = math.cos(deg(60)), math.sin(deg(60))
Rot = np.array([[c, -s], [s, c]])
T1, T2 = np.diag([2.0, 0.5]), Rot @ np.diag([2.0, 0.5]) @ Rot.T
show("DG25 non-commuting pair T2", T2)
show("DG25 arithmetic midpoint", (T1 + T2) / 2)
show("DG25 log-Euclidean midpoint", logeuclid_mid(T1, T2))
show("DG25 affine midpoint", affine_mid(T1, T2))
show("DG25 midpoint dets arithmetic, log-E, affine (endpoints 1)",
     (float(np.linalg.det((T1 + T2) / 2)), float(np.linalg.det(logeuclid_mid(T1, T2))),
      float(np.linalg.det(affine_mid(T1, T2)))))
show("DG25 log-E vs affine midpoint Frobenius gap",
     float(np.linalg.norm(logeuclid_mid(T1, T2) - affine_mid(T1, T2))))
P1, P2 = np.diag([1.0, 9.0]), np.diag([4.0, 1.0])
show("PRACTICE 9 arithmetic, affine midpoints", (np.diag((P1 + P2) / 2), np.diag(affine_mid(P1, P2))))
show("PRACTICE 9 affine distance", math.hypot(math.log(4), math.log(1 / 9)))
u = lambda p: 2 * math.asin(math.sqrt(p))
show("PRACTICE 10 Bernoulli distance p=1/4 to boundary (pi/3)", (u(0.25), math.pi / 3))
show("DG26 equal-u ticks at k*pi/8: p values",
     [round(math.sin(k * math.pi / 16) ** 2, 6) for k in range(1, 8)])
show("upper half-plane vertical distance y=1 to y=e", math.log(math.e))
dball = lambda r: 2 * math.atanh(r)
for r in (0.5, 0.9, 0.99):
    show(f"Poincare disk distance from centre to radius {r}", dball(r))
def poincare(p, q):
    p, q = np.asarray(p, float), np.asarray(q, float)
    return math.acosh(1 + 2 * float((p - q) @ (p - q)) / ((1 - p @ p) * (1 - q @ q)))
show("DG27 d((0.5,0),(0,0.5))", poincare((0.5, 0), (0, 0.5)))
show("PRACTICE 13 d((0.6,0),(0,0.8))", poincare((0.6, 0), (0, 0.8)))
show("PRACTICE 13 check |u-v|^2", 1.0)
for depth, rho in ((1, 1.5), (2, 3.0), (3, 4.5)):
    show(f"DG27 tree depth {depth}: hyperbolic radius {rho} -> Euclidean radius, circle length",
         (math.tanh(rho / 2), 2 * math.pi * math.sinh(rho)))
show("Laplace-Beltrami of cos(theta) on unit sphere: coefficient", -2.0)

# ------------------------------------------------- J optimization
section("J Rayleigh optimization")
def minimize_rayleigh(Amat, x0, tol=1e-8, limit=500, first_step=1.0):
    x = np.asarray(x0, float) / np.linalg.norm(x0)
    trace = [x.copy()]
    for _ in range(limit):
        val = float(x @ Amat @ x)
        g = 2 * (Amat @ x - val * x)
        size = float(np.linalg.norm(g))
        if size <= tol:
            return x, "stationary", val, size, trace
        step, moved = first_step, False
        for _ in range(50):
            cand = x - step * g
            cand /= np.linalg.norm(cand)
            if float(cand @ Amat @ cand) <= val - 1e-4 * step * size ** 2:
                x, moved = cand, True
                break
            step /= 2
        if not moved:
            return x, "line-search limit", val, size, trace
        trace.append(x.copy())
    return x, "iteration limit", float(x @ Amat @ x), size, trace
cz, sz = math.cos(deg(30)), math.sin(deg(30))
Uz = np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])
H11 = Uz @ np.diag([1.0, 3.0, 7.0]) @ Uz.T
for start in ((0, 0, 1), (1, 2, 3)):
    xs, status, val, size, _ = minimize_rayleigh(H11, start, tol=1e-6)
    show(f"PRACTICE 11 start {start}: status, value, gradient norm", (status, round(val, 9), f"{size:.3e}"))
show("PRACTICE 11 Hessian curvatures at e3 (2(mu-7))", (2 * (1 - 7), 2 * (3 - 7)))
H29 = np.diag([1.0, 2.0, 4.0])
xs, status, val, size, trace = minimize_rayleigh(H29, (1, 1, 1))
show("diag(1,2,4) from (1,1,1), first step 1: status, iterations (overshoot case)",
     (status, len(trace) - 1))
show("overshoot case: first three iterates", np.array(trace[:3]))
xs, status, val, size, trace = minimize_rayleigh(H29, (1, 1, 1), tol=1e-6, first_step=0.25)
show("DG29 diag(1,2,4) from (1,1,1), first step 0.25, tol 1e-6: status, value, |grad|, iterations",
     (status, round(val, 9), f"{size:.3e}", len(trace) - 1))
show("DG29 first five iterates", np.array(trace[:5]))
x0 = np.array([1.0, 1, 1]) / math.sqrt(3)
g0 = 2 * (H29 @ x0 - (x0 @ H29 @ x0) * x0)
tangent = np.cross(x0, [0.0, 0, 1]); tangent /= np.linalg.norm(tangent)
f = lambda z: float(z @ H29 @ z)
exact = float(g0 @ tangent)
errs = []
for hh in (1e-1, 1e-2, 1e-3, 1e-4, 1e-5, 1e-6, 1e-7):
    est = (f(sphere_exp(x0, hh * tangent)) - f(sphere_exp(x0, -hh * tangent))) / (2 * hh)
    errs.append(abs(est - exact))
show("DG30 central-difference errors for h=1e-1..1e-7", [f"{e:.2e}" for e in errs])
show("DG30 slope between h=1e-1 and 1e-3", float(np.log10(errs[0] / errs[2]) / 2))

# ------------------------------------------------- U library probes
section("U library probes (scratch environment)")
try:
    import pymanopt
    from pymanopt.manifolds import Sphere
    from pymanopt.optimizers import SteepestDescent
    manifold = Sphere(3)
    Hm = H29
    @pymanopt.function.numpy(manifold)
    def cost(point):
        return point @ Hm @ point
    @pymanopt.function.numpy(manifold)
    def euclidean_gradient(point):
        return 2 * Hm @ point
    problem = pymanopt.Problem(manifold, cost, euclidean_gradient=euclidean_gradient)
    result = SteepestDescent(verbosity=0).run(problem, initial_point=x0)
    show("pymanopt version", pymanopt.__version__)
    show("pymanopt SteepestDescent cost, |first component| (e1 eigenvector), eigh minimum", (round(float(result.cost), 9),
         round(abs(float(result.point[0])), 6), float(np.linalg.eigvalsh(Hm)[0])))
except Exception as error:  # noqa: BLE001 - report any unavailable or changed library
    print("pymanopt probe unavailable:", type(error).__name__, error)
try:
    import geoopt
    import torch
    ball = geoopt.PoincareBall(c=1.0)
    d = ball.dist(torch.tensor([0.6, 0.0], dtype=torch.float64), torch.tensor([0.0, 0.8], dtype=torch.float64))
    show("geoopt version", geoopt.__version__)
    show("geoopt PoincareBall.dist((0.6,0),(0,0.8)) vs formula", (round(float(d), 6), round(poincare((0.6, 0), (0, 0.8)), 6)))
except Exception as error:  # noqa: BLE001
    print("geoopt probe unavailable:", type(error).__name__, error)
try:
    import geomstats
    from geomstats.geometry.hypersphere import Hypersphere
    sphere = Hypersphere(dim=2)
    end = sphere.metric.exp(np.array([0.0, 0.8, 0.0]), base_point=np.array([1.0, 0.0, 0.0]))
    back = sphere.metric.log(end, base_point=np.array([1.0, 0.0, 0.0]))
    moved = sphere.metric.parallel_transport(np.array([1.0, 0.0, 0.0]), base_point=N, end_point=A)
    show("geomstats version", geomstats.__version__)
    show("geomstats exp, log", (np.round(end, 6).tolist(), np.round(back, 6).tolist()))
    show("geomstats parallel transport N->A of (1,0,0)", moved)
except Exception as error:  # noqa: BLE001
    print("geomstats probe unavailable:", type(error).__name__, error)
print("\nnumpy", np.__version__)
