"""Pilot library: a spiking E/I network of leaky integrate-and-fire cells and the rate model
that stands for it. Voltages in mV measured from rest; time in ms; rates in Hz.

Membrane (Brunel's noise convention):  tau_m dV/dt = -V + mu_ext + xE - xI + sigma*sqrt(tau_m)*xi
Synaptic currents (mV): tau_s dx/dt = -x ; a presynaptic spike adds J * tau_m / tau_s, so the
mean of x is tau_m * J * K * r (tau_m in s, r in Hz).
"""
import numpy as np
from scipy import sparse
from scipy.special import erfcx
from scipy.integrate import quad

THETA, V_RESET = 20.0, 10.0


def default_params():
    return dict(NE=800, NI=200, KE=80, KI=20,
                JEE=0.5, JIE=0.5, JEI=3.0, JII=3.0,  # J_post,pre in mV; E->E, E->I, I->E, I->I
                tauE=20.0, tauI=10.0, tausE=3.0, tausI=6.0, tref=2.0, delay=1.5,
                muE=20.0, muI=16.0, sigE=4.0, sigI=4.0, dt=0.1, T=1500.0, burn=300.0)


def build_wiring(p, rng):
    NE, NI, N = p['NE'], p['NI'], p['NE'] + p['NI']
    rows_E, cols_E, rows_I, cols_I = [], [], [], []
    for i in range(N):
        rows_E.append(np.full(p['KE'], i)); cols_E.append(rng.choice(NE, p['KE'], replace=False))
        rows_I.append(np.full(p['KI'], i)); cols_I.append(NE + rng.choice(NI, p['KI'], replace=False))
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
    tau = np.where(isE, p['tauE'], p['tauI'])
    mu0 = np.where(isE, p['muE'], p['muI'])
    sig = np.where(isE, p['sigE'], p['sigI'])
    JfromE = np.where(isE, p['JEE'], p['JIE'])  # weight onto this cell from an E spike
    JfromI = np.where(isE, p['JEI'], p['JII'])
    dt = p['dt']; nsteps = int(round(p['T'] / dt)); dsteps = max(1, int(round(p['delay'] / dt)))
    kE = JfromE * tau / p['tausE']; kI = JfromI * tau / p['tausI']
    aE, aI = np.exp(-dt / p['tausE']), np.exp(-dt / p['tausI'])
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


# ---- the rate model -----------------------------------------------------------------------
def siegert(mu, sigma, tau, tref=2.0):
    """Stationary rate (Hz) of a LIF with white-noise input, Brunel convention."""
    if sigma <= 1e-9:
        if mu <= THETA: return 0.0
        return 1000.0 / (tref + tau * np.log((mu - V_RESET) / (mu - THETA)))
    lo, hi = (V_RESET - mu) / sigma, (THETA - mu) / sigma
    if hi > 12: return 0.0
    val, _ = quad(lambda u: erfcx(-u), lo, hi, limit=200)
    return 1000.0 / (tref + tau * np.sqrt(np.pi) * val)


def mean_inputs(p, rE, rI):
    tE, tI = p['tauE'] / 1000.0, p['tauI'] / 1000.0
    hE = p['muE'] + tE * (p['JEE'] * p['KE'] * rE - p['JEI'] * p['KI'] * rI)
    hI = p['muI'] + tI * (p['JIE'] * p['KE'] * rE - p['JII'] * p['KI'] * rI)
    return hE, hI


def rec_sigma(p, rE, rI, track_var):
    if not track_var: return p['sigE'], p['sigI']
    tE, tI = p['tauE'] / 1000.0, p['tauI'] / 1000.0
    vE = p['sigE'] ** 2 + tE * (p['JEE'] ** 2 * p['KE'] * rE + p['JEI'] ** 2 * p['KI'] * rI)
    vI = p['sigI'] ** 2 + tI * (p['JIE'] ** 2 * p['KE'] * rE + p['JII'] ** 2 * p['KI'] * rI)
    return np.sqrt(vE), np.sqrt(vI)


def rate_fixed_point(p, r0=(5.0, 10.0), track_var=False, iters=4000, step=0.05):
    rE, rI = r0
    for _ in range(iters):
        hE, hI = mean_inputs(p, rE, rI); sE, sI = rec_sigma(p, rE, rI, track_var)
        FE = siegert(hE, sE, p['tauE'], p['tref']); FI = siegert(hI, sI, p['tauI'], p['tref'])
        rE += step * (FE - rE); rI += step * (FI - rI)
    return rE, rI
