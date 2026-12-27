"""Two-population firing-rate model (excitatory E, inhibitory I).

    tau_E dR_E/dt = -R_E + F_E(mu_E),   mu_E = mu_ext_E + w_EE R_E - w_EI R_I
    tau_I dR_I/dt = -R_I + F_I(mu_I),   mu_I = mu_ext_I + w_IE R_E - w_II R_I

Couplings w_ab are written target first (w_EI: from I onto E) and entered as positive numbers;
the minus sign of inhibition is in mu. The rate curve F is passed in, so the same file runs with
any curve: a noisy integrator's curve in Hz and mV, or a dimensionless sigmoid.

    curve(pop, mu, R_E, R_I) -> rate of population pop ('E' or 'I') at mean input mu.
    The rates are passed too, so a curve may depend on them (the network's own noise).

Parameters are a dict with keys w_EE, w_EI, w_IE, w_II, mu_ext_E, mu_ext_I, tau_E, tau_I.
Only NumPy and SciPy. Units follow whatever the caller uses (time constants and dt alike).
"""
import numpy as np
from scipy.optimize import brentq, fsolve

KEYS = ('w_EE', 'w_EI', 'w_IE', 'w_II', 'mu_ext_E', 'mu_ext_I', 'tau_E', 'tau_I')


def inputs(R_E, R_I, p):
    """Mean inputs (mu_E, mu_I) at rates (R_E, R_I)."""
    mu_E = p['mu_ext_E'] + p['w_EE'] * R_E - p['w_EI'] * R_I
    mu_I = p['mu_ext_I'] + p['w_IE'] * R_E - p['w_II'] * R_I
    return mu_E, mu_I


def targets(R_E, R_I, p, curve):
    """(F_E, F_I): the rates each population is pulled towards."""
    mu_E, mu_I = inputs(R_E, R_I, p)
    return curve('E', mu_E, R_E, R_I), curve('I', mu_I, R_E, R_I)


def derivative(R, p, curve):
    """dR/dt for R = (R_E, R_I)."""
    F_E, F_I = targets(R[0], R[1], p, curve)
    return np.array([(F_E - R[0]) / p['tau_E'], (F_I - R[1]) / p['tau_I']])


def simulate(R0, p, curve, T, dt, drive=None, floor=None):
    """Fourth-order Runge-Kutta from R0 for time T in steps dt.
    drive(t) -> (extra mu_ext_E, extra mu_ext_I) or None. floor: if a number, rates are kept at or
    above it after each step (None: no limit). Returns times and an (n+1, 2) array."""
    n = int(round(T / dt))
    R = np.empty((n + 1, 2)); R[0] = R0
    t = np.arange(n + 1) * dt

    def f(tt, x):
        if drive is None:
            return derivative(x, p, curve)
        dE, dI = drive(tt)
        q = dict(p, mu_ext_E=p['mu_ext_E'] + dE, mu_ext_I=p['mu_ext_I'] + dI)
        return derivative(x, q, curve)

    for k in range(n):
        x, tt = R[k], t[k]
        k1 = f(tt, x); k2 = f(tt + dt / 2, x + dt / 2 * k1)
        k3 = f(tt + dt / 2, x + dt / 2 * k2); k4 = f(tt + dt, x + dt * k3)
        nxt = x + dt / 6 * (k1 + 2 * k2 + 2 * k3 + k4)
        R[k + 1] = nxt if floor is None else np.maximum(nxt, floor)
    return t, R


def _root(g, lo, hi, n=400):
    """All sign changes of g on [lo, hi], refined by Brent's method."""
    xs = np.linspace(lo, hi, n); ys = np.array([g(x) for x in xs]); out = []
    for i in range(n - 1):
        if ys[i] == 0:
            out.append(xs[i])
        elif ys[i] * ys[i + 1] < 0:
            out.append(brentq(g, xs[i], xs[i + 1]))
    return out


def nullclines(p, curve, RE_grid, RI_max):
    """For each R_E in RE_grid: the R_I values on the E-nullcline (F_E = R_E) and on the
    I-nullcline (F_I = R_I), searched on [0, RI_max]. Lists of lists (a nullcline can fold)."""
    E, I = [], []
    for rE in RE_grid:
        E.append(_root(lambda rI: targets(rE, rI, p, curve)[0] - rE, 0.0, RI_max))
        I.append(_root(lambda rI: targets(rE, rI, p, curve)[1] - rI, 0.0, RI_max))
    return E, I


def fixed_points(p, curve, RE_max, RI_max, n=200):
    """Fixed points with R_E in [0, RE_max] and R_I in [0, RI_max], sorted by R_E.
    Crossings of the I-nullcline's branch with the E equation, refined.
    For each R_E, R_I is put on the I-nullcline; roots of F_E - R_E along it are fixed points."""
    pts = []

    def on_I(rE):
        r = _root(lambda rI: targets(rE, rI, p, curve)[1] - rI, 0.0, RI_max, n=120)
        return r

    xs = np.linspace(0.0, RE_max, n)
    branch = [on_I(x) for x in xs]
    for i in range(n - 1):
        for a in branch[i]:
            b = min(branch[i + 1], key=lambda y: abs(y - a), default=None)
            if b is None:
                continue
            ga = targets(xs[i], a, p, curve)[0] - xs[i]
            gb = targets(xs[i + 1], b, p, curve)[0] - xs[i + 1]
            if ga == 0 or ga * gb < 0:
                guess = np.array([(xs[i] + xs[i + 1]) / 2, (a + b) / 2])
                sol = fsolve(lambda x: [targets(x[0], x[1], p, curve)[0] - x[0],
                                        targets(x[0], x[1], p, curve)[1] - x[1]], guess, xtol=1e-10)
                res = np.array(targets(sol[0], sol[1], p, curve)) - sol
                if np.all(np.isfinite(sol)) and np.abs(res).max() < 1e-8 * (1.0 + np.abs(sol).max()):
                    if not any(np.hypot(*(sol - q)) < 1e-6 * (1 + sol.max()) for q in pts):
                        pts.append(sol)
    return sorted(pts, key=lambda s: s[0])


def slopes(R, p, curve, eps=1e-4):
    """Matrix S[a][b] = total derivative of F_a with respect to R_b (through the input mean
    and anything else the curve reads). S = slopes x couplings for a curve of the mean alone."""
    R = np.asarray(R, float); S = np.zeros((2, 2))
    for b in range(2):
        h = eps * max(1.0, abs(R[b])); up = R.copy(); dn = R.copy(); up[b] += h; dn[b] -= h
        S[:, b] = (np.array(targets(up[0], up[1], p, curve)) - np.array(targets(dn[0], dn[1], p, curve))) / (2 * h)
    return S


def jacobian(R, p, curve):
    """The Jacobian at R: diag(1/tau_E, 1/tau_I) (S - 1)."""
    return np.diag([1 / p['tau_E'], 1 / p['tau_I']]) @ (slopes(R, p, curve) - np.eye(2))


def loop_gain(R, p, curve):
    """Gamma_E: total derivative of F_E with respect to R_E. E alone is unstable if > 1."""
    return slopes(R, p, curve)[0, 0]


def classify(J):
    """settle (stable node), ring (stable spiral), oscillate (unstable spiral),
    run away (saddle or unstable node), from the trace and determinant."""
    tr, det = np.trace(J), np.linalg.det(J)
    if det < 0:
        return 'run away'
    complex_pair = tr * tr < 4 * det
    if tr < 0:
        return 'ring' if complex_pair else 'settle'
    return 'oscillate' if complex_pair else 'run away'


def drive_response(R, p, curve, eps=1e-4):
    """Linear change of the fixed point per unit extra drive to I: (dR_E, dR_I) per unit
    mu_ext_I, solving (1 - S) dR = s, s the direct effect of the drive on (F_E, F_I)."""
    S = slopes(R, p, curve)
    up = dict(p, mu_ext_I=p['mu_ext_I'] + eps); dn = dict(p, mu_ext_I=p['mu_ext_I'] - eps)
    s = (np.array(targets(R[0], R[1], up, curve)) - np.array(targets(R[0], R[1], dn, curve))) / (2 * eps)
    return np.linalg.solve(np.eye(2) - S, s)


def sigmoid_curve(a_E, theta_E, a_I, theta_I):
    """Wilson-Cowan style sigmoid, shifted to 0 at 0 input (as in Neuromatch's tutorial)."""
    def F(x, a, th):
        return 1.0 / (1.0 + np.exp(-a * (x - th))) - 1.0 / (1.0 + np.exp(a * th))

    def curve(pop, mu, R_E, R_I):
        return F(mu, a_E, theta_E) if pop == 'E' else F(mu, a_I, theta_I)
    return curve
