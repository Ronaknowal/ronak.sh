"""Build the Differential Geometry reading-flow programmes by executing each complete program.

Run from the repository root with an environment that has NumPy, SymPy, PyTorch, geoopt and
Pymanopt (python -B scripts/build-differential-geometry-reading-examples.py). Every displayed
output is the program's actual stdout; nothing is typed by hand.
"""
import json
import subprocess
import sys
import textwrap
from pathlib import Path

sys.dont_write_bytecode = True
ROOT = Path(__file__).resolve().parents[1]
TARGET = ROOT / 'src/learn/data/differential-geometry-reading-examples.js'
examples = []


def add(key, file, title, question, code, explanation):
    code = textwrap.dedent(code).strip() + '\n'
    result = subprocess.run([sys.executable, '-I', '-B', '-c', code], capture_output=True, text=True,
                            encoding='utf-8')
    if result.returncode != 0:
        raise SystemExit(f'{file} failed:\n{result.stderr}')
    examples.append(dict(id=key, file=file, title=title, question=question, code=code.rstrip(),
                         expected=result.stdout.rstrip(), explanation=explanation, language='python'))


add('charts', 'dg_charts.py', 'One circle point, two chart labels',
    'At 225°, do the labels −135° and 225° describe different points?', r'''
    import math

    def labels(degrees):
        """Return (phi_minus, phi_plus); a label is None where its chart excludes the point."""
        if not 0 <= degrees <= 360:
            raise ValueError("Use an angle in [0, 360].")
        phi_minus = None if degrees == 180 else ((degrees + 180) % 360 - 180)
        phi_plus = None if degrees in (0, 360) else degrees
        return phi_minus, phi_plus

    for degrees in [0, 135, 180, 225, 360]:
        print(degrees, labels(degrees))
    a, b = (math.radians(value) for value in labels(225))
    print("same point:", math.dist((math.cos(a), math.sin(a)),
                                  (math.cos(b), math.sin(b))) < 1e-12)
    ''', 'Each chart excludes one point so that its label can vary continuously over an open interval. The point stays valid when one label is unavailable: the other chart covers it.')

add('metric', 'dg_metric_gradient.py', 'Turn a differential into the metric gradient',
    'For x = u + v, y = v and f = 2x − y, why are the differential components (2, 1) but the gradient components (3, −1)?', r'''
    # Install once: python -m pip install numpy
    import numpy as np

    def metric_gradient(shear, cost):
        """Coordinates x = u + shear*v, y = v; physical metric dx^2 + cost^2 dy^2; f = 2x - y."""
        if not np.isfinite([shear, cost]).all() or cost <= 0:
            raise ValueError("Use a finite shear and a positive cost.")
        J = np.array([[1.0, shear], [0.0, 1.0]])      # physical velocity = J @ coordinate velocity
        B = np.diag([1.0, cost**2])                    # physical metric
        G = J.T @ B @ J                                # coordinate metric
        omega = J.T @ np.array([2.0, -1.0])            # differential components
        xi = np.linalg.solve(G, omega)                 # gradient components: G xi = omega
        return G, omega, xi, J @ xi

    G, omega, xi, world = metric_gradient(1.0, 1.0)
    print("metric G:", G.tolist())
    print("differential omega:", omega.tolist())
    print("gradient xi:", xi.tolist())
    print("physical gradient:", world.tolist())
    v = np.array([1.0, 2.0])
    print("df(v) and <xi, v>_G:", float(omega @ v), float(xi @ G @ v))
    print("cost 1.5, physical gradient:", np.round(metric_gradient(1.0, 1.5)[3], 6).tolist())
    ''', 'G turns a tangent vector into its metric pairing, so solving Gξ = ω preserves every directional derivative. Relabeling the coordinates leaves the physical gradient (2, −1); making y-motion cost 1.5 times as much changes it to (2, −0.444444).')

add('area', 'dg_sphere_area.py', 'Measure a sphere patch, its bands and a uniform sample',
    'Do bands of equal polar-angle width cover equal areas, and does a uniform polar angle give a uniform surface sample?', r'''
    # Install once: python -m pip install numpy
    import math
    import numpy as np

    def patch(theta, phi, radius):
        if radius <= 0 or not 0 < theta < math.pi:
            raise ValueError("Use R > 0 and a chart away from the poles.")
        d_theta = radius * np.array([math.cos(theta)*math.cos(phi),
                                     math.cos(theta)*math.sin(phi), -math.sin(theta)])
        d_phi = radius * np.array([-math.sin(theta)*math.sin(phi),
                                   math.sin(theta)*math.cos(phi), 0.0])
        J = np.column_stack([d_theta, d_phi])
        return J.T @ J, float(np.linalg.norm(np.cross(d_theta, d_phi)))

    G, weight = patch(math.pi/3, math.pi/6, 2.0)
    print("metric:", np.round(G, 6).tolist())
    print("area weight:", round(weight, 6))
    for lower, upper in [(0, 18), (36, 54), (72, 90)]:
        share = (math.cos(math.radians(lower)) - math.cos(math.radians(upper))) / 2
        print((lower, upper), "fraction of the sphere:", round(share, 6))
    rng = np.random.default_rng(20261017)
    n, cap = 2000, math.radians(30)
    theta_uniform = rng.uniform(0, math.pi, n)
    height_uniform = rng.uniform(-1, 1, n)
    print("within 30 deg of the pole: theta-uniform", float(np.mean(theta_uniform < cap)),
          "height-uniform", float(np.mean(height_uniform > math.cos(cap))),
          "exact", round((1 - math.cos(cap)) / 2, 6))
    ''', 'At R = 2 and θ = π/3, G = diag(4, 3), so the area multiplier is √12 = 3.464102. An 18° band at the pole covers far less area than one at the equator. With 2000 samples, a uniform polar angle puts 0.1555 of its points in the 30° polar cap, close to the 1/6 its angle share predicts; a uniform height puts 0.074 there, close to the true area fraction 0.066987.')

add('paths', 'dg_paths.py', 'Separate chord, arc and fixed-time energy',
    'Between perpendicular unit directions, which path stays on the sphere, and how much longer is the long great-circle route?', r'''
    import math

    def route_values(radius, angle, duration):
        if radius <= 0 or duration <= 0 or not 0 <= angle <= math.pi:
            raise ValueError("Require R, T > 0 and a separation in [0, pi].")
        short = radius * angle
        long = radius * (2*math.pi - angle)
        chord = 2 * radius * math.sin(angle / 2)
        return short, long, chord, short**2 / (2*duration)

    short, long, chord, energy = route_values(1.0, math.pi/2, 2.0)
    print("short, long, chord:", *(round(x, 6) for x in (short, long, chord)))
    print("constant-speed energy over T=2:", round(energy, 6))
    print("chord midpoint norm:", round(math.hypot(0.5, 0.5), 6))
    print("antipodal distance:", round(route_values(1.0, math.pi, 1.0)[0], 6))
    ''', 'The chord is shorter because it leaves the constraint. Both great-circle routes are geodesics, but the long one does not minimize endpoint distance. At antipodes the shortest length is π and the joining direction is not unique.')

add('original', 'dg_project_normalize.py', 'Project, then normalize: one valid circle step',
    'Starting at (1, 0) with Euclidean gradient (1, 2), what does one projected step of size 0.1 return to?', r'''
    import math

    x = (1.0, 0.0)          # point on the unit circle
    gradient = (1.0, 2.0)   # Euclidean gradient at x

    dot = sum(a * b for a, b in zip(x, gradient))
    tangent_gradient = tuple(g - dot * xi for g, xi in zip(gradient, x))
    eta = 0.1
    candidate = tuple(xi - eta * gi for xi, gi in zip(x, tangent_gradient))
    norm = math.sqrt(sum(value * value for value in candidate))
    next_x = tuple(value / norm for value in candidate)   # retraction by normalization

    print(tangent_gradient)
    print(tuple(round(value, 3) for value in next_x))
    print(round(math.acos(0), 3))   # distance between orthogonal unit vectors
    ''', 'Removing the radial part leaves the tangent gradient (0, 2). One step of 0.1 against it, followed by normalization, returns to the circle at (0.981, −0.196). Perpendicular unit vectors are π/2 ≈ 1.571 apart along the circle.')

add('maps', 'dg_exp_log.py', 'Compare the exact sphere map with a retraction',
    'From x = (1, 0, 0) with tangent (0, 0.8, 0), how far do Exp and normalization travel?', r'''
    # Install once: python -m pip install numpy
    import math
    import numpy as np

    def sphere_exp(x, v):
        x, v = np.asarray(x, float), np.asarray(v, float)
        if abs(np.linalg.norm(x) - 1) > 1e-10 or abs(x @ v) > 1e-10:
            raise ValueError("Require a unit point and a tangent vector.")
        length = np.linalg.norm(v)
        return math.cos(length) * x + np.sinc(length / math.pi) * v

    def sphere_log(x, y):
        x, y = np.asarray(x, float), np.asarray(y, float)
        if max(abs(np.linalg.norm(x) - 1), abs(np.linalg.norm(y) - 1)) > 1e-10:
            raise ValueError("Use unit endpoints.")
        cross = np.cross(x, y)
        sine, cosine = np.linalg.norm(cross), float(x @ y)
        if cosine < 0 and sine < 1e-8:
            raise ValueError("The shortest logarithm is not unique at the antipode.")
        if sine == 0:
            return np.zeros(3)
        return math.atan2(sine, cosine) / sine * np.cross(cross, x)

    x, v = np.array([1.0, 0, 0]), np.array([0.0, 0.8, 0])
    y = sphere_exp(x, v)
    normalized = (x + v) / np.linalg.norm(x + v)
    print("Exp:", np.round(y, 6).tolist())
    print("Log(Exp):", np.round(sphere_log(x, y), 6).tolist())
    print("angles:", 0.8, round(math.atan(0.8), 6))
    print("both unit:", bool(np.isclose(np.linalg.norm(y), 1)), bool(np.isclose(np.linalg.norm(normalized), 1)))
    for t in (0.3, 0.1, 0.03):
        print("step", t, "angle gap", f"{t - math.atan(t):.3e}", "t^3/3", f"{t**3 / 3:.3e}")
    ''', 'Exp travels the full tangent length 0.8; normalization travels arctan 0.8 = 0.674741 in the same direction. Log undoes Exp because 0.8 < π. The gap t − arctan t tracks t³/3, so the normalizing retraction agrees with Exp to second order.')

add('connection', 'dg_polar_connection.py', 'A straight line with nonzero coordinate acceleration',
    'For the straight path (t, 1) at t = 1, how can r and ψ accelerate while the path stays straight?', r'''
    import math

    def polar_terms(time, height):
        if height <= 0:
            raise ValueError("This chart fixture uses height > 0.")
        r = math.hypot(time, height)
        dr, dpsi = time / r, -height / r**2
        ddr, ddpsi = height**2 / r**3, 2*height*time / r**4
        return (ddr, -r*dpsi*dpsi), (ddpsi, 2*dr*dpsi / r)

    radial, angular = polar_terms(1.0, 1.0)
    print("radial: r'', -r psi'^2 =", *(round(x, 6) for x in radial))
    print("angular: psi'', 2 r' psi'/r =", *(round(x, 6) for x in angular))
    print("covariant acceleration:", round(sum(radial), 12), round(sum(angular), 12))
    ''', 'The changing basis contributes exactly the opposite terms. Nonzero Christoffel symbols describe this coordinate system even though the plane has zero curvature.')

add('transport', 'dg_transport.py', 'Carry an arrow around a spherical triangle',
    'Carry (1, 0, 0) from N = (0, 0, 1) to P = (1, 0, 0), then Q = (0, 1, 0), then back to N. How has it turned?', r'''
    # Install once: python -m pip install numpy
    import math
    import numpy as np

    def transport(x, y, v):
        """Parallel transport of tangent v at x along the shorter great-circle arc to y."""
        x, y, v = map(lambda a: np.asarray(a, float), (x, y, v))
        if max(abs(np.linalg.norm(x) - 1), abs(np.linalg.norm(y) - 1)) > 1e-10:
            raise ValueError("Require unit endpoints.")
        if abs(x @ v) > 1e-10 or 1 + x @ y < 1e-6:
            raise ValueError("Require tangency and a resolved shorter route.")
        return v - (v @ y) / (1 + x @ y) * (x + y)

    N, P, Q = np.eye(3)[[2, 0, 1]]
    arrow = np.array([1.0, 0, 0])
    for x, y in [(N, P), (P, Q), (Q, N)]:
        arrow = transport(x, y, arrow)
        print(np.round(arrow, 6).tolist())
    turn = math.atan2(arrow[1], arrow[0])
    print("turn in degrees:", round(math.degrees(turn), 6))
    print("norm:", round(float(np.linalg.norm(arrow)), 6))
    via_q = transport(Q, P, transport(N, Q, np.array([1.0, 0, 0])))
    print("N to P directly:", np.round(transport(N, P, [1.0, 0, 0]), 6).tolist(), "via Q:", np.round(via_q, 6).tolist())
    ''', 'The arrow keeps unit length on every leg, yet returns to N turned by 90°. The same 90° separates the two arrivals at P: carried directly, the arrow ends as (0, 0, −1); carried via Q, as (0, −1, 0).')

add('excess', 'dg_triangle_excess.py', 'Angle excess, holonomy and a triangulated sphere',
    'For the wedge loop and for the octahedral triangulation, do the angle excess, the transport turn and the total curvature agree?', r'''
    # Install once: python -m pip install numpy
    import math
    import numpy as np

    def angles(p, q, s):
        def at(u, v, w):
            t1, t2 = v - (u @ v) * u, w - (u @ w) * u
            return math.acos(float(np.clip(t1 @ t2 / np.linalg.norm(t1) / np.linalg.norm(t2), -1, 1)))
        return at(p, q, s), at(q, s, p), at(s, p, q)

    def area(p, q, s):
        """Van Oosterom-Strackee solid angle: an area computed without using the angles."""
        return 2 * math.atan2(abs(float(p @ np.cross(q, s))), 1 + p @ q + q @ s + s @ p)

    def transport(x, y, v):
        return v - (v @ y) / (1 + x @ y) * (x + y)

    N = np.array([0.0, 0, 1])
    for wedge in (30, 135):
        P = np.array([1.0, 0, 0])
        Q = np.array([math.cos(math.radians(wedge)), math.sin(math.radians(wedge)), 0])
        arrow = np.array([1.0, 0, 0])
        for x, y in [(N, P), (P, Q), (Q, N)]:
            arrow = transport(x, y, arrow)
        turn = math.degrees(math.atan2(arrow[1], arrow[0]))
        excess = math.degrees(sum(angles(N, P, Q)) - math.pi)
        print(f"wedge {wedge}: turn {turn:.6f}, excess {excess:.6f}, area {math.degrees(area(N, P, Q)):.6f} (degrees)")
    vertices = np.array([[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], float)
    faces = [(i, j, k) for i in (0, 1) for j in (2, 3) for k in (4, 5)]
    total = sum(sum(angles(*vertices[list(face)])) - math.pi for face in faces)
    print("octahedron faces:", len(faces), "total excess:", round(total, 6), "4*pi:", round(4 * math.pi, 6))
    print("V - E + F =", 6 - 12 + 8)
    ''', 'For each wedge the loop turn, the angle excess and the area (on the unit sphere, K = 1) are one number. Summing the excess over the eight octant faces gives 4π = 2π·χ, with χ = V − E + F = 2.')

add('curvature', 'dg_curvature.py', 'Compute connection and curvature from a metric',
    'Can nonzero connection coefficients coexist with zero curvature?', r'''
    # Install once: python -m pip install sympy
    import sympy as s

    q1, q2, R, ell = s.symbols("q1 q2 R ell", positive=True)
    def curvature_from_metric(w):
        """Metric (dq1)^2 + w(q1)^2 (dq2)^2: Christoffel symbols, then Gaussian curvature."""
        q = [q1, q2]
        G, inverse = s.diag(1, w*w), s.diag(1, 1/(w*w))
        gamma = [[[s.simplify(sum(inverse[k, m]*(s.diff(G[m, j], q[i])
                   + s.diff(G[m, i], q[j]) - s.diff(G[i, j], q[m]))
                   for m in range(2))/2) for j in range(2)] for i in range(2)] for k in range(2)]
        numerator = s.diff(gamma[0][1][1], q1) - s.diff(gamma[0][0][1], q2)
        numerator += sum(gamma[m][1][1]*gamma[0][0][m] - gamma[m][0][1]*gamma[0][1][m] for m in range(2))
        return gamma[0][1][1], s.simplify(numerator/(w*w))

    for name, w in [("plane", q1), ("cylinder", R),
                    ("sphere", R*s.sin(q1/R)), ("hyperbolic", ell*s.exp(q1/ell))]:
        connection, K = curvature_from_metric(w)
        print(name, "Gamma^1_22 =", connection, "K =", K)
    ''', 'The program builds the coefficients from the metric before forming curvature. The polar plane has Γ¹₂₂ = −q¹ yet K = 0; the sphere has K = 1/R² and the hyperbolic chart K = −1/ℓ².')

add('means', 'dg_means.py', 'A mean depends on the loss and the geometry',
    'For directions 0°, 0° and 90°, does averaging coordinates and renormalizing equal minimizing squared angular distances?', r'''
    import math

    angles = [0.0, 0.0, math.pi/2]
    extrinsic = math.atan2(sum(math.sin(a) for a in angles), sum(math.cos(a) for a in angles))
    intrinsic = sum(angles) / len(angles)   # this data lies in one short arc
    def angular_loss(mean, data):
        return sum(math.atan2(math.sin(a - mean), math.cos(a - mean))**2 for a in data)

    print("extrinsic / intrinsic degrees:", round(math.degrees(extrinsic), 6), round(math.degrees(intrinsic), 6))
    print("angular losses:", round(angular_loss(extrinsic, angles), 6), round(angular_loss(intrinsic, angles), 6))
    antipodal = [0.0, math.pi]
    print("antipodal midpoint losses:", round(angular_loss(math.pi/2, antipodal), 6),
          round(angular_loss(-math.pi/2, antipodal), 6))
    ''', 'The extrinsic mean minimizes summed squared chord distances when the resultant is nonzero; the intrinsic mean minimizes squared angular distances. The antipodal pair has two intrinsic minimizers, while its extrinsic resultant is zero.')

add('spd', 'dg_spd_paths.py', 'Use matrix functions for covariance paths',
    'Between two covariance matrices, how do the arithmetic, log-Euclidean and affine-invariant midpoints differ?', r'''
    # Install once: python -m pip install numpy
    import math
    import numpy as np

    def spd_function(A, f, positive=True):
        """Apply a scalar function to the eigenvalues of a symmetric matrix.

        sqrt, log and powers need positive eigenvalues; exp accepts any symmetric matrix,
        which is what the log-Euclidean average of two matrix logarithms is.
        """
        A = np.asarray(A, float)
        if A.ndim != 2 or A.shape[0] != A.shape[1] or not np.allclose(A, A.T, atol=1e-12):
            raise ValueError("Require a symmetric square matrix.")
        values, U = np.linalg.eigh(A)
        if positive and values.min() <= 0:
            raise ValueError("Require positive eigenvalues.")
        return (U * f(values)) @ U.T

    def affine_path(S1, S2, t):
        root, inverse_root = spd_function(S1, np.sqrt), spd_function(S1, lambda w: 1/np.sqrt(w))
        return root @ spd_function(inverse_root @ S2 @ inverse_root, lambda w: w**t) @ root

    def log_euclidean_path(S1, S2, t):
        return spd_function((1 - t)*spd_function(S1, np.log) + t*spd_function(S2, np.log), np.exp, positive=False)

    S1, S2 = np.diag([1.0, 4.0]), np.diag([4.0, 1.0])
    print("diagonal pair midpoints, arithmetic / affine:", np.diag((S1 + S2)/2).tolist(),
          np.round(np.diag(affine_path(S1, S2, 0.5)), 6).tolist())
    print("determinants: endpoints", np.linalg.det(S1).round(6), "arithmetic midpoint", np.linalg.det((S1 + S2)/2).round(6))
    c, s = math.cos(math.radians(60)), math.sin(math.radians(60))
    turn = np.array([[c, -s], [s, c]])
    T1 = np.diag([2.0, 0.5]); T2 = turn @ T1 @ turn.T
    for name, M in [("arithmetic", (T1 + T2)/2), ("log-Euclidean", log_euclidean_path(T1, T2, 0.5)),
                    ("affine", affine_path(T1, T2, 0.5))]:
        print(f"{name:13s} midpoint det {np.linalg.det(M):.6f}", np.round(M, 6).tolist())
    gap = np.linalg.norm(log_euclidean_path(T1, T2, 0.5) - affine_path(T1, T2, 0.5))
    print("log-Euclidean vs affine midpoint gap:", round(float(gap), 6))
    ''', 'For the commuting diagonal pair the arithmetic midpoint swells the determinant from 4 to 6.25, while the affine midpoint keeps it. For the rotated pair, both endpoints have determinant 1: the arithmetic midpoint swells to 1.421875, and the log-Euclidean and affine midpoints keep determinant 1 but differ by 0.057956.')

add('fisher', 'dg_fisher.py', 'Flatten the Bernoulli Fisher metric',
    'If the Fisher coefficient grows without bound near p = 0, must that boundary be infinitely far away?', r'''
    import math

    def fisher_coordinate(p):
        if not 0 < p < 1:
            raise ValueError("The regular Bernoulli manifold has 0 < p < 1.")
        return 2 * math.asin(math.sqrt(p))

    print("Fisher information at p=0.2:", round(1 / (0.2 * 0.8), 6))
    for p in [0.01, 0.2, 0.5]:
        u = fisher_coordinate(p)
        print(p, "u =", round(u, 6), "distance to the p -> 0 limit =", round(u, 6))
    print("distance 0.2 to 0.8:", round(fisher_coordinate(0.8) - fisher_coordinate(0.2), 6))
    print("half-plane vertical distance y=1 to y=4:", round(math.log(4), 6))
    ''', 'The coordinate u = 2 arcsin √p makes the line element du². Its whole interval is (0, π), so the omitted endpoints are a finite distance away. The half-plane value belongs to a different metric, (dx² + dy²)/y².')

add('laplacian', 'dg_laplacian.py', 'Combine the gradient with metric volume',
    'What does the sphere’s Laplace–Beltrami operator do to the height function cos θ?', r'''
    # Install once: python -m pip install sympy
    import sympy as s

    theta, phi, R = s.symbols("theta phi R", positive=True)
    G_inverse = s.diag(1/R**2, 1/(R**2*s.sin(theta)**2))
    volume = R**2*s.sin(theta)   # chart 0 < theta < pi
    coordinates = [theta, phi]
    def laplacian(f):
        gradient = G_inverse * s.Matrix([s.diff(f, c) for c in coordinates])
        return s.simplify(sum(s.diff(volume*gradient[i], coordinates[i]) for i in range(2)) / volume)

    print("Delta(cos theta):", laplacian(s.cos(theta)))
    print("Delta(constant):", laplacian(s.Integer(1)))
    ''', 'With Δ = div grad the height function has eigenvalue −2/R²; spectral contexts often use −Δ instead. The chart has coordinate singularities at the poles, but this smooth function and its result extend across them.')

add('optimize', 'dg_rayleigh.py', 'A complete constrained optimization with an independent reference',
    'Can a decreasing, valid sphere iteration locate the smallest Rayleigh value, and can stationarity alone certify it?', r'''
    # Install once: python -m pip install numpy
    import numpy as np

    def minimize_rayleigh(H, initial, tolerance=1e-8, limit=500):
        H, x = np.asarray(H, float), np.asarray(initial, float).copy()
        if H.ndim != 2 or H.shape != (x.size, x.size) or x.ndim != 1:
            raise ValueError("Check the matrix/vector shapes.")
        if not np.isfinite(H).all() or not np.isfinite(x).all() or not np.allclose(H, H.T):
            raise ValueError("Use finite data and a symmetric matrix.")
        if np.linalg.norm(x) == 0 or tolerance <= 0 or not 1 <= limit <= 10000:
            raise ValueError("Use a nonzero initial vector and positive work/tolerance.")
        x /= np.linalg.norm(x)
        history = []
        for iteration in range(limit):
            value = float(x @ H @ x)
            gradient = 2*(H @ x - value*x)
            size = float(np.linalg.norm(gradient))
            history.append((value, size))
            if size <= tolerance:
                return x, "stationary", history
            step = 1.0
            for trial in range(50):                      # Armijo backtracking
                candidate = x - step*gradient
                candidate /= np.linalg.norm(candidate)    # normalizing retraction
                if float(candidate @ H @ candidate) <= value - 1e-4*step*size**2:
                    x = candidate
                    break
                step *= 0.5
            else:
                return x, "line-search limit", history
        return x, "iteration limit", history

    H = np.diag([1.0, 3.0, 6.0])
    x, status, history = minimize_rayleigh(H, [1.0, 1.0, 1.0])
    print("status:", status)
    print("value / eigenvalue reference:", round(float(x @ H @ x), 8), round(float(np.linalg.eigvalsh(H)[0]), 8))
    print("unit / monotone:", abs(np.linalg.norm(x) - 1) < 1e-12,
          all(b[0] <= a[0] + 1e-12 for a, b in zip(history, history[1:])))
    print("gradient norm:", format(history[-1][1], ".3e"))
    print("feasibility residual:", format(abs(float(np.linalg.norm(x)) - 1), ".3e"))
    maximum, maximum_status, _ = minimize_rayleigh(H, [0.0, 0.0, 1.0])
    print("maximum start:", maximum_status, float(maximum @ H @ maximum))
    U = np.array([[0.6, -0.8, 0.0], [0.8, 0.6, 0.0], [0.0, 0.0, 1.0]])
    changed = U @ np.diag([2.0, 5.0, 9.0]) @ U.T
    answer, changed_status, changed_history = minimize_rayleigh(changed, [1.0, 2.0, 3.0])
    print("changed task:", changed_status, round(float(answer @ changed @ answer), 8))
    print("changed gradient norm:", format(changed_history[-1][1], ".3e"))
    ''', 'The first and changed fixtures reach values 1 and 2, checked against independent eigenvalues. The changed run stops with "line-search limit": the decrease it still asks for is below floating-point resolution near the minimum, an honest status rather than a failure to relabel. A maximum eigenvector also has zero gradient and reports stationary at value 6.')

add('steps', 'dg_step_size.py', 'Why a fixed step overshoots on the sphere',
    'With a fixed step and no backtracking, does descent on xᵀHx, H = diag(1, 2, 4), settle for step 0.1 and for step 0.4?', r'''
    # Install once: python -m pip install numpy
    import numpy as np

    H = np.diag([1.0, 2.0, 4.0])
    start = np.ones(3) / np.sqrt(3)

    def fixed_step(step, iterations=200, tolerance=1e-6):
        x = start.copy()
        zs = [x[2]]
        for k in range(iterations):
            value = float(x @ H @ x)
            gradient = 2*(H @ x - value*x)
            if np.linalg.norm(gradient) <= tolerance:
                return "stationary", k, value, zs
            x = x - step*gradient
            x /= np.linalg.norm(x)
            zs.append(x[2])
        return "not stationary", iterations, float(x @ H @ x), zs

    print("curvatures at the minimum along e2, e3:", 2*(2 - 1), 2*(4 - 1))
    for step in (0.1, 0.4):
        status, k, value, zs = fixed_step(step)
        print(f"step {step}: {status} after {k} steps, value {value:.6f}, z: "
              + ", ".join(f"{z:.6f}" for z in zs[:5]) + f", ..., |z| last {abs(zs[-1]):.6f}")
        print(f"  z-error factor 1 - 6*step = {1 - 6*step:.1f}")

    def armijo(first_step, tolerance=1e-6, limit=500):
        x = start.copy()
        for k in range(limit):
            value = float(x @ H @ x)
            gradient = 2*(H @ x - value*x)
            size = float(np.linalg.norm(gradient))
            if size <= tolerance:
                return "stationary", k, value
            step = first_step
            for _ in range(50):
                candidate = x - step*gradient
                candidate /= np.linalg.norm(candidate)
                if float(candidate @ H @ candidate) <= value - 1e-4*step*size**2:
                    x = candidate
                    break
                step *= 0.5
            else:
                return "line-search limit", k, value
        return "iteration limit", limit, float(x @ H @ x)

    status, k, value = armijo(1.0)
    print(f"backtracking from first step 1: {status} after {k} iterations, value {value:.6f}")
    ''', 'At the minimum the objective’s curvature along e₃ is 6 (along e₂, 2), so the linearized z-error is multiplied by 1 − 6t each step. At t = 0.1 that factor is 0.4 and the run settles after 66 steps; at t = 0.4 it is −1.4, the steps overshoot, and the run locks into a 2-cycle at value 1.25. Backtracking from a first step of 1 shortens exactly the overshooting steps and is stationary after 23 iterations.')

add('stiefel', 'dg_stiefel.py', 'One step on the Stiefel manifold St(3, 2)',
    'For f(X) = tr(XᵀHX) on orthonormal 3×2 matrices, what is the Riemannian gradient, and do retractions keep XᵀX = I?', r'''
    # Install once: python -m pip install numpy
    import numpy as np

    H = np.diag([1.0, 2.0, 4.0])
    def sym(A):
        return (A + A.T) / 2
    def qr_retraction(Y):
        Q, R = np.linalg.qr(Y)
        return Q * np.sign(np.diag(R))   # choose the factor with a positive diagonal R

    X = qr_retraction(np.array([[1.0, 0], [1, 1], [1, 0]]))
    Z = 2 * H @ X                              # Euclidean gradient of tr(X^T H X)
    gradient = Z - X @ sym(X.T @ Z)            # projection onto the tangent space
    print("f(X):", round(float(np.trace(X.T @ H @ X)), 6))
    print("gradient:", np.round(gradient, 6).tolist())
    print("tangent check ||X^T V + V^T X||:", round(float(np.linalg.norm(X.T @ gradient + gradient.T @ X)), 12))
    step = X - 0.1 * gradient
    U, _, Vt = np.linalg.svd(step, full_matrices=False)
    for name, Y in [("QR", qr_retraction(step)), ("polar", U @ Vt)]:
        print(name, "retraction: f", round(float(np.trace(Y.T @ H @ Y)), 6),
              "residual", f"{np.linalg.norm(Y.T @ Y - np.eye(2)):.1e}")
    print("minimum tr(X^T H X) = 1 + 2 =", 3.0)
    ''', 'With one column, St(3, 1) is the sphere and this projection reduces to I − xxᵀ. Here one step of 0.1 lowers f from 4.5 to 3.674312 under either retraction, and both keep XᵀX = I to rounding error.')

add('library', 'dg_library_routes.py', 'The same problems through Pymanopt and geoopt',
    'Do the library routes reproduce the sphere minimum, the Stiefel minimum and a Poincaré-disk distance computed by hand?', r'''
    # Install once: python -m pip install numpy pymanopt torch geoopt
    import math
    import numpy as np
    import pymanopt
    from pymanopt.manifolds import Sphere, Stiefel
    from pymanopt.optimizers import SteepestDescent
    import torch
    import geoopt

    H = np.diag([1.0, 2.0, 4.0])
    for manifold, start in [(Sphere(3), np.ones(3) / np.sqrt(3)),
                            (Stiefel(3, 2), np.linalg.qr(np.array([[1.0, 0], [1, 1], [1, 0]]))[0])]:
        @pymanopt.function.numpy(manifold)
        def cost(point):
            return np.trace(np.atleast_2d(point.T @ H @ point))
        @pymanopt.function.numpy(manifold)
        def euclidean_gradient(point):
            return 2 * H @ point
        problem = pymanopt.Problem(manifold, cost, euclidean_gradient=euclidean_gradient)
        result = SteepestDescent(verbosity=0).run(problem, initial_point=start)
        print(type(manifold).__name__, "minimum:", round(float(result.cost), 9))
    print("eigenvalue references:", np.linalg.eigvalsh(H)[:2].tolist())

    def poincare_distance(p, q):
        p, q = np.asarray(p, float), np.asarray(q, float)
        return math.acosh(1 + 2*float((p - q) @ (p - q)) / ((1 - p @ p) * (1 - q @ q)))
    ball = geoopt.PoincareBall(c=1.0)
    p, q = (0.5, 0.0), (0.0, 0.5)
    library = float(ball.dist(torch.tensor(p, dtype=torch.float64), torch.tensor(q, dtype=torch.float64)))
    print("Poincare distance by hand / geoopt:", round(poincare_distance(p, q), 6), round(library, 6))
    print("centre to r=0.9:", round(2 * math.atanh(0.9), 6))
    print("versions:", "pymanopt", pymanopt.__version__, "geoopt", geoopt.__version__, "numpy", np.__version__)
    ''', 'Pymanopt supplies the tangent projection, retraction and line search: it reaches the sphere minimum 1 and the Stiefel minimum 1 + 2 = 3, matching the eigenvalues. geoopt’s PoincareBall distance agrees with the hand formula. A library call computes the geometry you declare; choosing the right manifold and metric is still your modelling decision.')

TARGET.write_text('// Complete programs executed by scripts/build-differential-geometry-reading-examples.py.\n'
                  '// Do not edit by hand; rebuild to change a program or its output.\n'
                  'export const differentialGeometryReadingExamples = '
                  + json.dumps(examples, ensure_ascii=False, indent=2) + ';\n', encoding='utf-8')
print(f'wrote {len(examples)} programs to {TARGET.relative_to(ROOT)}')
