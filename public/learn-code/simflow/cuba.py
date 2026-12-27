"""NumPy stand-in for Brian2's CUBA example (Brette et al. 2007, benchmark 2).

Taken from the Brian2 documentation's example: 4000 cells, taum 20 ms, taue 5 ms, taui 10 ms,
Vt -50 mV, Vr -60 mV, El -49 mV, refractory 5 ms (v held: "unless refractory"),
we = 60*0.27/10 mV, wi = -20*4.5/10 mV, excitatory sources i < 3200, p = 0.02 for every pair,
v started uniformly between Vr and Vt, ge = gi = 0, 1 s.
Schedule as Brian2's default: state update, threshold, synapses (add weights), reset.
Refractoriness is counted in whole steps (round(5 ms / dt)).
"""
import numpy as np

P = dict(N=4000, NE=3200, taum=20.0, taue=5.0, taui=10.0, Vt=-50.0, Vr=-60.0, El=-49.0,
         tref=5.0, we=60 * 0.27 / 10, wi=-20 * 4.5 / 10, p=0.02)


def wire(seed, N=P["N"], p=P["p"]):
    """Each ordered pair (i, j) connected with probability p (self-pairs allowed, as connect(p=...)).
    Returns CSR: for source i, targets tgt[ptr[i]:ptr[i+1]]."""
    rng = np.random.default_rng([seed, 1])
    counts = rng.binomial(N, p, size=N)
    tgt = np.concatenate([rng.choice(N, size=c, replace=False) for c in counts])
    ptr = np.concatenate([[0], np.cumsum(counts)])
    return ptr, tgt


def run(seed, dt, T=1000.0, method="exact", wiring=None, v0_shift=None, prm=P):
    N, NE = prm["N"], prm["NE"]
    ptr, tgt = wiring if wiring is not None else wire(seed, N, prm["p"])
    rng = np.random.default_rng([seed, 2])
    v = prm["Vr"] + rng.random(N) * (prm["Vt"] - prm["Vr"])
    if v0_shift is not None:
        v = v + v0_shift
    ge = np.zeros(N); gi = np.zeros(N)
    nref = int(round(prm["tref"] / dt))
    ref = np.zeros(N, int)
    tm, te, ti, El = prm["taum"], prm["taue"], prm["taui"], prm["El"]
    am, ae, ai = np.exp(-dt / tm), np.exp(-dt / te), np.exp(-dt / ti)
    ce = te / (te - tm) * (ae - am)          # exact response of v to ge over one step
    ci = ti / (ti - tm) * (ai - am)
    steps = int(round(T / dt))
    spk_t, spk_i = [], []
    for k in range(steps):
        free = ref == 0
        if method == "exact":
            vn = El + (v - El) * am + ge * ce + gi * ci
        else:  # forward Euler on all three
            vn = v + dt * (ge + gi - (v - El)) / tm
        ge = ge * ae if method == "exact" else ge - dt * ge / te
        gi = gi * ai if method == "exact" else gi - dt * gi / ti
        v = np.where(free, vn, v)
        ref = np.maximum(ref - 1, 0)
        fired = np.flatnonzero(v > prm["Vt"])
        if fired.size:
            spk_t.append(np.full(fired.size, (k + 1) * dt)); spk_i.append(fired)
            for src, add in ((fired[fired < NE], prm["we"]), (fired[fired >= NE], prm["wi"])):
                if src.size:
                    idx = np.concatenate([tgt[ptr[s]:ptr[s + 1]] for s in src])
                    cnt = np.bincount(idx, minlength=N)
                    if add > 0: ge += cnt * add
                    else: gi += cnt * add
            v[fired] = prm["Vr"]
            ref[fired] = nref
    t = np.concatenate(spk_t) if spk_t else np.zeros(0)
    i = np.concatenate(spk_i) if spk_i else np.zeros(0, int)
    return t, i


def stats(t, i, N=P["N"], t0=100.0, T=1000.0):
    m = t >= t0
    rate = m.sum() / N / ((T - t0) / 1000.0)
    # CV of ISI over cells with at least 3 spikes after t0
    order = np.lexsort((t[m], i[m])); tt = t[m][order]; ii = i[m][order]
    same = ii[1:] == ii[:-1]
    isi = np.diff(tt)[same]; owner = ii[1:][same]
    cvs = []
    if isi.size:
        for c in np.unique(owner):
            x = isi[owner == c]
            if x.size >= 2: cvs.append(x.std() / x.mean())
    return rate, (np.mean(cvs) if cvs else np.nan)
