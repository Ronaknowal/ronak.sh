"""Small Hodgkin-Huxley and leaky integrate-and-fire simulators (NumPy only), pilot version.

Units: V in mV, t in ms, conductance in mS/cm^2, current density in uA/cm^2, C in uF/cm^2.
Membrane current is outward positive: C dV/dt = -sum g_X (V - E_X) + I_inj.
Every array argument broadcasts, so many cases run in one loop.
"""
import numpy as np


def xexp(x, k):
    """x / (1 - exp(-x/k)), with its limit k at x = 0 (the rate-function 0/0)."""
    x = np.asarray(x, dtype=float)
    small = np.abs(x) < 1e-7
    safe = np.where(small, 1.0, x)
    out = safe / (-np.expm1(-safe / k))
    return np.where(small, k + x / 2.0, out)


class Gerstner:
    """Neuronal Dynamics, Table 2.1 (fitted on cortical pyramidal neurons)."""
    name = "cortical (Gerstner Table 2.1)"
    C, gNa, gK, gL, ENa, EK, EL = 1.0, 40.0, 35.0, 0.3, 55.0, -77.0, -65.0
    phi = 1.0

    @staticmethod
    def rates(V):
        an = 0.02 * xexp(V - 25.0, 9.0)
        bn = 0.002 * xexp(-(V - 25.0), 9.0)      # -0.002(u-25)/(1-exp((u-25)/9))
        am = 0.182 * xexp(V + 35.0, 9.0)
        bm = 0.124 * xexp(-(V + 35.0), 9.0)
        ah = 0.25 * np.exp(-(V + 90.0) / 12.0)
        bh = 0.25 * np.exp((V + 62.0) / 6.0) / np.exp((V + 90.0) / 12.0)
        return an, bn, am, bm, ah, bh


class Squid:
    """Squid giant axon set as in the neurodynex exercises (rest 0 there), shifted by -65 mV."""
    name = "squid (shifted to rest -65 mV)"
    C, gNa, gK, gL, ENa, EK, EL = 1.0, 120.0, 36.0, 0.3, 50.0, -77.0, 10.6 - 65.0

    def __init__(self, T=6.3):
        self.phi = 3.0 ** ((T - 6.3) / 10.0)

    @staticmethod
    def rates(V):
        u = V + 65.0
        an = 0.01 * xexp(u - 10.0, 10.0)          # .01(10-u)/(exp(1-.1u)-1)
        bn = 0.125 * np.exp(-u / 80.0)
        am = 0.1 * xexp(u - 25.0, 10.0)
        bm = 4.0 * np.exp(-u / 18.0)
        ah = 0.07 * np.exp(-u / 20.0)
        bh = 1.0 / (1.0 + np.exp(3.0 - 0.1 * u))
        return an, bn, am, bm, ah, bh


def steady(model, V):
    an, bn, am, bm, ah, bh = model.rates(V)
    return an / (an + bn), am / (am + bm), ah / (ah + bh)


def rest(model, gc=0.0, Ec=0.0, I=0.0):
    """Resting voltage with gates at steady state (bisection)."""
    def f(V):
        n, m, h = steady(model, V)
        return (model.gNa * m**3 * h * (V - model.ENa) + model.gK * n**4 * (V - model.EK)
                + model.gL * (V - model.EL) + gc * (V - Ec) - I)
    grid = np.arange(-90.0, -30.0, 0.05)
    vals = np.array([f(v) for v in grid])
    k = int(np.argmax(vals > 0))          # first sign change from inward to outward net current
    lo, hi = grid[k - 1], grid[k]
    for _ in range(60):
        mid = 0.5 * (lo + hi)
        if f(lo) * f(mid) <= 0: hi = mid
        else: lo = mid
    return 0.5 * (lo + hi)


def simulate_hh(model, I_fn, T, dt=0.01, gc=0.0, Ec=-65.0, shape=(), V0=None, record=None,
                count_from=0.0, rng=None):
    """Exponential-Euler HH. I_fn(t, rng) -> array broadcastable to shape.
    Returns dict with spike counts after count_from (upward crossings of 0 mV), and optional traces."""
    Vr = rest(model) if V0 is None else V0
    V = np.full(shape, Vr, dtype=float)
    n0, m0, h0 = steady(model, Vr)
    n = np.full(shape, n0); m = np.full(shape, m0); h = np.full(shape, h0)
    gc = np.broadcast_to(np.asarray(gc, float), shape) if np.ndim(gc) else gc
    count = np.zeros(shape, int)
    qna = np.zeros(shape)
    above = V > 0.0
    steps = int(round(T / dt))
    rec = []
    phi = model.phi
    for k in range(steps):
        t = k * dt
        I = I_fn(t, rng)
        an, bn, am, bm, ah, bh = model.rates(V)
        tn = 1.0 / (phi * (an + bn)); tm = 1.0 / (phi * (am + bm)); th = 1.0 / (phi * (ah + bh))
        n = an / (an + bn) + (n - an / (an + bn)) * np.exp(-dt / tn)
        m = am / (am + bm) if getattr(model, "minst", False) else am / (am + bm) + (m - am / (am + bm)) * np.exp(-dt / tm)
        h = ah / (ah + bh) + (h - ah / (ah + bh)) * np.exp(-dt / th)
        gna = model.gNa * m**3 * h
        gk = model.gK * n**4
        gtot = gna + gk + model.gL + gc
        Vinf = (gna * model.ENa + gk * model.EK + model.gL * model.EL + gc * Ec + I) / gtot
        Vnew = Vinf + (V - Vinf) * np.exp(-dt * gtot / model.C)
        if t >= count_from:
            qna += gna * (0.5 * (V + Vnew) - model.ENa) * dt   # uA/cm^2 * ms = nC/cm^2 (negative = inward)
        V = Vnew
        up = V > 0.0
        if t >= count_from:
            count += (up & ~above)
        above = up
        if record is not None and k % record == 0:
            rec.append((t, V.copy(), m.copy(), h.copy(), n.copy(), gna.copy(), gk.copy()))
    return dict(count=count, qna=qna, rec=rec)


def simulate_lif(C, gL, EL, theta, Vreset, tref, I_fn, T, dt=0.01, gc=0.0, Ec=-65.0, shape=(),
                 count_from=0.0, rng=None):
    V = np.full(shape, EL, float)
    gc = np.broadcast_to(np.asarray(gc, float), shape) if np.ndim(gc) else gc
    count = np.zeros(shape, int)
    hold = np.zeros(shape)
    steps = int(round(T / dt))
    for k in range(steps):
        t = k * dt
        I = I_fn(t, rng)
        gtot = gL + gc
        Vinf = (gL * EL + gc * Ec + I) / gtot
        Vnew = Vinf + (V - Vinf) * np.exp(-dt * gtot / C)
        V = np.where(hold > 0, Vreset, Vnew)
        hold = np.maximum(hold - dt, 0.0)
        fire = V >= theta
        if t >= count_from:
            count += fire
        V = np.where(fire, Vreset, V)
        hold = np.where(fire, tref, hold)
    return dict(count=count)


def lif_rate(C, g, EL, theta, Vreset, tref, I, gc=0.0, Ec=-65.0):
    """Exact LIF rate (Hz) for a constant current I (uA/cm^2)."""
    gt = g + gc
    Vinf = (g * EL + gc * Ec + I) / gt
    tau = C / gt
    I = np.asarray(I, float)
    ok = Vinf > theta
    with np.errstate(divide="ignore", invalid="ignore"):
        T = tref + tau * np.log((Vinf - Vreset) / (Vinf - theta))
    return np.where(ok, 1000.0 / T, 0.0)


class Benchmark:
    """Traub-Miles type membrane of Brette et al.'s simulator benchmark 3, as in the Brian 2 example COBAHH
    (per area: C 1 uF/cm2, gL 0.05, gNa 100, gK 30 mS/cm2; EL -60, EK -90, ENa 50 mV; VT -63 mV)."""
    name = "cortical benchmark (Brian 2 COBAHH)"
    C, gNa, gK, gL, ENa, EK, EL = 1.0, 100.0, 30.0, 0.05, 50.0, -90.0, -60.0
    VT = -63.0
    phi = 1.0

    @classmethod
    def rates(cls, V):
        u = V - cls.VT
        am = 0.32 * _yexp(13.0 - u, 4.0)
        bm = 0.28 * _yexp(u - 40.0, 5.0)
        ah = 0.128 * np.exp((17.0 - u) / 18.0)
        bh = 4.0 / (1.0 + np.exp((40.0 - u) / 5.0))
        an = 0.032 * _yexp(15.0 - u, 5.0)
        bn = 0.5 * np.exp((10.0 - u) / 40.0)
        return an, bn, am, bm, ah, bh


def _yexp(y, k):
    """y / (exp(y/k) - 1) with its limit k at y = 0 (Brian's k/exprel(y/k))."""
    y = np.asarray(y, dtype=float)
    small = np.abs(y) < 1e-7
    safe = np.where(small, 1.0, y)
    out = safe / np.expm1(safe / k)
    return np.where(small, k - y / 2.0, out)


class WangBuzsaki:
    """Hippocampal interneuron model of Wang & Buzsaki 1996, as in the Brian 2 example
    (C 1 uF/cm2; gNa 35, gK 9, gL 0.1 mS/cm2; ENa 55, EK -90, EL -65 mV; h and n 5 times faster; m instantaneous)."""
    name = "interneuron (Wang-Buzsaki, Brian 2 example)"
    C, gNa, gK, gL, ENa, EK, EL = 1.0, 35.0, 9.0, 0.1, 55.0, -90.0, -65.0
    phi = 5.0
    minst = True

    @staticmethod
    def rates(V):
        am = 0.1 * xexp(V + 35.0, 10.0)
        bm = 4.0 * np.exp(-(V + 60.0) / 18.0)
        ah = 0.07 * np.exp(-(V + 58.0) / 20.0)
        bh = 1.0 / (np.exp(-0.1 * (V + 28.0)) + 1.0)
        an = 0.01 * xexp(V + 34.0, 10.0)
        bn = 0.125 * np.exp(-(V + 44.0) / 80.0)
        return an, bn, am, bm, ah, bh
