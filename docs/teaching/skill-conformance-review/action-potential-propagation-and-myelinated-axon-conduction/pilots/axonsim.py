"""Small axon simulator (NumPy/SciPy only), pilot version.

A fibre is a row of compartments. Each compartment has a length (um), a diameter (um), a
membrane capacitance per area, and either Hodgkin-Huxley channels (squid kinetics as in the
Hodgkin-Huxley row's pilot hhlib.py, shifted to rest -65 mV, temperature factor 3^((T-6.3)/10))
or a passive leak. Neighbours are joined through the cytoplasm (R_cyt, ohm cm).

Units: V mV, t ms, capacitance nF, conductance uS, current nA (nF*mV/ms = uS*mV = nA).
Membrane current outward positive. Voltage step: backward Euler (implicit in V, the ionic
conductances frozen over the step, as NEURON does with its default method); gates: exponential
Euler with V at the start of the step.
"""
import numpy as np
from scipy.linalg import solve_banded

# Squid kinetics, from the Hodgkin-Huxley row's pilot (hhlib.Squid), rest shifted to -65 mV
GNA, GK, GL, ENA, EK, EL_HH = 120.0, 36.0, 0.3, 50.0, -77.0, 10.6 - 65.0


def xexp(x, k):
    x = np.asarray(x, dtype=float)
    small = np.abs(x) < 1e-7
    safe = np.where(small, 1.0, x)
    out = safe / (-np.expm1(-safe / k))
    return np.where(small, k + x / 2.0, out)


def rates(V):
    u = V + 65.0
    an = 0.01 * xexp(u - 10.0, 10.0)
    bn = 0.125 * np.exp(-u / 80.0)
    am = 0.1 * xexp(u - 25.0, 10.0)
    bm = 4.0 * np.exp(-u / 18.0)
    ah = 0.07 * np.exp(-u / 20.0)
    bh = 1.0 / (1.0 + np.exp(3.0 - 0.1 * u))
    return an, bn, am, bm, ah, bh


def steady(V):
    an, bn, am, bm, ah, bh = rates(V)
    return an / (an + bn), am / (am + bm), ah / (ah + bh)


def hh_rest():
    """Rest of the squid patch (gates at steady state), bisection."""
    def f(V):
        n, m, h = steady(V)
        return GNA * m**3 * h * (V - ENA) + GK * n**4 * (V - EK) + GL * (V - EL_HH)
    lo, hi = -80.0, -55.0
    for _ in range(80):
        mid = 0.5 * (lo + hi)
        if f(lo) * f(mid) <= 0: hi = mid
        else: lo = mid
    return 0.5 * (lo + hi)


V_REST = hh_rest()


class Fibre:
    """Build with segments: list of (length_um, diam_um, kind, params) per compartment."""

    def __init__(self, lengths, diams, active, cm_area, gpas_area, epas, gna_scale, Rcyt):
        self.Lc = np.asarray(lengths, float)          # um
        self.D = np.asarray(diams, float)             # um (inner, axon)
        self.active = np.asarray(active, bool)
        area_cm2 = np.pi * self.D * self.Lc * 1e-8
        self.C = np.asarray(cm_area) * area_cm2 * 1e3          # nF
        self.gpas = np.asarray(gpas_area) * area_cm2 * 1e3     # uS (passive, internodes)
        self.epas = np.broadcast_to(np.asarray(epas, float), self.Lc.shape).copy()
        self.gna_max = np.where(self.active, GNA * gna_scale, 0.0) * area_cm2 * 1e3
        self.gk_max = np.where(self.active, GK * gna_scale, 0.0) * area_cm2 * 1e3
        self.gl_max = np.where(self.active, GL * gna_scale, 0.0) * area_cm2 * 1e3
        # axial conductance between i and i+1: half-lengths in series
        r = 0.5 * self.D * 1e-4                      # cm
        Rhalf = Rcyt * (0.5 * self.Lc * 1e-4) / (np.pi * r**2)   # ohm
        self.gax = 1e6 / (Rhalf[:-1] + Rhalf[1:])    # uS
        self.n_comp = len(self.Lc)
        self.x = np.cumsum(self.Lc) - 0.5 * self.Lc  # centres, um

    def run(self, T, dt, phi, stim_comp, stim_nA, stim_ms, record_every=0, vth=-20.0, stop_comp=None):
        N = self.n_comp
        V = np.full(N, V_REST)
        n0, m0, h0 = steady(V_REST)
        n = np.full(N, n0); m = np.full(N, m0); h = np.full(N, h0)
        # passive compartments' leak reversal set so they rest at V_REST with no current
        cross = np.full(N, np.nan)
        above = V > vth
        steps = int(round(T / dt))
        ab = np.zeros((3, N))
        gax = self.gax
        diag_ax = np.zeros(N); diag_ax[:-1] += gax; diag_ax[1:] += gax
        ab[0, 1:] = -gax
        ab[2, :-1] = -gax
        rec_t, rec_V = [], []
        act = self.active
        peakV = np.full(N, V_REST)
        for k in range(steps):
            t = k * dt
            if act.any():
                Va = V[act]
                an, bn, am, bm, ah, bh = rates(Va)
                sa = phi * (an + bn); sm = phi * (am + bm); sh = phi * (ah + bh)
                n[act] = an / (an + bn) + (n[act] - an / (an + bn)) * np.exp(-dt * sa)
                m[act] = am / (am + bm) + (m[act] - am / (am + bm)) * np.exp(-dt * sm)
                h[act] = ah / (ah + bh) + (h[act] - ah / (ah + bh)) * np.exp(-dt * sh)
            gna = self.gna_max * m**3 * h
            gk = self.gk_max * n**4
            gion = gna + gk + self.gl_max + self.gpas
            Iion_E = gna * ENA + gk * EK + self.gl_max * EL_HH + self.gpas * self.epas
            I = np.zeros(N)
            if t < stim_ms:
                I[stim_comp] += stim_nA
            ab[1] = self.C / dt + gion + diag_ax
            rhs = self.C / dt * V + Iion_E + I
            Vn = solve_banded((1, 1), ab, rhs)
            up = (Vn > vth) & ~above & np.isnan(cross)
            if up.any():
                idx = np.where(up)[0]
                frac = (vth - V[idx]) / (Vn[idx] - V[idx])
                cross[idx] = t + frac * dt
            above = Vn > vth
            V = Vn
            np.maximum(peakV, V, out=peakV)
            if record_every and k % record_every == 0:
                rec_t.append(t); rec_V.append(V.copy())
            if stop_comp is not None and not np.isnan(cross[stop_comp]):
                break
            if k % 200 == 0 and t > stim_ms + 0.5 and V.max() < V_REST + 15.0:
                break   # nothing left that could still fire
        return dict(cross=cross, peakV=peakV, t=np.array(rec_t), V=np.array(rec_V))


def passive_epas(fibre):
    """Leak reversal for passive compartments = V_REST (they carry no channels)."""
    return V_REST


def unmyelinated(D, length_um, dx, Rcyt=35.4, cm=1.0):
    N = int(round(length_um / dx))
    return Fibre([dx] * N, [D] * N, [True] * N, cm, 0.0, V_REST, 1.0, Rcyt)


def sheath_layers(D_a, ratio, period_um):
    """Number of membranes in series across the sheath: thickness/period lamellae, two membranes each."""
    D_out = D_a / ratio
    thick = 0.5 * (D_out - D_a)
    return 2.0 * thick / period_um


def myelinated(D_a, L, n_nodes, ratio=0.62, node_len=1.0, seg_per_internode=10, Rcyt=70.0,
               cm=1.0, gmy_area=None, period_um=0.017, gna_scale=1.0, node_cap_load=1.0,
               gL_my=0.001):
    """Nodes with HH channels (scaled by gna_scale), internodes under a sheath of
    sheath_layers membranes in series: capacitance per area cm/layers, leak gL_my/layers.
    node_cap_load multiplies the node's capacitance without adding channels."""
    layers = sheath_layers(D_a, ratio, period_um)
    lengths, diams, active, cms, gp = [], [], [], [], []
    seg = L / seg_per_internode
    for i in range(n_nodes):
        lengths.append(node_len); diams.append(D_a); active.append(True)
        cms.append(cm * node_cap_load); gp.append(0.0)
        if i < n_nodes - 1:
            for _ in range(seg_per_internode):
                lengths.append(seg); diams.append(D_a); active.append(False)
                cms.append(cm / layers); gp.append(gL_my / layers)
    f = Fibre(lengths, diams, active, np.array(cms), np.array(gp), V_REST, gna_scale, Rcyt)
    f.node_idx = np.where(f.active)[0]
    f.layers = layers
    return f


def speed_between(fibre, cross, i0, i1):
    """m/s from threshold-crossing times at compartments i0, i1 (um/ms = mm/s; /1000 -> m/s)."""
    dt = cross[i1] - cross[i0]
    dx = fibre.x[i1] - fibre.x[i0]
    return dx / dt / 1000.0
