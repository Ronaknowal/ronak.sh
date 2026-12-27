"""Row 35 pilot 1: what does a wiring map predict about responses to a new stimulation?

Ground truth: a 120-cell rate network. The map (connectome) records who connects to whom and
how many synapses, plus a predicted sign per presynaptic cell. Hidden from the map: per-connection
efficacy scatter (sigma_q), per-cell thresholds/gains/time constants, gap junctions, and a
neuromodulatory state that scales inhibitory output.
Arms predict, for a new stimulation of 2 sensory cells, which other cells change rate.
"""
import sys, time, json
import numpy as np
from scipy.optimize import minimize

RMAX = 100.0  # Hz, ceiling of the rate curve [choice]


def make_world(seed, sigma_q=0.5, gap=True, n_s=20, n_i=80, n_o=20, modular=0.0):
    rng = np.random.default_rng(seed)
    N = n_s + n_i + n_o
    typ = np.array([0] * n_s + [1] * n_i + [2] * n_o)  # 0 sensory, 1 inter, 2 output
    inhib = np.zeros(N, bool)
    inter_idx = np.arange(n_s, n_s + n_i)
    inhib[rng.choice(inter_idx, int(0.3 * n_i), replace=False)] = True
    # connection probability by (post type, pre type)
    P = np.zeros((3, 3))
    P[1, 0] = 0.15  # sensory -> inter
    P[1, 1] = 0.08  # inter -> inter
    P[2, 1] = 0.12  # inter -> output
    P[2, 2] = 0.03
    P[1, 2] = 0.02
    prob = P[typ][:, typ]
    # modules: 4 modalities; cells of the same module connect (1+3*modular) times more, others (1-modular) [choice]
    mod_id = np.concatenate([np.repeat(np.arange(4), n_s // 4), rng.integers(0, 4, n_i), rng.integers(0, 4, n_o)])
    same = mod_id[:, None] == mod_id[None, :]
    prob = prob * np.where(same, 1 + 3 * modular, 1 - modular)
    conn = rng.random((N, N)) < prob
    np.fill_diagonal(conn, False)
    counts = np.where(conn, 1 + rng.negative_binomial(2, 2 / (2 + 4.0), (N, N)), 0)  # mean ~5
    q = np.exp(sigma_q * rng.standard_normal((N, N)) - sigma_q ** 2 / 2)
    sign = np.where(inhib, -1.0, 1.0)
    # inhibitory synapses a bit stronger per synapse [choice]
    unit = np.where(inhib, 1.5, 1.0)
    W = counts * q * (sign * unit)[None, :]
    # per-cell hidden properties
    theta = rng.normal(5.0, 3.0, N)       # threshold (input units)
    gain = np.exp(rng.normal(0, 0.3, N))   # slope multiplier
    tau = rng.uniform(10, 40, N)          # ms
    G = np.zeros((N, N))
    if gap:
        cand = np.triu(rng.random((N, N)) < 0.02, 1) & (typ[:, None] == 1) & (typ[None, :] == 1)
        G[cand] = rng.uniform(0.5, 2.0, cand.sum())
        G = G + G.T
    return dict(N=N, typ=typ, inhib=inhib, counts=counts, W=W, theta=theta, gain=gain, tau=tau,
                G=G, sign=sign, n_s=n_s, seed=seed)


def simulate(W, theta, gain, tau, G, stim, h0=6.0, k=0.25, mod=1.0, inhib=None, T=300.0, dt=1.0):
    """Euler integration of tau dr/dt = -r + clip(gain*(k*W r + gap + h - theta), 0, RMAX).
    Weights in 'input units per Hz' after k. mod scales inhibitory output (neuromodulation)."""
    N = len(theta)
    Weff = k * W.copy()
    if inhib is not None and mod != 1.0:
        Weff[:, inhib] *= mod
    Gsum = G.sum(1)
    h = h0 + stim
    r = np.zeros(N)
    acc = np.zeros(N); nacc = 0
    steps = int(T / dt)
    for s in range(steps):
        gapI = 0.05 * (G @ r - Gsum * r)
        x = gain * (Weff @ r * 0.1 + gapI + h - theta)
        target = np.clip(x * 4.0, 0, RMAX)
        r = r + dt / tau * (target - r)
        if s >= steps - 100:
            acc += r; nacc += 1
    return acc / nacc


def stim_vec(N, cells, amp=30.0):
    v = np.zeros(N); v[list(cells)] = amp; return v


def true_response(world, cells, mod=1.0):
    w = world
    base = simulate(w['W'], w['theta'], w['gain'], w['tau'], w['G'], np.zeros(w['N']), mod=mod, inhib=w['inhib'])
    resp = simulate(w['W'], w['theta'], w['gain'], w['tau'], w['G'], stim_vec(w['N'], cells), mod=mod, inhib=w['inhib'])
    return resp - base


def auc(score, label):
    pos = score[label]; neg = score[~label]
    if len(pos) == 0 or len(neg) == 0:
        return np.nan
    # Mann-Whitney with ties
    allv = np.concatenate([pos, neg])
    ranks = np.argsort(np.argsort(allv, kind='mergesort'), kind='mergesort').astype(float)
    # average ties
    order = np.argsort(allv, kind='mergesort'); sv = allv[order]
    r = np.empty(len(allv)); i = 0
    while i < len(sv):
        j = i
        while j + 1 < len(sv) and sv[j + 1] == sv[i]:
            j += 1
        r[order[i:j + 1]] = (i + j) / 2.0 + 1
        i = j + 1
    rp = r[:len(pos)].sum()
    return (rp - len(pos) * (len(pos) + 1) / 2) / (len(pos) * len(neg))


def score_pred(pred, truth, mask, crit=1.0):
    act = truth[mask] > crit
    inh = truth[mask] < -crit
    return auc(pred[mask], act), auc(-pred[mask], inh), np.corrcoef(pred[mask], truth[mask])[0, 1] if pred[mask].std() > 0 else 0.0


def run(seed, sigma_q, gap, mod_test=1.0, n_train=8, n_test=12, verbose=False):
    t0 = time.process_time()
    w = make_world(seed, sigma_q, gap)
    N, n_s = w['N'], w['n_s']
    rng = np.random.default_rng(seed + 7)
    sens = rng.permutation(n_s)
    pairs = [tuple(sens[2 * i:2 * i + 2]) for i in range(10)]
    # 10 disjoint pairs; plus random pairs to reach train+test
    allp = pairs + [tuple(rng.choice(n_s, 2, replace=False)) for _ in range(n_train + n_test - 10)]
    train, test = allp[:n_train], allp[n_train:n_train + n_test]
    Ytr = [true_response(w, c, 1.0) for c in train]
    Yte = [true_response(w, c, mod_test) for c in test]
    mask = w['typ'] > 0
    A = w['counts'] * w['sign'][None, :]  # signed map
    U = np.ones(N)
    res = {}
    # hand rule: one hop
    def onehop(c):
        return A[:, list(c)].sum(1)
    # counted rule: walks up to L with factor beta, tuned on train by mean corr
    An = A / max(np.abs(np.linalg.eigvals(A)).max(), 1e-9)
    def walks(c, beta, L):
        v = np.zeros(N); v[list(c)] = 1.0; out = np.zeros(N); cur = v
        for _ in range(L):
            cur = beta * An @ cur; out += cur
        return out
    best = None
    for beta in [0.3, 0.5, 0.7, 0.9, 1.0]:
        for L in [1, 2, 3, 4, 6]:
            s = np.nanmean([score_pred(walks(c, beta, L), y, mask)[2] for c, y in zip(train, Ytr)])
            if best is None or s > best[0]:
                best = (s, beta, L)
    _, beta, L = best
    # connectome model: uniform cells, one global k tuned on train (corr); base drive uniform
    def cmodel(c, k, Wmap=None):
        Wm = w['counts'] * w['sign'][None, :] * np.where(w['inhib'], 1.5, 1.0)[None, :] if Wmap is None else Wmap
        th = np.full(N, 5.0); ga = U; ta = np.full(N, 25.0)
        b = simulate(Wm, th, ga, ta, np.zeros((N, N)), np.zeros(N), k=k)
        r = simulate(Wm, th, ga, ta, np.zeros((N, N)), stim_vec(N, c), k=k)
        return r - b
    bestk = None
    for k in [0.05, 0.1, 0.2, 0.3, 0.4, 0.6]:
        s = np.nanmean([score_pred(cmodel(c, k), y, mask)[2] for c, y in zip(train, Ytr)])
        if bestk is None or s > bestk[0]:
            bestk = (s, k)
    k = bestk[1]
    # degree-preserving-ish shuffle: permute presynaptic partners within each row among same-type columns
    Wm = w['counts'] * w['sign'][None, :] * np.where(w['inhib'], 1.5, 1.0)[None, :]
    srng = np.random.default_rng(seed + 99)
    Wsh = Wm.copy()
    for i in range(N):
        for t in range(3):
            cols = np.where(w['typ'] == t)[0]
            Wsh[i, cols] = Wm[i, srng.permutation(cols)]
    # look-up rival: average training response
    meanY = np.mean(Ytr, 0)
    arms = {
        'one hop': onehop,
        'walks': lambda c: walks(c, beta, L),
        'map model': lambda c: cmodel(c, k),
        'shuffled map model': lambda c: cmodel(c, k, Wsh),
        'training average': lambda c: meanY,
        'limit (true model, train state)': lambda c: true_response(w, c, 1.0),
    }
    for name, f in arms.items():
        sc = np.array([score_pred(f(c), y, mask) for c, y in zip(test, Yte)])
        res[name] = np.nanmean(sc, 0).tolist()
    frac_act = np.mean([np.mean(y[mask] > 1.0) for y in Yte])
    frac_inh = np.mean([np.mean(y[mask] < -1.0) for y in Yte])
    return dict(seed=seed, sigma_q=sigma_q, gap=gap, mod_test=mod_test, beta=beta, L=L, k=k, frac_act=frac_act,
                frac_inh=frac_inh, res=res, cpu=time.process_time() - t0)


if __name__ == '__main__':
    out = []
    for sq, gap, mod in [(0.0, False, 1.0), (0.5, True, 1.0), (1.0, True, 1.0), (0.5, True, 0.3)]:
        for seed in [1, 2, 3]:
            r = run(seed, sq, gap, mod)
            out.append(r)
            print(json.dumps(r), flush=True)
