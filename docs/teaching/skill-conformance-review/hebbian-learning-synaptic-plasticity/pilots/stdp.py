"""Pair-based additive STDP onto one leaky integrate-and-fire singer (pilot; all settings [choice]).

The singer is hhlib.Integrator (copied unchanged from the Hodgkin-Huxley lesson's program).
Inputs are Poisson voices; each input spike adds w_i (uA/cm^2) to a synaptic current that decays
with tau_syn. STDP by traces: a pre trace (jump 1, decay tau_plus) read at every post spike gives
potentiation A_plus * trace; a post trace (jump 1, decay tau_minus) read at every pre spike gives
depression A_minus * trace. Weights are held in [0, w_max] (hard bounds).
Sign convention: delta t = t_post - t_pre; positive delta t (pre before post) potentiates.
"""
import numpy as np
from hhlib import Integrator

CELL = dict(C=1.0, gL=0.05, EL=-65.0, theta=-54.0, Vreset=-60.0, tref=2.0)  # tau_m 20 ms


def run(rates, T_s, rng, w0, w_max=0.15, A_plus=0.005, ratio=1.05, tau_plus=20.0, tau_minus=20.0,
        tau_syn=5.0, dt=0.25, plastic=True, shared=None, echo=None, record_every_s=10, record_pre=False):
    """rates: Hz per input (array). shared: (idx, c) the inputs in idx copy a common Poisson
    source with probability c per spike (rate kept). echo: (idx, delay_ms) inputs in idx fire a
    copy of each post spike after delay_ms (with prob 0.5), plus their own Poisson spikes."""
    n = len(rates)
    w = np.full(n, float(w0)) if np.isscalar(w0) else w0.astype(float).copy()
    A_plus_abs = A_plus * w_max; A_minus_abs = ratio * A_plus_abs
    cell = Integrator(shape=(), **CELL)
    I = 0.0; xpre = np.zeros(n); ypost = 0.0
    dsyn, dpre, dpost = np.exp(-dt / tau_syn), np.exp(-dt / tau_plus), np.exp(-dt / tau_minus)
    steps = int(round(T_s * 1000 / dt)); per_s = int(round(1000 / dt))
    p = rates * dt / 1000.0
    post_count = 0; hist = []; pending = []  # echo spikes: (step, idx)
    out_times = []; pre_ev = []
    if shared is not None:
        sidx, c = shared
        p_own = p.copy(); p_own[sidx] = p[sidx] * (1 - c)
        p_src = p[sidx].mean() / 1.0  # common source rate per step, each copies with prob c
    for k in range(steps):
        if k % per_s == 0:
            chunk = rng.random((per_s, n)) < (p_own if shared is not None else p)
            if shared is not None:
                src = rng.random(per_s) < p_src
                cop = (rng.random((per_s, len(sidx))) < c) & src[:, None]
                chunk[:, sidx] |= cop
        pre = chunk[k % per_s].copy()
        if echo is not None and pending and pending[0][0] == k:
            _, eidx = pending.pop(0); pre[eidx] = True
        I = I * dsyn + w @ pre
        if record_pre and pre.any():
            pre_ev.append((k * dt, np.flatnonzero(pre)))
        spk = bool(cell.step(I, dt))
        xpre = xpre * dpre; ypost *= dpost
        if plastic:
            w[pre] -= A_minus_abs * ypost
        xpre[pre] += 1.0
        if spk:
            post_count += 1; out_times.append(k * dt)
            ypost += 1.0
            if plastic:
                w += A_plus_abs * xpre
            if echo is not None:
                eidx, delay = echo[0], echo[1]
                pe = echo[2] if len(echo) > 2 else 0.5
                sel = eidx[rng.random(len(eidx)) < pe]
                pending.append((k + int(round(delay / dt)), sel))
        if plastic:
            np.clip(w, 0.0, w_max, out=w)
        if (k + 1) % (per_s * record_every_s) == 0:
            hist.append(dict(t_s=(k + 1) * dt / 1000, rate_hz=post_count / record_every_s, w_mean=float(w.mean())))
            post_count = 0
    if record_pre:
        return w, hist, np.array(out_times), pre_ev
    return w, hist, np.array(out_times)
