"""A spiking E/I network of leaky integrate-and-fire cells (current-based synapses, fixed in-degree).
Voltages in mV measured from rest; time in ms; rates in Hz.

Membrane (Brunel's noise convention): tau_m dV/dt = -V + mu_ext + xE - xI + sig_ext*sqrt(tau_m)*xi
Synaptic currents (mV): tau_syn dx/dt = -x; a presynaptic spike adds dV * tau_m / tau_syn, so the
mean of x over a train at rate R from k inputs is tau_m * dV * k * R (tau_m in s, R in Hz).
Keys: dV_ab is the jump (mV) a spike of population b causes in a cell of a (target first);
k_E, k_I inputs per cell; mu_ext_*, sig_ext_* the outside drive and noise (mV).
"""
import numpy as np
from scipy import sparse

THETA, V_RESET = 20.0, 10.0


def default_params():
    return dict(NE=800, NI=200, k_E=80, k_I=20,
                dV_EE=0.5, dV_IE=0.5, dV_EI=3.0, dV_II=3.0,  # jumps in mV, target first: E<-E, I<-E, E<-I, I<-I
                tau_m_E=20.0, tau_m_I=10.0, tau_syn_E=3.0, tau_syn_I=6.0, tref=2.0, delay=1.5,
                mu_ext_E=20.0, mu_ext_I=16.0, sig_ext_E=4.0, sig_ext_I=4.0, dt=0.1, T=1500.0, burn=300.0)


def build_wiring(p, rng):
    NE, NI, N = p['NE'], p['NI'], p['NE'] + p['NI']
    rows_E, cols_E, rows_I, cols_I = [], [], [], []
    for i in range(N):
        rows_E.append(np.full(p['k_E'], i)); cols_E.append(rng.choice(NE, p['k_E'], replace=False))
        rows_I.append(np.full(p['k_I'], i)); cols_I.append(NE + rng.choice(NI, p['k_I'], replace=False))
    rE, cE = np.concatenate(rows_E), np.concatenate(cols_E)
    rI, cI = np.concatenate(rows_I), np.concatenate(cols_I)
    WE = sparse.csc_matrix((np.ones(len(rE)), (rE, cE)), shape=(N, N))
    WI = sparse.csc_matrix((np.ones(len(rI)), (rI, cI)), shape=(N, N))
    return WE, WI


def simulate(p, seed, drive=None, record_cells=0, record_currents=False):
    """drive(t_ms) -> (dmuE, dmuI) added to the external means. Returns dict."""
    rng = np.random.default_rng(seed)
    NE, NI = p['NE'], p['NI']; N = NE + NI
    WE, WI = build_wiring(p, rng)
    isE = np.arange(N) < NE
    tau = np.where(isE, p['tau_m_E'], p['tau_m_I'])
    mu0 = np.where(isE, p['mu_ext_E'], p['mu_ext_I'])
    sig = np.where(isE, p['sig_ext_E'], p['sig_ext_I'])
    JfromE = np.where(isE, p['dV_EE'], p['dV_IE'])  # weight onto this cell from an E spike
    JfromI = np.where(isE, p['dV_EI'], p['dV_II'])
    dt = p['dt']; nsteps = int(round(p['T'] / dt)); dsteps = max(1, int(round(p['delay'] / dt)))
    kE = JfromE * tau / p['tau_syn_E']; kI = JfromI * tau / p['tau_syn_I']
    aE, aI = np.exp(-dt / p['tau_syn_E']), np.exp(-dt / p['tau_syn_I'])
    am = np.exp(-dt / tau)
    V = rng.uniform(0, THETA, N); xE = np.zeros(N); xI = np.zeros(N)
    refr = np.zeros(N, dtype=np.int32); nref = int(round(p['tref'] / dt))
    buf = [np.zeros(N, dtype=bool) for _ in range(dsteps)]
    countE = np.zeros(nsteps, dtype=np.int32); countI = np.zeros(nsteps, dtype=np.int32)
    cells = np.r_[np.arange(record_cells), NE + np.arange(record_cells)] if record_cells else None
    spikes = [] ; curE = []; curI = []
    noise_amp = sig * np.sqrt((1 - am ** 2) / 2.0)  # exact OU step for free SD sigma/sqrt(2)
    for k in range(nsteps):
        t = k * dt
        old = buf[k % dsteps]
        if old.any():
            sE = old[:NE]; sI = old[NE:]
            if sE.any(): xE += kE * np.asarray(WE[:, np.flatnonzero(sE)].sum(axis=1)).ravel()
            if sI.any(): xI += kI * np.asarray(WI[:, NE + np.flatnonzero(sI)].sum(axis=1)).ravel()
        mu = mu0.copy()
        if drive is not None:
            dE, dI = drive(t); mu[:NE] += dE; mu[NE:] += dI
        inp = mu + xE - xI
        V = inp + (V - inp) * am + noise_amp * rng.standard_normal(N)
        V[refr > 0] = V_RESET; refr[refr > 0] -= 1
        s = V >= THETA
        V[s] = V_RESET; refr[s] = nref
        buf[k % dsteps] = s
        countE[k] = s[:NE].sum(); countI[k] = s[NE:].sum()
        if cells is not None:
            for c in np.flatnonzero(s[cells]): spikes.append((t, int(cells[c])))
        if record_currents and k % 10 == 0:
            curE.append(xE[:NE].mean()); curI.append(xI[:NE].mean())
        xE *= aE; xI *= aI
    out = dict(countE=countE, countI=countI, dt=dt)
    if cells is not None: out['spikes'] = spikes
    if record_currents: out['curE'] = np.array(curE); out['curI'] = np.array(curI)
    return out


def mean_rates(out, p, t0=None, t1=None):
    dt = out['dt']; t0 = p['burn'] if t0 is None else t0; t1 = p['T'] if t1 is None else t1
    a, b = int(t0 / dt), int(t1 / dt); dur = (t1 - t0) / 1000.0
    return out['countE'][a:b].sum() / p['NE'] / dur, out['countI'][a:b].sum() / p['NI'] / dur


def pop_rate(out, p, which='E', bin_ms=1.0):
    c = out['countE'] if which == 'E' else out['countI']; n = p['NE'] if which == 'E' else p['NI']
    m = int(round(bin_ms / out['dt'])); L = len(c) // m
    return c[:L * m].reshape(L, m).sum(1) / n / (bin_ms / 1000.0)
