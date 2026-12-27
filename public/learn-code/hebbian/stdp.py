"""Pair-based additive STDP onto a leaky integrate-and-fire singer, many runs side by side.

The singer is hhlib.Integrator (the Hodgkin-Huxley lesson's program, copied byte for byte).
Voices are Poisson spike trains; each input spike adds w_i (uA/cm^2) to a synaptic current that
decays with tau_syn. The rule is applied with two traces:
  * a pre trace per voice (jumps by 1 at the voice's spike, decays with tau_plus), read at every
    spike of the singer: w_i += A_plus * trace_i          (pre before post: potentiation)
  * a post trace (jumps by 1 at the singer's spike, decays with tau_minus), read at every spike of
    voice i: w_i -= A_minus * trace_post                    (post before pre: depression)
The lag is t_post - t_pre: a positive lag strengthens, a negative lag weakens.
Weights are held in [0, w_max]. Every setting below is a choice made for this lesson.

All runs in one call share the time loop: arrays have shape (runs, voices).
"""
import numpy as np
from hhlib import Integrator

CELL = dict(C=1.0, gL=0.05, EL=-65.0, theta=-54.0, Vreset=-60.0, tref=2.0)   # tau_m = 20 ms
DEFAULTS = dict(w_max=0.15, A_plus=0.005, ratio=1.05, tau_plus=20.0, tau_minus=20.0, tau_syn=5.0, dt=0.25)


def simulate(seeds, T_s, n=200, rate_hz=10.0, w0=0.05, plastic=True, section=None, echo=None,
             ratio=None, record_every_s=None, bins_ms=(), keep_spikes=False, **kw):
    """Run len(seeds) singers for T_s seconds.

    section: (indices, correlation): those voices copy a shared source spike with probability
             `correlation` (their rate stays rate_hz).
    echo:    (indices, delay_ms, probability): after each spike of the singer, each echo voice fires
             once delay_ms later with that probability, on top of its own Poisson spikes at rate_hz,
             so echo voices sing a little faster than rate_hz; their measured rate is returned.
    ratio:   A_minus * tau_minus / (A_plus * tau_plus); one value, or one per run.
    bins_ms: bin widths for the rate rule (covariance of counts, frozen weights).
    Returns a dict of arrays.
    """
    p = dict(DEFAULTS); p.update(kw)
    S, dt = len(seeds), p['dt']
    rngs = [np.random.default_rng(s) for s in seeds]
    rate = np.broadcast_to(np.asarray(rate_hz, float), (S,)).copy()
    rat = np.broadcast_to(np.asarray(p['ratio'] if ratio is None else ratio, float), (S,)).copy()
    A_plus = p['A_plus'] * p['w_max']
    A_minus = (rat * p['tau_plus'] / p['tau_minus']) * A_plus          # (S,)
    w = np.full((S, n), float(w0))
    cell = Integrator(shape=(S,), **CELL)
    I = np.zeros(S); xpre = np.zeros((S, n)); ypost = np.zeros(S)
    dsyn, dpre, dpost = np.exp(-dt / p['tau_syn']), np.exp(-dt / p['tau_plus']), np.exp(-dt / p['tau_minus'])
    steps = int(round(T_s * 1000 / dt)); per_s = int(round(1000 / dt))
    pstep = rate * dt / 1000.0                                           # (S,)
    own = np.broadcast_to(pstep[:, None], (S, n)).copy()
    if section is not None:
        sidx, corr = section
        own[:, sidx] *= (1 - corr)
    if echo is not None:
        eidx, delay_ms, pe = echo
        d = int(round(delay_ms / dt))
        ring = np.zeros((d + 1, S), bool)
    drift = np.zeros((S, n))                                              # summed rule increments
    post_n = np.zeros(S); pre_n = np.zeros((S, n)); window_n = np.zeros(S)
    hist = []
    rr = {b: dict(steps=int(round(b / dt)), kp=np.zeros((S, n)), kq=np.zeros(S), spp=np.zeros((S, n)), sp=np.zeros((S, n)), sq=np.zeros(S), nb=0) for b in bins_ms}
    spikes_post = [[] for _ in range(S)] if keep_spikes else None
    spikes_pre = [] if keep_spikes else None                             # run 0 only: (time ms, voice indices)
    for k in range(steps):
        if k % per_s == 0:
            chunk = np.stack([rng.random((per_s, n)) < own[i] for i, rng in enumerate(rngs)], axis=1)
            if section is not None:
                src = np.stack([rng.random(per_s) < pstep[i] for i, rng in enumerate(rngs)], axis=1)   # (per_s, S)
                cop = np.stack([rng.random((per_s, len(sidx))) < corr for rng in rngs], axis=1)
                chunk[:, :, sidx] |= cop & src[:, :, None]
            if echo is not None:
                eu = np.stack([rng.random((per_s, len(eidx))) < pe for rng in rngs], axis=1)
        pre = chunk[k % per_s].copy()
        if echo is not None:
            fired = ring[k % (d + 1)]
            if fired.any():
                pre[:, eidx] |= eu[k % per_s] & fired[:, None]
            ring[k % (d + 1)] = False
        I = I * dsyn + (w * pre).sum(1)
        spk = cell.step(I, dt)
        xpre *= dpre; ypost *= dpost
        dep = A_minus[:, None] * ypost[:, None] * pre
        drift -= dep
        if plastic:
            w -= dep
        xpre += pre
        pre_n += pre
        if keep_spikes and pre[0].any():
            spikes_pre.append((k * dt, np.flatnonzero(pre[0])))
        if spk.any():
            pot = A_plus * xpre * spk[:, None]
            drift += pot
            if plastic:
                w += pot
            ypost += spk
            post_n += spk; window_n += spk
            if echo is not None:
                ring[(k + d) % (d + 1)] |= spk
            if keep_spikes:
                for i in np.flatnonzero(spk):
                    spikes_post[i].append(k * dt)
        if plastic:
            np.clip(w, 0.0, p['w_max'], out=w)
        for b in rr.values():
            b['kp'] += pre; b['kq'] += spk
            if (k + 1) % b['steps'] == 0:
                b['spp'] += b['kp'] * b['kq'][:, None]; b['sp'] += b['kp']; b['sq'] += b['kq']; b['nb'] += 1
                b['kp'][:] = 0; b['kq'][:] = 0
        if record_every_s and (k + 1) % (per_s * record_every_s) == 0:
            hist.append(dict(t_s=(k + 1) * dt / 1000, rate_hz=(window_n / record_every_s).tolist(), w_mean=w.mean(1).tolist()))
            window_n[:] = 0
    out = dict(w=w, w_max=p['w_max'], post_rate_hz=post_n / T_s, pre_rate_hz=pre_n / T_s,
               drift_per_s=drift / T_s, hist=hist)
    for bw, b in rr.items():
        nb = b['nb']
        out[f'rate_rule_{bw}ms'] = b['spp'] / nb - (b['sp'] / nb) * (b['sq'] / nb)[:, None]
    if keep_spikes:
        out['spikes_post0'] = np.array(spikes_post[0]); out['spikes_pre0'] = spikes_pre
    return out


def correlogram(post_ms, pre_events, groups, T_s, half_ms=50, bin_ms=1.0):
    """Pre-post pairs per second per voice per lag bin, lag = t_post - t_pre, for each group."""
    edges = np.arange(-half_ms, half_ms + bin_ms, bin_ms)
    h = {g: np.zeros(len(edges) - 1) for g in groups}
    who = {}
    for g, idx in groups.items():
        for i in idx:
            who[int(i)] = g
    post = np.asarray(post_ms)
    for t, idx in pre_events:
        lo, hi = np.searchsorted(post, [t - half_ms, t + half_ms])
        lags = post[lo:hi] - t
        if len(lags) == 0:
            continue
        cnt = np.histogram(lags, edges)[0]
        for i in idx:
            g = who.get(int(i))
            if g is not None:
                h[g] += cnt
    return edges, {g: h[g] / (T_s * len(groups[g])) for g in groups}
