"""A small axon simulator in NumPy and SciPy.

A fibre is a row of compartments joined through the cytoplasm (R_cyt, ohm cm). A compartment
either carries squid-type Hodgkin-Huxley channels (the rate functions of hhlib.Squid, rest
-65 mV, from the Hodgkin-Huxley lesson's program, copied unchanged) or is passive membrane:
a stretch of bare axon with its channels off, or a stretch under a myelin sheath, whose
membrane is the sheath's membranes in series.

Units: V mV, t ms, length um, capacitance nF, conductance uS, current nA
(nF * mV/ms = uS * mV = nA). Membrane current is outward positive.
Step: the voltage is implicit (backward Euler, conductances held over the step); each gate
x moves as x <- x_inf + (x - x_inf) * exp(-dt / tau_x) with V from the start of the step.
Temperature: every gate rate is multiplied by the gate-rate factor 3**((celsius - 6.3) / 10).
"""
import numpy as np
from scipy.linalg import solve_banded
from hhlib import Squid

SQ = Squid()                     # 6.3 C object; only its constants and rate functions are used
GNA, GK, GL = SQ.gNa, SQ.gK, SQ.gL            # mS/cm2
ENA, EK, EL = SQ.ENa, SQ.EK, SQ.EL            # mV
CM_NODE = 1.0                    # uF/cm2, node membrane (the squid patch's value)
CM_SHEATH = 0.9                  # uF/cm2 per sheath membrane [choice]
PERIOD_UM = 0.0156               # sheath period: one lamella = two membranes [choice]
G_SHEATH = 1.0                   # mS/cm2 leak per sheath membrane [choice]
VTH = -20.0                      # mV, crossing that times the spike


def rate_factor(celsius):
    return 3.0 ** ((celsius - 6.3) / 10.0)


def kinetics_rates(V, kind):
    an, bn, am, bm, ah, bh = SQ.rates(V)
    if kind == "fast_na":            # sodium activation 3x faster, same steady state
        am, bm = 3.0 * am, 3.0 * bm
    return an, bn, am, bm, ah, bh


def steady(V, kind="squid"):
    an, bn, am, bm, ah, bh = kinetics_rates(V, kind)
    return an / (an + bn), am / (am + bm), ah / (ah + bh)


def leak_reversal(kind="squid", k_scale=1.0, leak_scale=1.0, rest=None):
    """The leak's reversal: EL, or the value that makes the patch rest at `rest` (mV)."""
    if rest is None:
        return EL
    n, m, h = steady(rest, kind)
    i_ch = GNA * m**3 * h * (rest - ENA) + k_scale * GK * n**4 * (rest - EK)
    return rest + i_ch / (leak_scale * GL)


def patch_rest(kind="squid", k_scale=1.0, leak_scale=1.0, e_leak=EL):
    def f(V):
        n, m, h = steady(V, kind)
        return GNA * m**3 * h * (V - ENA) + k_scale * GK * n**4 * (V - EK) + leak_scale * GL * (V - e_leak)
    lo, hi = -90.0, -50.0
    for _ in range(80):
        mid = 0.5 * (lo + hi)
        if f(lo) * f(mid) <= 0: hi = mid
        else: lo = mid
    return 0.5 * (lo + hi)


class Fibre:
    """lengths, diams (um); active (bool); cm (uF/cm2) and gpas (mS/cm2) per compartment;
    dens multiplies all squid channel densities at active compartments; k_scale multiplies
    potassium alone (0 = the node without potassium channels); leak_scale multiplies the
    leak, and `rest` (mV), if given, sets the leak's reversal so that the node rests there."""

    def __init__(self, lengths, diams, active, cm, gpas, Rcyt, dens=1.0, k_scale=1.0, kind="squid",
                 leak_scale=1.0, rest=None):
        self.Lc = np.asarray(lengths, float)
        self.D = np.asarray(diams, float)
        self.active = np.asarray(active, bool)
        area = np.pi * self.D * self.Lc * 1e-8                 # cm2
        self.C = np.asarray(cm, float) * area * 1e3            # nF
        self.gpas = np.asarray(gpas, float) * area * 1e3       # uS
        a = np.where(self.active, dens, 0.0) * area * 1e3
        self.gna_max, self.gk_max, self.gl_max = GNA * a, GK * k_scale * a, GL * leak_scale * a
        self.kind = kind
        self.e_leak = leak_reversal(kind, k_scale, leak_scale, rest)
        self.v_rest = patch_rest(kind, k_scale, leak_scale, self.e_leak)
        r = 0.5 * self.D * 1e-4
        Rhalf = Rcyt * (0.5 * self.Lc * 1e-4) / (np.pi * r**2)
        self.gax = 1e6 / (Rhalf[:-1] + Rhalf[1:])              # uS
        self.n = len(self.Lc)
        self.x = np.cumsum(self.Lc) - 0.5 * self.Lc            # centres, um

    def run(self, T, dt, celsius, stim_comp, stim_nA, stim_ms, record_every=0, stop_comp=None,
            closed=None, extra_I=None):
        """closed: compartments whose channels are held shut (for the safety-factor ratio).
        extra_I: (comp, nA, t0, t1) one more current pulse."""
        N, phi = self.n, rate_factor(celsius)
        V = np.full(N, self.v_rest)
        n0, m0, h0 = steady(self.v_rest, self.kind)
        n, m, h = np.full(N, n0), np.full(N, m0), np.full(N, h0)
        gna_max = self.gna_max.copy(); gk_max = self.gk_max.copy(); gl_max = self.gl_max.copy()
        if closed is not None:
            gna_max[closed] = 0.0; gk_max[closed] = 0.0
        epas = np.full(N, self.v_rest)       # a passive stretch rests at the fibre's rest
        eleak = np.full(N, self.e_leak)
        if closed is not None:
            eleak[closed] = self.v_rest      # a node with its channels shut keeps the fibre's rest
        cross = np.full(N, np.nan)
        peak = np.full(N, self.v_rest)
        above = V > VTH
        ab = np.zeros((3, N))
        diag_ax = np.zeros(N); diag_ax[:-1] += self.gax; diag_ax[1:] += self.gax
        ab[0, 1:] = -self.gax; ab[2, :-1] = -self.gax
        act = self.active
        rec_t, rec_V = [], []
        for k in range(int(round(T / dt))):
            t = k * dt
            Va = V[act]
            an, bn, am, bm, ah, bh = kinetics_rates(Va, self.kind)
            n[act] = an / (an + bn) + (n[act] - an / (an + bn)) * np.exp(-dt * phi * (an + bn))
            m[act] = am / (am + bm) + (m[act] - am / (am + bm)) * np.exp(-dt * phi * (am + bm))
            h[act] = ah / (ah + bh) + (h[act] - ah / (ah + bh)) * np.exp(-dt * phi * (ah + bh))
            gna = gna_max * m**3 * h
            gk = gk_max * n**4
            gion = gna + gk + gl_max + self.gpas
            rhs = self.C / dt * V + gna * ENA + gk * EK + gl_max * eleak + self.gpas * epas
            if t < stim_ms:
                rhs[stim_comp] += stim_nA
            if extra_I is not None and extra_I[2] <= t < extra_I[3]:
                rhs[extra_I[0]] += extra_I[1]
            ab[1] = self.C / dt + gion + diag_ax
            Vn = solve_banded((1, 1), ab, rhs)
            up = (Vn > VTH) & ~above & np.isnan(cross)
            if up.any():
                i = np.where(up)[0]
                cross[i] = t + dt * (VTH - V[i]) / (Vn[i] - V[i])
            above = Vn > VTH
            V = Vn
            np.maximum(peak, V, out=peak)
            if record_every and k % record_every == 0:
                rec_t.append(t + dt); rec_V.append(V.copy())
            if stop_comp is not None and not np.isnan(cross[stop_comp]):
                break
            if k % 200 == 0 and t > stim_ms + 0.5 and V.max() < self.v_rest + 15.0:
                break
        return dict(cross=cross, peak=peak, t=np.array(rec_t), V=np.array(rec_V))


def bare(D, length_um, dx, Rcyt=35.4, dens=1.0, active=True):
    N = int(round(length_um / dx))
    return Fibre([dx] * N, [D] * N, [active] * N, [CM_NODE] * N, [0.0 if active else GL] * N, Rcyt, dens)


def sheath_membranes(D_a, ratio):
    return 2.0 * (0.5 * (D_a / ratio - D_a)) / PERIOD_UM


def myelinated(D_a=2.6, L=329.0, n_nodes=None, ratio=0.62, node_len=1.0, seg=10, Rcyt=70.0,
               dens=25.0, load=1.0, k_scale=1.0, kind="squid", fibre_um=12000.0, thin=None,
               leak_scale=1.0, rest=None):
    """thin: (internode index, share of normal sheath kept) for one thinned internode."""
    if n_nodes is None:
        n_nodes = max(31, int(np.ceil(fibre_um / L)) + 1)
    layers = sheath_membranes(D_a, ratio)
    lengths, diams, active, cm, gp = [], [], [], [], []
    for i in range(n_nodes):
        lengths.append(node_len); diams.append(D_a); active.append(True); cm.append(CM_NODE * load); gp.append(0.0)
        if i < n_nodes - 1:
            share = thin[1] if (thin is not None and thin[0] == i) else 1.0
            for _ in range(seg):
                lengths.append(L / seg); diams.append(D_a); active.append(False)
                cm.append(CM_SHEATH / (layers * share)); gp.append(G_SHEATH / (layers * share))
    f = Fibre(lengths, diams, active, cm, gp, Rcyt, dens, k_scale, kind, leak_scale, rest)
    f.node_idx = np.where(f.active)[0]
    f.layers = layers
    return f


def speed(f, cross, i0, i1):
    """m/s from crossing times (um / ms = mm/s; / 1000 gives m/s)."""
    return (f.x[i1] - f.x[i0]) / (cross[i1] - cross[i0]) / 1000.0


def default_dt(celsius):
    return min(0.002, 0.02 / rate_factor(celsius))


def fibre_speed(celsius=20.0, dt=None, **kw):
    """Speed between the nodes at 1/4 and 3/4 of the fibre, or None if the spike does not get there."""
    f = myelinated(**kw)
    nodes = f.node_idx; nn = len(nodes)
    i0, i1 = nodes[nn // 4], nodes[(3 * nn) // 4]
    phi = rate_factor(celsius)
    r = f.run(T=60.0, dt=dt or default_dt(celsius), celsius=celsius, stim_comp=nodes[:3], stim_nA=3.0,
              stim_ms=0.1 / max(1.0, phi ** 0.5), stop_comp=i1)
    if np.isnan(r["cross"][i0]) or np.isnan(r["cross"][i1]):
        return None
    return float(speed(f, r["cross"], i0, i1))
