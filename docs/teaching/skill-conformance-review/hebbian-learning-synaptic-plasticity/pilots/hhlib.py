"""Two conductance-based membranes and a leaky integrate-and-fire model, in NumPy.

Units: V in mV, t in ms, conductance in mS/cm^2, current density in uA/cm^2, C_m in uF/cm^2,
charge in nC/cm^2 (uA/cm^2 x ms). Membrane current is outward positive:
    C_m dV/dt = -sum_X g_X (V - E_X) + I_inj
Every array argument broadcasts, so many cases run in one loop.

Squid: the squid giant axon set as printed in the Neuronal Dynamics exercises (neurodynex3,
hodgkin_huxley/HH.py, voltage measured from rest), shifted by -65 mV so that rest is -65 mV;
the same rate functions are printed in this convention in Bertram's course notes. Gate rates are
multiplied by 3 ** ((T - 6.3) / 10) for a temperature T in degrees C; conductances are held fixed.
Interneuron: Wang & Buzsaki 1996 as transcribed in the Brian 2 documentation example.
"""
import numpy as np


def xexp(x, k):
    """x / (1 - exp(-x / k)); at x = 0 this is 0/0 and its limit is k."""
    x = np.asarray(x, dtype=float)
    near = np.abs(x) < 1e-7
    safe = np.where(near, 1.0, x)
    return np.where(near, k + x / 2.0, safe / (-np.expm1(-safe / k)))


class Squid:
    name = "squid axon set"
    C, gNa, gK, gL, ENa, EK, EL = 1.0, 120.0, 36.0, 0.3, 50.0, -77.0, 10.6 - 65.0
    instant_m = False

    def __init__(self, T=6.3):
        self.T = T
        self.rate_factor = 3.0 ** ((T - 6.3) / 10.0)   # applied to every alpha and beta

    def rates(self, V):
        u = V + 65.0                                   # voltage from rest, as in the source code
        an = 0.01 * xexp(u - 10.0, 10.0)               # 0.01 (V + 55) / (1 - exp(-(V + 55)/10))
        bn = 0.125 * np.exp(-u / 80.0)
        am = 0.1 * xexp(u - 25.0, 10.0)                # 0.1 (V + 40) / (1 - exp(-(V + 40)/10))
        bm = 4.0 * np.exp(-u / 18.0)
        ah = 0.07 * np.exp(-u / 20.0)
        bh = 1.0 / (1.0 + np.exp(3.0 - 0.1 * u))
        k = self.rate_factor
        return k * an, k * bn, k * am, k * bm, k * ah, k * bh


class Interneuron:
    name = "interneuron (Wang-Buzsaki)"
    C, gNa, gK, gL, ENa, EK, EL = 1.0, 35.0, 9.0, 0.1, 55.0, -90.0, -65.0
    instant_m = True                                   # m is set to its steady value at every step

    def rates(self, V):
        am = 0.1 * xexp(V + 35.0, 10.0)
        bm = 4.0 * np.exp(-(V + 60.0) / 18.0)
        ah = 5.0 * 0.07 * np.exp(-(V + 58.0) / 20.0)   # h and n run five times faster
        bh = 5.0 / (np.exp(-0.1 * (V + 28.0)) + 1.0)
        an = 5.0 * 0.01 * xexp(V + 34.0, 10.0)
        bn = 5.0 * 0.125 * np.exp(-(V + 44.0) / 80.0)
        return an, bn, am, bm, ah, bh


def steady(model, V):
    """Steady gate shares n, m, h at voltage V."""
    an, bn, am, bm, ah, bh = model.rates(V)
    return an / (an + bn), am / (am + bm), ah / (ah + bh)


def steady_current(model, V, gc=0.0, Ec=0.0):
    """Ionic current with every gate at its steady value (uA/cm^2, outward positive)."""
    n, m, h = steady(model, V)
    return (model.gNa * m**3 * h * (V - model.ENa) + model.gK * n**4 * (V - model.EK)
            + model.gL * (V - model.EL) + gc * (V - Ec))


def rest(model, I=0.0, gc=0.0, Ec=0.0):
    """Lowest voltage where the steady current equals I (a stable rest if one exists)."""
    grid = np.arange(-90.0, -30.0, 0.05)
    vals = steady_current(model, grid, gc, Ec) - I
    k = int(np.argmax(vals > 0))
    lo, hi = grid[k - 1], grid[k]
    for _ in range(60):
        mid = 0.5 * (lo + hi)
        if (steady_current(model, mid, gc, Ec) - I) > 0:
            hi = mid
        else:
            lo = mid
    return 0.5 * (lo + hi)


def slope_conductance(model):
    """dI/dV of the steady current at rest (mS/cm^2), from a 0.01 uA/cm^2 step."""
    v0 = rest(model)
    return 0.01 / (rest(model, I=0.01) - v0)


def knee(model, gc=0.0, Ec=0.0):
    """First local maximum of the steady current above rest: (current, voltage), or None."""
    v0 = rest(model)
    V = np.arange(v0, -30.0, 0.01)
    c = steady_current(model, V, gc, Ec)
    falls = np.diff(c) < 0
    if not falls.any():
        return None
    k = int(np.argmax(falls))
    return float(c[k]), float(V[k])


class Membrane:
    """State of many copies of one conductance-based membrane, stepped by exponential Euler:
    each gate moves exactly towards its steady value for the voltage at the start of the step,
    then V moves exactly towards the voltage the new conductances settle at."""

    def __init__(self, model, shape, gc=0.0, Ec=None, V0=None):
        self.M = model
        v0 = rest(model) if V0 is None else V0
        self.Ec = v0 if Ec is None else Ec
        self.V = np.full(shape, v0, dtype=float)
        n, m, h = steady(model, v0)
        self.n, self.m, self.h = np.full(shape, n), np.full(shape, m), np.full(shape, h)
        self.gc = np.broadcast_to(np.asarray(gc, dtype=float), shape)
        self.above = self.V > -20.0

    def step(self, I, dt):
        M = self.M
        an, bn, am, bm, ah, bh = M.rates(self.V)
        self.n = an / (an + bn) + (self.n - an / (an + bn)) * np.exp(-dt * (an + bn))
        if M.instant_m:
            self.m = am / (am + bm)
        else:
            self.m = am / (am + bm) + (self.m - am / (am + bm)) * np.exp(-dt * (am + bm))
        self.h = ah / (ah + bh) + (self.h - ah / (ah + bh)) * np.exp(-dt * (ah + bh))
        self.gNa = M.gNa * self.m**3 * self.h
        self.gK = M.gK * self.n**4
        g = self.gNa + self.gK + M.gL + self.gc
        Vinf = (self.gNa * M.ENa + self.gK * M.EK + M.gL * M.EL + self.gc * self.Ec + I) / g
        self.V = Vinf + (self.V - Vinf) * np.exp(-dt * g / M.C)
        up = self.V > -20.0
        spike = up & ~self.above                       # a spike = an upward crossing of -20 mV
        self.above = up
        return spike


class Integrator:
    """Leaky integrate-and-fire: below theta the passive membrane; at theta a spike is counted,
    V is set to V_reset and held there for t_ref."""

    def __init__(self, C, gL, EL, theta, Vreset, tref, shape, gc=0.0, Ec=None):
        self.C, self.gL, self.EL, self.theta, self.Vreset, self.tref = C, gL, EL, theta, Vreset, tref
        self.Ec = EL if Ec is None else Ec
        self.gc = np.broadcast_to(np.asarray(gc, dtype=float), shape)
        self.V = np.full(shape, EL, dtype=float)
        self.hold = np.zeros(shape)

    def step(self, I, dt):
        g = self.gL + self.gc
        Vinf = (self.gL * self.EL + self.gc * self.Ec + I) / g
        V = Vinf + (self.V - Vinf) * np.exp(-dt * g / self.C)
        V = np.where(self.hold > 0, self.Vreset, V)
        self.hold = np.maximum(self.hold - dt, 0.0)
        spike = V >= self.theta
        self.V = np.where(spike, self.Vreset, V)
        self.hold = np.where(spike, self.tref, self.hold)
        return spike


def lif_rate(C, gL, EL, theta, Vreset, tref, I, gc=0.0, Ec=None):
    """Exact integrator rate (Hz) for a constant current I: 1000 / (t_ref + tau ln((V_inf - V_reset)/(V_inf - theta)))."""
    Ec = EL if Ec is None else Ec
    g = gL + gc
    Vinf = (gL * EL + gc * Ec + np.asarray(I, dtype=float)) / g
    fires = Vinf > theta
    with np.errstate(divide="ignore", invalid="ignore"):
        isi = tref + (C / g) * np.log((Vinf - Vreset) / (Vinf - theta))
    return np.where(fires, 1000.0 / isi, 0.0)
