// Complete programs executed by scripts/build-differential-geometry-reading-examples.py.
// Do not edit by hand; rebuild to change a program or its output.
export const differentialGeometryReadingExamples = [
  {
    "id": "charts",
    "file": "dg_charts.py",
    "title": "One circle point, two chart labels",
    "question": "At 225°, do the labels −135° and 225° describe different points?",
    "code": "import math\n\ndef labels(degrees):\n    \"\"\"Return (phi_minus, phi_plus); a label is None where its chart excludes the point.\"\"\"\n    if not 0 <= degrees <= 360:\n        raise ValueError(\"Use an angle in [0, 360].\")\n    phi_minus = None if degrees == 180 else ((degrees + 180) % 360 - 180)\n    phi_plus = None if degrees in (0, 360) else degrees\n    return phi_minus, phi_plus\n\nfor degrees in [0, 135, 180, 225, 360]:\n    print(degrees, labels(degrees))\na, b = (math.radians(value) for value in labels(225))\nprint(\"same point:\", math.dist((math.cos(a), math.sin(a)),\n                              (math.cos(b), math.sin(b))) < 1e-12)",
    "expected": "0 (0, None)\n135 (135, 135)\n180 (None, 180)\n225 (-135, 225)\n360 (0, None)\nsame point: True",
    "explanation": "Each chart excludes one point so that its label can vary continuously over an open interval. The point stays valid when one label is unavailable: the other chart covers it.",
    "language": "python"
  },
  {
    "id": "metric",
    "file": "dg_metric_gradient.py",
    "title": "Turn a differential into the metric gradient",
    "question": "For x = u + v, y = v and f = 2x − y, why are the differential components (2, 1) but the gradient components (3, −1)?",
    "code": "# Install once: python -m pip install numpy\nimport numpy as np\n\ndef metric_gradient(shear, cost):\n    \"\"\"Coordinates x = u + shear*v, y = v; physical metric dx^2 + cost^2 dy^2; f = 2x - y.\"\"\"\n    if not np.isfinite([shear, cost]).all() or cost <= 0:\n        raise ValueError(\"Use a finite shear and a positive cost.\")\n    J = np.array([[1.0, shear], [0.0, 1.0]])      # physical velocity = J @ coordinate velocity\n    B = np.diag([1.0, cost**2])                    # physical metric\n    G = J.T @ B @ J                                # coordinate metric\n    omega = J.T @ np.array([2.0, -1.0])            # differential components\n    xi = np.linalg.solve(G, omega)                 # gradient components: G xi = omega\n    return G, omega, xi, J @ xi\n\nG, omega, xi, world = metric_gradient(1.0, 1.0)\nprint(\"metric G:\", G.tolist())\nprint(\"differential omega:\", omega.tolist())\nprint(\"gradient xi:\", xi.tolist())\nprint(\"physical gradient:\", world.tolist())\nv = np.array([1.0, 2.0])\nprint(\"df(v) and <xi, v>_G:\", float(omega @ v), float(xi @ G @ v))\nprint(\"cost 1.5, physical gradient:\", np.round(metric_gradient(1.0, 1.5)[3], 6).tolist())",
    "expected": "metric G: [[1.0, 1.0], [1.0, 2.0]]\ndifferential omega: [2.0, 1.0]\ngradient xi: [3.0, -1.0]\nphysical gradient: [2.0, -1.0]\ndf(v) and <xi, v>_G: 4.0 4.0\ncost 1.5, physical gradient: [2.0, -0.444444]",
    "explanation": "G turns a tangent vector into its metric pairing, so solving Gξ = ω preserves every directional derivative. Relabeling the coordinates leaves the physical gradient (2, −1); making y-motion cost 1.5 times as much changes it to (2, −0.444444).",
    "language": "python"
  },
  {
    "id": "area",
    "file": "dg_sphere_area.py",
    "title": "Measure a sphere patch, its bands and a uniform sample",
    "question": "Do bands of equal polar-angle width cover equal areas, and does a uniform polar angle give a uniform surface sample?",
    "code": "# Install once: python -m pip install numpy\nimport math\nimport numpy as np\n\ndef patch(theta, phi, radius):\n    if radius <= 0 or not 0 < theta < math.pi:\n        raise ValueError(\"Use R > 0 and a chart away from the poles.\")\n    d_theta = radius * np.array([math.cos(theta)*math.cos(phi),\n                                 math.cos(theta)*math.sin(phi), -math.sin(theta)])\n    d_phi = radius * np.array([-math.sin(theta)*math.sin(phi),\n                               math.sin(theta)*math.cos(phi), 0.0])\n    J = np.column_stack([d_theta, d_phi])\n    return J.T @ J, float(np.linalg.norm(np.cross(d_theta, d_phi)))\n\nG, weight = patch(math.pi/3, math.pi/6, 2.0)\nprint(\"metric:\", np.round(G, 6).tolist())\nprint(\"area weight:\", round(weight, 6))\nfor lower, upper in [(0, 18), (36, 54), (72, 90)]:\n    share = (math.cos(math.radians(lower)) - math.cos(math.radians(upper))) / 2\n    print((lower, upper), \"fraction of the sphere:\", round(share, 6))\nrng = np.random.default_rng(20261017)\nn, cap = 2000, math.radians(30)\ntheta_uniform = rng.uniform(0, math.pi, n)\nheight_uniform = rng.uniform(-1, 1, n)\nprint(\"within 30 deg of the pole: theta-uniform\", float(np.mean(theta_uniform < cap)),\n      \"height-uniform\", float(np.mean(height_uniform > math.cos(cap))),\n      \"exact\", round((1 - math.cos(cap)) / 2, 6))",
    "expected": "metric: [[4.0, -0.0], [-0.0, 3.0]]\narea weight: 3.464102\n(0, 18) fraction of the sphere: 0.024472\n(36, 54) fraction of the sphere: 0.110616\n(72, 90) fraction of the sphere: 0.154508\nwithin 30 deg of the pole: theta-uniform 0.1555 height-uniform 0.074 exact 0.066987",
    "explanation": "At R = 2 and θ = π/3, G = diag(4, 3), so the area multiplier is √12 = 3.464102. An 18° band at the pole covers far less area than one at the equator. With 2000 samples, a uniform polar angle puts 0.1555 of its points in the 30° polar cap, close to the 1/6 its angle share predicts; a uniform height puts 0.074 there, close to the true area fraction 0.066987.",
    "language": "python"
  },
  {
    "id": "paths",
    "file": "dg_paths.py",
    "title": "Separate chord, arc and fixed-time energy",
    "question": "Between perpendicular unit directions, which path stays on the sphere, and how much longer is the long great-circle route?",
    "code": "import math\n\ndef route_values(radius, angle, duration):\n    if radius <= 0 or duration <= 0 or not 0 <= angle <= math.pi:\n        raise ValueError(\"Require R, T > 0 and a separation in [0, pi].\")\n    short = radius * angle\n    long = radius * (2*math.pi - angle)\n    chord = 2 * radius * math.sin(angle / 2)\n    return short, long, chord, short**2 / (2*duration)\n\nshort, long, chord, energy = route_values(1.0, math.pi/2, 2.0)\nprint(\"short, long, chord:\", *(round(x, 6) for x in (short, long, chord)))\nprint(\"constant-speed energy over T=2:\", round(energy, 6))\nprint(\"chord midpoint norm:\", round(math.hypot(0.5, 0.5), 6))\nprint(\"antipodal distance:\", round(route_values(1.0, math.pi, 1.0)[0], 6))",
    "expected": "short, long, chord: 1.570796 4.712389 1.414214\nconstant-speed energy over T=2: 0.61685\nchord midpoint norm: 0.707107\nantipodal distance: 3.141593",
    "explanation": "The chord is shorter because it leaves the constraint. Both great-circle routes are geodesics, but the long one does not minimize endpoint distance. At antipodes the shortest length is π and the joining direction is not unique.",
    "language": "python"
  },
  {
    "id": "original",
    "file": "dg_project_normalize.py",
    "title": "Project, then normalize: one valid circle step",
    "question": "Starting at (1, 0) with Euclidean gradient (1, 2), what does one projected step of size 0.1 return to?",
    "code": "import math\n\nx = (1.0, 0.0)          # point on the unit circle\ngradient = (1.0, 2.0)   # Euclidean gradient at x\n\ndot = sum(a * b for a, b in zip(x, gradient))\ntangent_gradient = tuple(g - dot * xi for g, xi in zip(gradient, x))\neta = 0.1\ncandidate = tuple(xi - eta * gi for xi, gi in zip(x, tangent_gradient))\nnorm = math.sqrt(sum(value * value for value in candidate))\nnext_x = tuple(value / norm for value in candidate)   # retraction by normalization\n\nprint(tangent_gradient)\nprint(tuple(round(value, 3) for value in next_x))\nprint(round(math.acos(0), 3))   # distance between orthogonal unit vectors",
    "expected": "(0.0, 2.0)\n(0.981, -0.196)\n1.571",
    "explanation": "Removing the radial part leaves the tangent gradient (0, 2). One step of 0.1 against it, followed by normalization, returns to the circle at (0.981, −0.196). Perpendicular unit vectors are π/2 ≈ 1.571 apart along the circle.",
    "language": "python"
  },
  {
    "id": "maps",
    "file": "dg_exp_log.py",
    "title": "Compare the exact sphere map with a retraction",
    "question": "From x = (1, 0, 0) with tangent (0, 0.8, 0), how far do Exp and normalization travel?",
    "code": "# Install once: python -m pip install numpy\nimport math\nimport numpy as np\n\ndef sphere_exp(x, v):\n    x, v = np.asarray(x, float), np.asarray(v, float)\n    if abs(np.linalg.norm(x) - 1) > 1e-10 or abs(x @ v) > 1e-10:\n        raise ValueError(\"Require a unit point and a tangent vector.\")\n    length = np.linalg.norm(v)\n    return math.cos(length) * x + np.sinc(length / math.pi) * v\n\ndef sphere_log(x, y):\n    x, y = np.asarray(x, float), np.asarray(y, float)\n    if max(abs(np.linalg.norm(x) - 1), abs(np.linalg.norm(y) - 1)) > 1e-10:\n        raise ValueError(\"Use unit endpoints.\")\n    cross = np.cross(x, y)\n    sine, cosine = np.linalg.norm(cross), float(x @ y)\n    if cosine < 0 and sine < 1e-8:\n        raise ValueError(\"The shortest logarithm is not unique at the antipode.\")\n    if sine == 0:\n        return np.zeros(3)\n    return math.atan2(sine, cosine) / sine * np.cross(cross, x)\n\nx, v = np.array([1.0, 0, 0]), np.array([0.0, 0.8, 0])\ny = sphere_exp(x, v)\nnormalized = (x + v) / np.linalg.norm(x + v)\nprint(\"Exp:\", np.round(y, 6).tolist())\nprint(\"Log(Exp):\", np.round(sphere_log(x, y), 6).tolist())\nprint(\"angles:\", 0.8, round(math.atan(0.8), 6))\nprint(\"both unit:\", bool(np.isclose(np.linalg.norm(y), 1)), bool(np.isclose(np.linalg.norm(normalized), 1)))\nfor t in (0.3, 0.1, 0.03):\n    print(\"step\", t, \"angle gap\", f\"{t - math.atan(t):.3e}\", \"t^3/3\", f\"{t**3 / 3:.3e}\")",
    "expected": "Exp: [0.696707, 0.717356, 0.0]\nLog(Exp): [0.0, 0.8, 0.0]\nangles: 0.8 0.674741\nboth unit: True True\nstep 0.3 angle gap 8.543e-03 t^3/3 9.000e-03\nstep 0.1 angle gap 3.313e-04 t^3/3 3.333e-04\nstep 0.03 angle gap 8.995e-06 t^3/3 9.000e-06",
    "explanation": "Exp travels the full tangent length 0.8; normalization travels arctan 0.8 = 0.674741 in the same direction. Log undoes Exp because 0.8 < π. The gap t − arctan t tracks t³/3, so the normalizing retraction agrees with Exp to second order.",
    "language": "python"
  },
  {
    "id": "connection",
    "file": "dg_polar_connection.py",
    "title": "A straight line with nonzero coordinate acceleration",
    "question": "For the straight path (t, 1) at t = 1, how can r and ψ accelerate while the path stays straight?",
    "code": "import math\n\ndef polar_terms(time, height):\n    if height <= 0:\n        raise ValueError(\"This chart fixture uses height > 0.\")\n    r = math.hypot(time, height)\n    dr, dpsi = time / r, -height / r**2\n    ddr, ddpsi = height**2 / r**3, 2*height*time / r**4\n    return (ddr, -r*dpsi*dpsi), (ddpsi, 2*dr*dpsi / r)\n\nradial, angular = polar_terms(1.0, 1.0)\nprint(\"radial: r'', -r psi'^2 =\", *(round(x, 6) for x in radial))\nprint(\"angular: psi'', 2 r' psi'/r =\", *(round(x, 6) for x in angular))\nprint(\"covariant acceleration:\", round(sum(radial), 12), round(sum(angular), 12))",
    "expected": "radial: r'', -r psi'^2 = 0.353553 -0.353553\nangular: psi'', 2 r' psi'/r = 0.5 -0.5\ncovariant acceleration: 0.0 0.0",
    "explanation": "The changing basis contributes exactly the opposite terms. Nonzero Christoffel symbols describe this coordinate system even though the plane has zero curvature.",
    "language": "python"
  },
  {
    "id": "transport",
    "file": "dg_transport.py",
    "title": "Carry an arrow around a spherical triangle",
    "question": "Carry (1, 0, 0) from N = (0, 0, 1) to P = (1, 0, 0), then Q = (0, 1, 0), then back to N. How has it turned?",
    "code": "# Install once: python -m pip install numpy\nimport math\nimport numpy as np\n\ndef transport(x, y, v):\n    \"\"\"Parallel transport of tangent v at x along the shorter great-circle arc to y.\"\"\"\n    x, y, v = map(lambda a: np.asarray(a, float), (x, y, v))\n    if max(abs(np.linalg.norm(x) - 1), abs(np.linalg.norm(y) - 1)) > 1e-10:\n        raise ValueError(\"Require unit endpoints.\")\n    if abs(x @ v) > 1e-10 or 1 + x @ y < 1e-6:\n        raise ValueError(\"Require tangency and a resolved shorter route.\")\n    return v - (v @ y) / (1 + x @ y) * (x + y)\n\nN, P, Q = np.eye(3)[[2, 0, 1]]\narrow = np.array([1.0, 0, 0])\nfor x, y in [(N, P), (P, Q), (Q, N)]:\n    arrow = transport(x, y, arrow)\n    print(np.round(arrow, 6).tolist())\nturn = math.atan2(arrow[1], arrow[0])\nprint(\"turn in degrees:\", round(math.degrees(turn), 6))\nprint(\"norm:\", round(float(np.linalg.norm(arrow)), 6))\nvia_q = transport(Q, P, transport(N, Q, np.array([1.0, 0, 0])))\nprint(\"N to P directly:\", np.round(transport(N, P, [1.0, 0, 0]), 6).tolist(), \"via Q:\", np.round(via_q, 6).tolist())",
    "expected": "[0.0, 0.0, -1.0]\n[0.0, 0.0, -1.0]\n[0.0, 1.0, 0.0]\nturn in degrees: 90.0\nnorm: 1.0\nN to P directly: [0.0, 0.0, -1.0] via Q: [0.0, -1.0, 0.0]",
    "explanation": "The arrow keeps unit length on every leg, yet returns to N turned by 90°. The same 90° separates the two arrivals at P: carried directly, the arrow ends as (0, 0, −1); carried via Q, as (0, −1, 0).",
    "language": "python"
  },
  {
    "id": "excess",
    "file": "dg_triangle_excess.py",
    "title": "Angle excess, holonomy and a triangulated sphere",
    "question": "For the wedge loop and for the octahedral triangulation, do the angle excess, the transport turn and the total curvature agree?",
    "code": "# Install once: python -m pip install numpy\nimport math\nimport numpy as np\n\ndef angles(p, q, s):\n    def at(u, v, w):\n        t1, t2 = v - (u @ v) * u, w - (u @ w) * u\n        return math.acos(float(np.clip(t1 @ t2 / np.linalg.norm(t1) / np.linalg.norm(t2), -1, 1)))\n    return at(p, q, s), at(q, s, p), at(s, p, q)\n\ndef area(p, q, s):\n    \"\"\"Van Oosterom-Strackee solid angle: an area computed without using the angles.\"\"\"\n    return 2 * math.atan2(abs(float(p @ np.cross(q, s))), 1 + p @ q + q @ s + s @ p)\n\ndef transport(x, y, v):\n    return v - (v @ y) / (1 + x @ y) * (x + y)\n\nN = np.array([0.0, 0, 1])\nfor wedge in (30, 135):\n    P = np.array([1.0, 0, 0])\n    Q = np.array([math.cos(math.radians(wedge)), math.sin(math.radians(wedge)), 0])\n    arrow = np.array([1.0, 0, 0])\n    for x, y in [(N, P), (P, Q), (Q, N)]:\n        arrow = transport(x, y, arrow)\n    turn = math.degrees(math.atan2(arrow[1], arrow[0]))\n    excess = math.degrees(sum(angles(N, P, Q)) - math.pi)\n    print(f\"wedge {wedge}: turn {turn:.6f}, excess {excess:.6f}, area {math.degrees(area(N, P, Q)):.6f} (degrees)\")\nvertices = np.array([[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], float)\nfaces = [(i, j, k) for i in (0, 1) for j in (2, 3) for k in (4, 5)]\ntotal = sum(sum(angles(*vertices[list(face)])) - math.pi for face in faces)\nprint(\"octahedron faces:\", len(faces), \"total excess:\", round(total, 6), \"4*pi:\", round(4 * math.pi, 6))\nprint(\"V - E + F =\", 6 - 12 + 8)",
    "expected": "wedge 30: turn 30.000000, excess 30.000000, area 30.000000 (degrees)\nwedge 135: turn 135.000000, excess 135.000000, area 135.000000 (degrees)\noctahedron faces: 8 total excess: 12.566371 4*pi: 12.566371\nV - E + F = 2",
    "explanation": "For each wedge the loop turn, the angle excess and the area (on the unit sphere, K = 1) are one number. Summing the excess over the eight octant faces gives 4π = 2π·χ, with χ = V − E + F = 2.",
    "language": "python"
  },
  {
    "id": "curvature",
    "file": "dg_curvature.py",
    "title": "Compute connection and curvature from a metric",
    "question": "Can nonzero connection coefficients coexist with zero curvature?",
    "code": "# Install once: python -m pip install sympy\nimport sympy as s\n\nq1, q2, R, ell = s.symbols(\"q1 q2 R ell\", positive=True)\ndef curvature_from_metric(w):\n    \"\"\"Metric (dq1)^2 + w(q1)^2 (dq2)^2: Christoffel symbols, then Gaussian curvature.\"\"\"\n    q = [q1, q2]\n    G, inverse = s.diag(1, w*w), s.diag(1, 1/(w*w))\n    gamma = [[[s.simplify(sum(inverse[k, m]*(s.diff(G[m, j], q[i])\n               + s.diff(G[m, i], q[j]) - s.diff(G[i, j], q[m]))\n               for m in range(2))/2) for j in range(2)] for i in range(2)] for k in range(2)]\n    numerator = s.diff(gamma[0][1][1], q1) - s.diff(gamma[0][0][1], q2)\n    numerator += sum(gamma[m][1][1]*gamma[0][0][m] - gamma[m][0][1]*gamma[0][1][m] for m in range(2))\n    return gamma[0][1][1], s.simplify(numerator/(w*w))\n\nfor name, w in [(\"plane\", q1), (\"cylinder\", R),\n                (\"sphere\", R*s.sin(q1/R)), (\"hyperbolic\", ell*s.exp(q1/ell))]:\n    connection, K = curvature_from_metric(w)\n    print(name, \"Gamma^1_22 =\", connection, \"K =\", K)",
    "expected": "plane Gamma^1_22 = -q1 K = 0\ncylinder Gamma^1_22 = 0 K = 0\nsphere Gamma^1_22 = -R*sin(2*q1/R)/2 K = R**(-2)\nhyperbolic Gamma^1_22 = -ell*exp(2*q1/ell) K = -1/ell**2",
    "explanation": "The program builds the coefficients from the metric before forming curvature. The polar plane has Γ¹₂₂ = −q¹ yet K = 0; the sphere has K = 1/R² and the hyperbolic chart K = −1/ℓ².",
    "language": "python"
  },
  {
    "id": "means",
    "file": "dg_means.py",
    "title": "A mean depends on the loss and the geometry",
    "question": "For directions 0°, 0° and 90°, does averaging coordinates and renormalizing equal minimizing squared angular distances?",
    "code": "import math\n\nangles = [0.0, 0.0, math.pi/2]\nextrinsic = math.atan2(sum(math.sin(a) for a in angles), sum(math.cos(a) for a in angles))\nintrinsic = sum(angles) / len(angles)   # this data lies in one short arc\ndef angular_loss(mean, data):\n    return sum(math.atan2(math.sin(a - mean), math.cos(a - mean))**2 for a in data)\n\nprint(\"extrinsic / intrinsic degrees:\", round(math.degrees(extrinsic), 6), round(math.degrees(intrinsic), 6))\nprint(\"angular losses:\", round(angular_loss(extrinsic, angles), 6), round(angular_loss(intrinsic, angles), 6))\nantipodal = [0.0, math.pi]\nprint(\"antipodal midpoint losses:\", round(angular_loss(math.pi/2, antipodal), 6),\n      round(angular_loss(-math.pi/2, antipodal), 6))",
    "expected": "extrinsic / intrinsic degrees: 26.565051 30.0\nangular losses: 1.655716 1.644934\nantipodal midpoint losses: 4.934802 4.934802",
    "explanation": "The extrinsic mean minimizes summed squared chord distances when the resultant is nonzero; the intrinsic mean minimizes squared angular distances. The antipodal pair has two intrinsic minimizers, while its extrinsic resultant is zero.",
    "language": "python"
  },
  {
    "id": "spd",
    "file": "dg_spd_paths.py",
    "title": "Use matrix functions for covariance paths",
    "question": "Between two covariance matrices, how do the arithmetic, log-Euclidean and affine-invariant midpoints differ?",
    "code": "# Install once: python -m pip install numpy\nimport math\nimport numpy as np\n\ndef spd_function(A, f, positive=True):\n    \"\"\"Apply a scalar function to the eigenvalues of a symmetric matrix.\n\n    sqrt, log and powers need positive eigenvalues; exp accepts any symmetric matrix,\n    which is what the log-Euclidean average of two matrix logarithms is.\n    \"\"\"\n    A = np.asarray(A, float)\n    if A.ndim != 2 or A.shape[0] != A.shape[1] or not np.allclose(A, A.T, atol=1e-12):\n        raise ValueError(\"Require a symmetric square matrix.\")\n    values, U = np.linalg.eigh(A)\n    if positive and values.min() <= 0:\n        raise ValueError(\"Require positive eigenvalues.\")\n    return (U * f(values)) @ U.T\n\ndef affine_path(S1, S2, t):\n    root, inverse_root = spd_function(S1, np.sqrt), spd_function(S1, lambda w: 1/np.sqrt(w))\n    return root @ spd_function(inverse_root @ S2 @ inverse_root, lambda w: w**t) @ root\n\ndef log_euclidean_path(S1, S2, t):\n    return spd_function((1 - t)*spd_function(S1, np.log) + t*spd_function(S2, np.log), np.exp, positive=False)\n\nS1, S2 = np.diag([1.0, 4.0]), np.diag([4.0, 1.0])\nprint(\"diagonal pair midpoints, arithmetic / affine:\", np.diag((S1 + S2)/2).tolist(),\n      np.round(np.diag(affine_path(S1, S2, 0.5)), 6).tolist())\nprint(\"determinants: endpoints\", np.linalg.det(S1).round(6), \"arithmetic midpoint\", np.linalg.det((S1 + S2)/2).round(6))\nc, s = math.cos(math.radians(60)), math.sin(math.radians(60))\nturn = np.array([[c, -s], [s, c]])\nT1 = np.diag([2.0, 0.5]); T2 = turn @ T1 @ turn.T\nfor name, M in [(\"arithmetic\", (T1 + T2)/2), (\"log-Euclidean\", log_euclidean_path(T1, T2, 0.5)),\n                (\"affine\", affine_path(T1, T2, 0.5))]:\n    print(f\"{name:13s} midpoint det {np.linalg.det(M):.6f}\", np.round(M, 6).tolist())\ngap = np.linalg.norm(log_euclidean_path(T1, T2, 0.5) - affine_path(T1, T2, 0.5))\nprint(\"log-Euclidean vs affine midpoint gap:\", round(float(gap), 6))",
    "expected": "diagonal pair midpoints, arithmetic / affine: [2.5, 2.5] [2.0, 2.0]\ndeterminants: endpoints 4.0 arithmetic midpoint 6.25\narithmetic    midpoint det 1.421875 [[1.4375, 0.32476], [0.32476, 1.0625]]\nlog-Euclidean midpoint det 1.000000 [[1.237437, 0.306186], [0.306186, 0.883883]]\naffine        midpoint det 1.000000 [[1.205528, 0.272352], [0.272352, 0.891042]]\nlog-Euclidean vs affine midpoint gap: 0.057956",
    "explanation": "For the commuting diagonal pair the arithmetic midpoint swells the determinant from 4 to 6.25, while the affine midpoint keeps it. For the rotated pair, both endpoints have determinant 1: the arithmetic midpoint swells to 1.421875, and the log-Euclidean and affine midpoints keep determinant 1 but differ by 0.057956.",
    "language": "python"
  },
  {
    "id": "fisher",
    "file": "dg_fisher.py",
    "title": "Flatten the Bernoulli Fisher metric",
    "question": "If the Fisher coefficient grows without bound near p = 0, must that boundary be infinitely far away?",
    "code": "import math\n\ndef fisher_coordinate(p):\n    if not 0 < p < 1:\n        raise ValueError(\"The regular Bernoulli manifold has 0 < p < 1.\")\n    return 2 * math.asin(math.sqrt(p))\n\nprint(\"Fisher information at p=0.2:\", round(1 / (0.2 * 0.8), 6))\nfor p in [0.01, 0.2, 0.5]:\n    u = fisher_coordinate(p)\n    print(p, \"u =\", round(u, 6), \"distance to the p -> 0 limit =\", round(u, 6))\nprint(\"distance 0.2 to 0.8:\", round(fisher_coordinate(0.8) - fisher_coordinate(0.2), 6))\nprint(\"half-plane vertical distance y=1 to y=4:\", round(math.log(4), 6))",
    "expected": "Fisher information at p=0.2: 6.25\n0.01 u = 0.200335 distance to the p -> 0 limit = 0.200335\n0.2 u = 0.927295 distance to the p -> 0 limit = 0.927295\n0.5 u = 1.570796 distance to the p -> 0 limit = 1.570796\ndistance 0.2 to 0.8: 1.287002\nhalf-plane vertical distance y=1 to y=4: 1.386294",
    "explanation": "The coordinate u = 2 arcsin √p makes the line element du². Its whole interval is (0, π), so the omitted endpoints are a finite distance away. The half-plane value belongs to a different metric, (dx² + dy²)/y².",
    "language": "python"
  },
  {
    "id": "laplacian",
    "file": "dg_laplacian.py",
    "title": "Combine the gradient with metric volume",
    "question": "What does the sphere’s Laplace–Beltrami operator do to the height function cos θ?",
    "code": "# Install once: python -m pip install sympy\nimport sympy as s\n\ntheta, phi, R = s.symbols(\"theta phi R\", positive=True)\nG_inverse = s.diag(1/R**2, 1/(R**2*s.sin(theta)**2))\nvolume = R**2*s.sin(theta)   # chart 0 < theta < pi\ncoordinates = [theta, phi]\ndef laplacian(f):\n    gradient = G_inverse * s.Matrix([s.diff(f, c) for c in coordinates])\n    return s.simplify(sum(s.diff(volume*gradient[i], coordinates[i]) for i in range(2)) / volume)\n\nprint(\"Delta(cos theta):\", laplacian(s.cos(theta)))\nprint(\"Delta(constant):\", laplacian(s.Integer(1)))",
    "expected": "Delta(cos theta): -2*cos(theta)/R**2\nDelta(constant): 0",
    "explanation": "With Δ = div grad the height function has eigenvalue −2/R²; spectral contexts often use −Δ instead. The chart has coordinate singularities at the poles, but this smooth function and its result extend across them.",
    "language": "python"
  },
  {
    "id": "optimize",
    "file": "dg_rayleigh.py",
    "title": "A complete constrained optimization with an independent reference",
    "question": "Can a decreasing, valid sphere iteration locate the smallest Rayleigh value, and can stationarity alone certify it?",
    "code": "# Install once: python -m pip install numpy\nimport numpy as np\n\ndef minimize_rayleigh(H, initial, tolerance=1e-8, limit=500):\n    H, x = np.asarray(H, float), np.asarray(initial, float).copy()\n    if H.ndim != 2 or H.shape != (x.size, x.size) or x.ndim != 1:\n        raise ValueError(\"Check the matrix/vector shapes.\")\n    if not np.isfinite(H).all() or not np.isfinite(x).all() or not np.allclose(H, H.T):\n        raise ValueError(\"Use finite data and a symmetric matrix.\")\n    if np.linalg.norm(x) == 0 or tolerance <= 0 or not 1 <= limit <= 10000:\n        raise ValueError(\"Use a nonzero initial vector and positive work/tolerance.\")\n    x /= np.linalg.norm(x)\n    history = []\n    for iteration in range(limit):\n        value = float(x @ H @ x)\n        gradient = 2*(H @ x - value*x)\n        size = float(np.linalg.norm(gradient))\n        history.append((value, size))\n        if size <= tolerance:\n            return x, \"stationary\", history\n        step = 1.0\n        for trial in range(50):                      # Armijo backtracking\n            candidate = x - step*gradient\n            candidate /= np.linalg.norm(candidate)    # normalizing retraction\n            if float(candidate @ H @ candidate) <= value - 1e-4*step*size**2:\n                x = candidate\n                break\n            step *= 0.5\n        else:\n            return x, \"line-search limit\", history\n    return x, \"iteration limit\", history\n\nH = np.diag([1.0, 3.0, 6.0])\nx, status, history = minimize_rayleigh(H, [1.0, 1.0, 1.0])\nprint(\"status:\", status)\nprint(\"value / eigenvalue reference:\", round(float(x @ H @ x), 8), round(float(np.linalg.eigvalsh(H)[0]), 8))\nprint(\"unit / monotone:\", abs(np.linalg.norm(x) - 1) < 1e-12,\n      all(b[0] <= a[0] + 1e-12 for a, b in zip(history, history[1:])))\nprint(\"gradient norm:\", format(history[-1][1], \".3e\"))\nprint(\"feasibility residual:\", format(abs(float(np.linalg.norm(x)) - 1), \".3e\"))\nmaximum, maximum_status, _ = minimize_rayleigh(H, [0.0, 0.0, 1.0])\nprint(\"maximum start:\", maximum_status, float(maximum @ H @ maximum))\nU = np.array([[0.6, -0.8, 0.0], [0.8, 0.6, 0.0], [0.0, 0.0, 1.0]])\nchanged = U @ np.diag([2.0, 5.0, 9.0]) @ U.T\nanswer, changed_status, changed_history = minimize_rayleigh(changed, [1.0, 2.0, 3.0])\nprint(\"changed task:\", changed_status, round(float(answer @ changed @ answer), 8))\nprint(\"changed gradient norm:\", format(changed_history[-1][1], \".3e\"))",
    "expected": "status: stationary\nvalue / eigenvalue reference: 1.0 1.0\nunit / monotone: True True\ngradient norm: 8.641e-09\nfeasibility residual: 0.000e+00\nmaximum start: stationary 6.0\nchanged task: line-search limit 2.0\nchanged gradient norm: 3.050e-08",
    "explanation": "The first and changed fixtures reach values 1 and 2, checked against independent eigenvalues. The changed run stops with \"line-search limit\": the decrease it still asks for is below floating-point resolution near the minimum, an honest status rather than a failure to relabel. A maximum eigenvector also has zero gradient and reports stationary at value 6.",
    "language": "python"
  },
  {
    "id": "steps",
    "file": "dg_step_size.py",
    "title": "Why a fixed step overshoots on the sphere",
    "question": "With a fixed step and no backtracking, does descent on xᵀHx, H = diag(1, 2, 4), settle for step 0.1 and for step 0.4?",
    "code": "# Install once: python -m pip install numpy\nimport numpy as np\n\nH = np.diag([1.0, 2.0, 4.0])\nstart = np.ones(3) / np.sqrt(3)\n\ndef fixed_step(step, iterations=200, tolerance=1e-6):\n    x = start.copy()\n    zs = [x[2]]\n    for k in range(iterations):\n        value = float(x @ H @ x)\n        gradient = 2*(H @ x - value*x)\n        if np.linalg.norm(gradient) <= tolerance:\n            return \"stationary\", k, value, zs\n        x = x - step*gradient\n        x /= np.linalg.norm(x)\n        zs.append(x[2])\n    return \"not stationary\", iterations, float(x @ H @ x), zs\n\nprint(\"curvatures at the minimum along e2, e3:\", 2*(2 - 1), 2*(4 - 1))\nfor step in (0.1, 0.4):\n    status, k, value, zs = fixed_step(step)\n    print(f\"step {step}: {status} after {k} steps, value {value:.6f}, z: \"\n          + \", \".join(f\"{z:.6f}\" for z in zs[:5]) + f\", ..., |z| last {abs(zs[-1]):.6f}\")\n    print(f\"  z-error factor 1 - 6*step = {1 - 6*step:.1f}\")\n\ndef armijo(first_step, tolerance=1e-6, limit=500):\n    x = start.copy()\n    for k in range(limit):\n        value = float(x @ H @ x)\n        gradient = 2*(H @ x - value*x)\n        size = float(np.linalg.norm(gradient))\n        if size <= tolerance:\n            return \"stationary\", k, value\n        step = first_step\n        for _ in range(50):\n            candidate = x - step*gradient\n            candidate /= np.linalg.norm(candidate)\n            if float(candidate @ H @ candidate) <= value - 1e-4*step*size**2:\n                x = candidate\n                break\n            step *= 0.5\n        else:\n            return \"line-search limit\", k, value\n    return \"iteration limit\", limit, float(x @ H @ x)\n\nstatus, k, value = armijo(1.0)\nprint(f\"backtracking from first step 1: {status} after {k} iterations, value {value:.6f}\")",
    "expected": "curvatures at the minimum along e2, e3: 2 6\nstep 0.1: stationary after 66 steps, value 1.000000, z: 0.577350, 0.373457, 0.203234, 0.098090, 0.044319, ..., |z| last 0.000000\n  z-error factor 1 - 6*step = 0.4\nstep 0.4: not stationary after 200 steps, value 1.250000, z: 0.577350, -0.136234, 0.141239, -0.174123, 0.213127, ..., |z| last 0.288675\n  z-error factor 1 - 6*step = -1.4\nbacktracking from first step 1: stationary after 23 iterations, value 1.000000",
    "explanation": "At the minimum the objective’s curvature along e₃ is 6 (along e₂, 2), so the linearized z-error is multiplied by 1 − 6t each step. At t = 0.1 that factor is 0.4 and the run settles after 66 steps; at t = 0.4 it is −1.4, the steps overshoot, and the run locks into a 2-cycle at value 1.25. Backtracking from a first step of 1 shortens exactly the overshooting steps and is stationary after 23 iterations.",
    "language": "python"
  },
  {
    "id": "stiefel",
    "file": "dg_stiefel.py",
    "title": "One step on the Stiefel manifold St(3, 2)",
    "question": "For f(X) = tr(XᵀHX) on orthonormal 3×2 matrices, what is the Riemannian gradient, and do retractions keep XᵀX = I?",
    "code": "# Install once: python -m pip install numpy\nimport numpy as np\n\nH = np.diag([1.0, 2.0, 4.0])\ndef sym(A):\n    return (A + A.T) / 2\ndef qr_retraction(Y):\n    Q, R = np.linalg.qr(Y)\n    return Q * np.sign(np.diag(R))   # choose the factor with a positive diagonal R\n\nX = qr_retraction(np.array([[1.0, 0], [1, 1], [1, 0]]))\nZ = 2 * H @ X                              # Euclidean gradient of tr(X^T H X)\ngradient = Z - X @ sym(X.T @ Z)            # projection onto the tangent space\nprint(\"f(X):\", round(float(np.trace(X.T @ H @ X)), 6))\nprint(\"gradient:\", np.round(gradient, 6).tolist())\nprint(\"tangent check ||X^T V + V^T X||:\", round(float(np.linalg.norm(X.T @ gradient + gradient.T @ X)), 12))\nstep = X - 0.1 * gradient\nU, _, Vt = np.linalg.svd(step, full_matrices=False)\nfor name, Y in [(\"QR\", qr_retraction(step)), (\"polar\", U @ Vt)]:\n    print(name, \"retraction: f\", round(float(np.trace(Y.T @ H @ Y)), 6),\n          \"residual\", f\"{np.linalg.norm(Y.T @ Y - np.eye(2)):.1e}\")\nprint(\"minimum tr(X^T H X) = 1 + 2 =\", 3.0)",
    "expected": "f(X): 4.5\ngradient: [[-1.732051, 1.224745], [0.0, -0.0], [1.732051, -1.224745]]\ntangent check ||X^T V + V^T X||: 0.0\nQR retraction: f 3.674312 residual 5.0e-16\npolar retraction: f 3.674312 residual 7.4e-16\nminimum tr(X^T H X) = 1 + 2 = 3.0",
    "explanation": "With one column, St(3, 1) is the sphere and this projection reduces to I − xxᵀ. Here one step of 0.1 lowers f from 4.5 to 3.674312 under either retraction, and both keep XᵀX = I to rounding error.",
    "language": "python"
  },
  {
    "id": "library",
    "file": "dg_library_routes.py",
    "title": "The same problems through Pymanopt and geoopt",
    "question": "Do the library routes reproduce the sphere minimum, the Stiefel minimum and a Poincaré-disk distance computed by hand?",
    "code": "# Install once: python -m pip install numpy pymanopt torch geoopt\nimport math\nimport numpy as np\nimport pymanopt\nfrom pymanopt.manifolds import Sphere, Stiefel\nfrom pymanopt.optimizers import SteepestDescent\nimport torch\nimport geoopt\n\nH = np.diag([1.0, 2.0, 4.0])\nfor manifold, start in [(Sphere(3), np.ones(3) / np.sqrt(3)),\n                        (Stiefel(3, 2), np.linalg.qr(np.array([[1.0, 0], [1, 1], [1, 0]]))[0])]:\n    @pymanopt.function.numpy(manifold)\n    def cost(point):\n        return np.trace(np.atleast_2d(point.T @ H @ point))\n    @pymanopt.function.numpy(manifold)\n    def euclidean_gradient(point):\n        return 2 * H @ point\n    problem = pymanopt.Problem(manifold, cost, euclidean_gradient=euclidean_gradient)\n    result = SteepestDescent(verbosity=0).run(problem, initial_point=start)\n    print(type(manifold).__name__, \"minimum:\", round(float(result.cost), 9))\nprint(\"eigenvalue references:\", np.linalg.eigvalsh(H)[:2].tolist())\n\ndef poincare_distance(p, q):\n    p, q = np.asarray(p, float), np.asarray(q, float)\n    return math.acosh(1 + 2*float((p - q) @ (p - q)) / ((1 - p @ p) * (1 - q @ q)))\nball = geoopt.PoincareBall(c=1.0)\np, q = (0.5, 0.0), (0.0, 0.5)\nlibrary = float(ball.dist(torch.tensor(p, dtype=torch.float64), torch.tensor(q, dtype=torch.float64)))\nprint(\"Poincare distance by hand / geoopt:\", round(poincare_distance(p, q), 6), round(library, 6))\nprint(\"centre to r=0.9:\", round(2 * math.atanh(0.9), 6))\nprint(\"versions:\", \"pymanopt\", pymanopt.__version__, \"geoopt\", geoopt.__version__, \"numpy\", np.__version__)",
    "expected": "Sphere minimum: 1.0\nStiefel minimum: 3.0\neigenvalue references: [1.0, 2.0]\nPoincare distance by hand / geoopt: 1.6807 1.6807\ncentre to r=0.9: 2.944439\nversions: pymanopt 2.2.1 geoopt 0.5.1 numpy 2.4.4",
    "explanation": "Pymanopt supplies the tangent projection, retraction and line search: it reaches the sphere minimum 1 and the Stiefel minimum 1 + 2 = 3, matching the eigenvalues. geoopt’s PoincareBall distance agrees with the hand formula. A library call computes the geometry you declare; choosing the right manifold and metric is still your modelling decision.",
    "language": "python"
  }
];
