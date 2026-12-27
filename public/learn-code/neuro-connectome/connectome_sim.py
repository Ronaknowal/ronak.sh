"""What does a wiring map predict? A simulated mini-brain, its map, and the arms that predict from it.

Ground truth: 120 rate cells (20 sensory in 4 senses, 80 interneurons of which 24 inhibit, 20 output cells) in
4 modules. The map records which cells connect, the synapse count N_syn,ij of each connection and a sign per
presynaptic cell. Hidden from the map: a per-connection efficacy (log-normal, mean 1, spread sigma_q), each cell's
threshold, gain and time constant, gap junctions between interneurons, and a state dial that scales inhibitory output.

Each run stimulates pairs of sensory cells of one sense. Training stimulations tune every arm's settings; test
stimulations are scored once. Every number is a [choice] of this simulation; nothing is a measurement of tissue.

Usage:
  python connectome_sim.py --cond NAME --seeds 3501-3520 --out runs_NAME.jsonl
  python connectome_sim.py --export-lab2 3501 --out lab2.json
Conditions are listed in CONDITIONS below. One thread is enough (set OMP_NUM_THREADS=1).
"""
import argparse, json, time
import numpy as np

R_MAX = 100.0  # Hz, ceiling of the rate curve

# name: (sigma_q, gap, modular, state_test, n_train_per_sense, miss, false_share, sign_err, dt_ms)
CONDITIONS = {
    'base':           (0.5, True, 0.6, 1.0, 2, 0.0, 0.0, 0.0, 1.0),
    'spread0_gap':    (0.0, True, 0.6, 1.0, 2, 0.0, 0.0, 0.0, 1.0),
    'spread0_nogap':  (0.0, False, 0.6, 1.0, 2, 0.0, 0.0, 0.0, 1.0),
    'spread05_nogap': (0.5, False, 0.6, 1.0, 2, 0.0, 0.0, 0.0, 1.0),
    'spread1_gap':    (1.0, True, 0.6, 1.0, 2, 0.0, 0.0, 0.0, 1.0),
    'spread1_nogap':  (1.0, False, 0.6, 1.0, 2, 0.0, 0.0, 0.0, 1.0),
    'modular0':       (0.5, True, 0.0, 1.0, 2, 0.0, 0.0, 0.0, 1.0),
    'train1':         (0.5, True, 0.6, 1.0, 1, 0.0, 0.0, 0.0, 1.0),
    'train5':         (0.5, True, 0.6, 1.0, 5, 0.0, 0.0, 0.0, 1.0),
    'err_miss12':     (0.5, True, 0.6, 1.0, 2, 0.12, 0.0, 0.0, 1.0),
    'err_miss25':     (0.5, True, 0.6, 1.0, 2, 0.25, 0.0, 0.0, 1.0),
    'err_false1':     (0.5, True, 0.6, 1.0, 2, 0.0, 0.01, 0.0, 1.0),
    'err_sign6':      (0.5, True, 0.6, 1.0, 2, 0.0, 0.0, 0.06, 1.0),
    'err_realistic':  (0.5, True, 0.6, 1.0, 2, 0.25, 0.01, 0.06, 1.0),
    'err_heavy':      (0.5, True, 0.6, 1.0, 2, 0.5, 0.03, 0.15, 1.0),
    'state03':        (0.5, True, 0.6, 0.3, 2, 0.0, 0.0, 0.0, 1.0),
    'state06':        (0.5, True, 0.6, 0.6, 2, 0.0, 0.0, 0.0, 1.0),
    'base_dt05':      (0.5, True, 0.6, 1.0, 2, 0.0, 0.0, 0.0, 0.5),
}

GRID_WALKS = [(b, L) for b in [0.02, 0.05, 0.1, 0.2, 0.3, 0.5, 0.7, 0.9, 1.0, 1.2] for L in [1, 2, 3, 4, 6, 8]]
GRID_KMAP = [0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.3, 0.5, 0.8, 1.2, 2.0]
GRID_OP = [(k, m) for k in [0.01, 0.02, 0.05, 0.1, 0.2, 0.3, 0.5] for m in [0.0, 0.1, 0.25, 0.5, 2.0, 5.0, 10.0, 20.0, 40.0]]
MU_0 = 6.0      # baseline drive to every cell (input units)
STIM = 30.0     # extra drive to a stimulated cell
CRIT = 1.0      # Hz: a cell "rises" or "falls" when its rate changes by more than this
INHIB_UNIT = 1.5  # inhibitory synapses count 1.5 times, in the truth and in the map


def make_world(seed, sigma_q=0.5, gap=True, modular=0.6, n_s=20, n_i=80, n_o=20):
    rng = np.random.default_rng(seed)
    N = n_s + n_i + n_o
    typ = np.array([0] * n_s + [1] * n_i + [2] * n_o)          # 0 sensory, 1 inter, 2 output
    inhib = np.zeros(N, bool)
    inhib[rng.choice(np.arange(n_s, n_s + n_i), int(0.3 * n_i), replace=False)] = True
    P = np.zeros((3, 3))                                        # P[post type, pre type]
    P[1, 0], P[1, 1], P[2, 1], P[2, 2], P[1, 2] = 0.15, 0.08, 0.12, 0.03, 0.02
    prob = P[typ][:, typ]
    module = np.concatenate([np.repeat(np.arange(4), n_s // 4), rng.integers(0, 4, n_i), rng.integers(0, 4, n_o)])
    same = module[:, None] == module[None, :]
    prob = prob * np.where(same, 1 + 3 * modular, 1 - modular)  # mean density unchanged with 4 modules
    conn = rng.random((N, N)) < prob
    np.fill_diagonal(conn, False)
    n_syn = np.where(conn, 1 + rng.negative_binomial(2, 2 / 6.0, (N, N)), 0)   # mean about 5 synapses
    eff = np.exp(sigma_q * rng.standard_normal((N, N)) - sigma_q ** 2 / 2)       # hidden efficacy, mean 1
    sign = np.where(inhib, -1.0, 1.0)
    unit = np.where(inhib, INHIB_UNIT, 1.0)
    W = n_syn * eff * (sign * unit)[None, :]                    # w_ij, target i first
    theta = rng.normal(5.0, 3.0, N)
    gain = np.exp(rng.normal(0, 0.3, N))
    tau = rng.uniform(10, 40, N)                                # ms
    G = np.zeros((N, N))
    if gap:
        cand = np.triu(rng.random((N, N)) < 0.02, 1) & (typ[:, None] == 1) & (typ[None, :] == 1)
        G[cand] = rng.uniform(0.5, 2.0, cand.sum())
        G = G + G.T
    return dict(N=N, typ=typ, inhib=inhib, module=module, n_syn=n_syn, W=W, theta=theta, gain=gain,
                tau=tau, G=G, sign=sign, n_s=n_s)


def simulate(W, theta, gain, tau, G, stims, k_map=0.25, state=1.0, inhib=None, dt=1.0, T=300.0):
    """tau dR/dt = -R + clip(4 gain (k_map 0.1 W R + gap + mu_0 + stim - theta), 0, R_MAX), several stimulations at
    once (columns of stims). Returns the mean rate over the last 100 ms. state scales inhibitory output."""
    Weff = k_map * 0.1 * W
    if inhib is not None and state != 1.0:
        Weff = Weff.copy(); Weff[:, inhib] *= state
    Gs = G.sum(1)[:, None]
    hasgap = bool(G.any())
    N, B = stims.shape
    R = np.zeros((N, B)); acc = np.zeros((N, B))
    steps = int(round(T / dt)); last = int(round(100.0 / dt))
    g, th, a = gain[:, None], theta[:, None], dt / tau[:, None]
    drive = MU_0 + stims - th
    for s in range(steps):
        x = Weff @ R + drive
        if hasgap:
            x = x + 0.05 * (G @ R - Gs * R)
        R = R + a * (np.clip(4.0 * g * x, 0, R_MAX) - R)
        if s >= steps - last:
            acc += R
    return acc / last


def stim_matrix(N, cell_sets):
    S = np.zeros((N, len(cell_sets) + 1))                       # column 0: no stimulation (rest)
    for b, cells in enumerate(cell_sets):
        S[list(cells), b + 1] = STIM
    return S


def responses(w, cell_sets, state=1.0, dt=1.0):
    out = simulate(w['W'], w['theta'], w['gain'], w['tau'], w['G'], stim_matrix(w['N'], cell_sets),
                   k_map=0.25, state=state, inhib=w['inhib'], dt=dt)
    return out[:, 1:] - out[:, :1], out[:, 0]


def degrade_map(w, seed, miss=0.0, false_share=0.0, sign_err=0.0):
    rng = np.random.default_rng(seed + 555)
    N = w['N']
    n_syn = rng.binomial(w['n_syn'], 1 - miss) if miss > 0 else w['n_syn'].copy()
    if false_share > 0:
        n_new = int(false_share * (w['n_syn'] > 0).sum())
        free = np.flatnonzero((w['n_syn'] == 0) & ~np.eye(N, dtype=bool) & (w['typ'][:, None] > 0))
        pick = rng.choice(free, n_new, replace=False)
        n_syn.flat[pick] = rng.integers(1, 3, n_new)
    sign = w['sign'].copy()
    if sign_err > 0:
        inter = np.flatnonzero(w['typ'] == 1)
        sign[rng.choice(inter, int(round(sign_err * len(inter))), replace=False)] *= -1
    return n_syn, sign


def auc(score, label):
    """ROC area with ties counted as one half (Mann-Whitney)."""
    pos, neg = score[label], score[~label]
    if len(pos) == 0 or len(neg) == 0:
        return float('nan')
    allv = np.concatenate([pos, neg]); order = np.argsort(allv, kind='mergesort'); sv = allv[order]
    r = np.empty(len(allv)); i = 0
    while i < len(sv):
        j = i
        while j + 1 < len(sv) and sv[j + 1] == sv[i]:
            j += 1
        r[order[i:j + 1]] = (i + j) / 2.0 + 1; i = j + 1
    return float((r[:len(pos)].sum() - len(pos) * (len(pos) + 1) / 2) / (len(pos) * len(neg)))


def corr(p, t):
    return float(np.corrcoef(p, t)[0, 1]) if p.std() > 0 and t.std() > 0 else 0.0


def scores(P, Y, mask, LOOK):
    """P, Y, LOOK: cells x test stimulations. Returns mean over stimulations of
    [correlation, rise area, fall area, rise area among cells the look-up expects not to move]."""
    out = []
    for b in range(Y.shape[1]):
        p, t, lk = P[mask, b], Y[mask, b], LOOK[mask, b]
        un = np.abs(lk) < CRIT
        out.append([corr(p, t), auc(p, t > CRIT), auc(-p, t < -CRIT),
                    auc(p[un], t[un] > CRIT) if un.sum() > 3 else float('nan')])
    return np.nanmean(np.array(out, float), 0).tolist()


def run(seed, cond, keep=False, mixed=False):
    """One run. mixed=True (not used by the lesson's runs) replaces each test pair by one cell of its sense and one
    of the next sense; the look-up then averages the two senses' past responses."""
    sigma_q, gap, modular, state_test, n_per, miss, false_share, sign_err, dt = CONDITIONS[cond]
    t0 = time.process_time()
    w = make_world(seed, sigma_q, gap, modular)
    N, mask = w['N'], w['typ'] > 0
    rng = np.random.default_rng(seed + 7)
    train, test = [], []
    for m in range(4):
        pairs = [(5 * m + a, 5 * m + b) for a in range(5) for b in range(a + 1, 5)]
        pairs = [pairs[i] for i in rng.permutation(len(pairs))]
        train += [(m, p) for p in pairs[:n_per]]
        test += [(m, p) for p in pairs[n_per:n_per + 3]]
    if mixed:
        test = [(m, (p[0], 5 * ((m + 1) % 4) + p[1] % 5)) for m, p in test]
    Ytr, rest = responses(w, [c for _, c in train], 1.0, dt)
    Yte, rest_test = responses(w, [c for _, c in test], state_test, dt)
    Ytr_lim = responses(w, [c for _, c in test], 1.0, dt)[0]      # true network, training state, test stimulations

    n_syn, sign = degrade_map(w, seed, miss, false_share, sign_err)
    unit = np.where(sign < 0, INHIB_UNIT, 1.0)
    Wm = n_syn * (sign * unit)[None, :]
    A = n_syn * sign[None, :]
    An = A / max(np.abs(np.linalg.eigvals(A)).max(), 1e-9)
    th_u, ta_u, g_u, G0 = np.full(N, 5.0), np.full(N, 25.0), np.ones(N), np.zeros((N, N))
    Str, Ste = stim_matrix(N, [c for _, c in train]), stim_matrix(N, [c for _, c in test])

    def tr_score(Ptr):                                   # tuning score: mean correlation over training stimulations
        return float(np.mean([corr(Ptr[mask, b], Ytr[mask, b]) for b in range(Ytr.shape[1])]))

    def walks(S, beta, L):
        cur = (S[:, 1:] > 0).astype(float); out = np.zeros_like(cur)
        for _ in range(L):
            cur = beta * (An @ cur); out += cur
        return out

    def model(S, k, Wx, th):
        o = simulate(Wx, th, g_u, ta_u, G0, S, k_map=k, dt=dt)
        return o[:, 1:] - o[:, :1]

    def th_from_rest(Wx, k, margin, r_obs):
        th = k * 0.1 * (Wx @ r_obs) + MU_0 - r_obs / 4.0
        th[r_obs <= 0.01] += margin
        return th

    def pick(f, grid):
        sc = [tr_score(f(g)) for g in grid]
        i = int(np.argmax(sc))
        return grid[i], i, sc

    settings, edges = {}, {}
    def note(name, grid, i, multi=None):
        settings[name] = grid[i]
        if multi is None:
            edges[name] = i in (0, len(grid) - 1)
        else:      # 2-D grid: edge on any axis
            vals = [sorted(set(g[j] for g in grid)) for j in range(len(grid[0]))]
            edges[name] = any(grid[i][j] in (v[0], v[-1]) for j, v in enumerate(vals))

    gw, iw, _ = pick(lambda g: walks(Str, *g), GRID_WALKS); note('walks', GRID_WALKS, iw, True)
    gk, ik, _ = pick(lambda k: model(Str, k, Wm, th_u), GRID_KMAP); note('bare map', GRID_KMAP, ik)

    rest_obs = rest
    go, io, _ = pick(lambda g: model(Str, g[0], Wm, th_from_rest(Wm, g[0], g[1], rest_obs)), GRID_OP)
    note('map + rates', GRID_OP, io, True)
    hrng = np.random.default_rng(seed + 31)
    seen = np.zeros(N, bool); seen[hrng.permutation(N)[:N // 2]] = True
    rest_half = np.where(seen, rest_obs, np.median(rest_obs[seen]))
    gh, ih, _ = pick(lambda g: model(Str, g[0], Wm, th_from_rest(Wm, g[0], g[1], rest_half)), GRID_OP)
    note('map + half rates', GRID_OP, ih, True)
    srng = np.random.default_rng(seed + 99)
    Wsh = Wm.copy()
    for i in range(N):
        for t in range(3):
            cols = np.where(w['typ'] == t)[0]
            Wsh[i, cols] = Wm[i, srng.permutation(cols)]
    gs, isx, _ = pick(lambda g: model(Str, g[0], Wsh, th_from_rest(Wsh, g[0], g[1], rest_obs)), GRID_OP)
    note('shuffled map + rates', GRID_OP, isx, True)

    sense_tr = np.array([m for m, _ in train]); sense_te = np.array([m for m, _ in test])
    avg = Ytr.mean(1)
    look_te = np.stack([Ytr[:, (sense_tr == m) | (mixed & (sense_tr == (m + 1) % 4))].mean(1) for m in sense_te], 1)
    avg_te = np.repeat(avg[:, None], len(test), 1)

    P = {}
    P['one hop'] = A @ (Ste[:, 1:] > 0).astype(float)
    P['walks'] = walks(Ste, *gw)
    P['bare map'] = model(Ste, gk, Wm, th_u)
    P['map + rates'] = model(Ste, go[0], Wm, th_from_rest(Wm, go[0], go[1], rest_obs))
    P['map + half rates'] = model(Ste, gh[0], Wm, th_from_rest(Wm, gh[0], gh[1], rest_half))
    P['shuffled map + rates'] = model(Ste, gs[0], Wsh, th_from_rest(Wsh, gs[0], gs[1], rest_obs))
    P['training average'] = avg_te
    P['look-up'] = look_te
    # blend: least squares of the truth on [map + rates, look-up] over training stimulations (look-up leaves one out)
    Ptr_op = model(Str, go[0], Wm, th_from_rest(Wm, go[0], go[1], rest_obs))
    X, yv = [], []
    for b, (m, c) in enumerate(train):
        others = [j for j in range(len(train)) if sense_tr[j] == m and j != b]
        lk = Ytr[:, others].mean(1) if others else avg
        X.append(np.stack([Ptr_op[mask, b], lk[mask]], 1)); yv.append(Ytr[mask, b])
    coef = np.linalg.lstsq(np.concatenate(X), np.concatenate(yv), rcond=None)[0]
    P['blend'] = coef[0] * P['map + rates'] + coef[1] * look_te
    # rates measured again in the test state (same settings as map + rates)
    P['map + rates re-measured'] = model(Ste, go[0], Wm, th_from_rest(Wm, go[0], go[1], rest_test))
    P['limit, training state'] = Ytr_lim

    res = {name: scores(Pm, Yte, mask, look_te) for name, Pm in P.items()}
    out = dict(cond=cond, seed=seed, res=res, settings={k: list(v) if isinstance(v, tuple) else v for k, v in settings.items()},
               edges=edges, blend=[float(c) for c in coef],
               share_rise=float(np.mean(Yte[mask] > CRIT)), share_fall=float(np.mean(Yte[mask] < -CRIT)),
               rest_active=float(np.mean(rest_obs[mask] > 0.01)),
               rest_moved=float(np.mean(np.abs(rest_test - rest_obs)[mask] > CRIT)),
               call_changed=float(np.mean(((Yte > CRIT) != (Ytr_lim > CRIT))[mask])),
               cpu=round(time.process_time() - t0, 2))
    if keep:
        out['_P'], out['_Y'], out['_w'], out['_test'] = P, Yte, w, test
    return out


def export_lab2(seed):
    r = run(seed, 'base', keep=True)
    w, test = r['_w'], r['_test']
    cells = np.flatnonzero(w['typ'] > 0)
    arms = ['one hop', 'walks', 'bare map', 'map + rates', 'look-up', 'blend']
    Y03 = responses(w, [c for _, c in test], 0.3)[0]        # the same stimulations with inhibition scaled to 0.3
    stims = []
    for b, (m, c) in enumerate(test):
        stims.append(dict(sense=int(m), cells=[int(x) for x in c],
                          truth=[round(float(v), 2) for v in r['_Y'][cells, b]],
                          truth_state03=[round(float(v), 2) for v in Y03[cells, b]],
                          pred={a: [round(float(v), 3) for v in r['_P'][a][cells, b]] for a in arms},
                          score={a: [round(corr(r['_P'][a][cells, b], r['_Y'][cells, b]), 3),
                                     round(auc(r['_P'][a][cells, b], r['_Y'][cells, b] > CRIT), 3)] for a in arms}))
    return dict(seed=seed, cond='base', cells=[int(x) for x in cells], typ=[int(w['typ'][i]) for i in cells],
                module=[int(w['module'][i]) for i in cells], inhib=[bool(w['inhib'][i]) for i in cells],
                sensory_module=[int(w['module'][i]) for i in range(w['n_s'])], stims=stims,
                mean_score={a: r['res'][a][:2] for a in arms})


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--cond'); ap.add_argument('--seeds'); ap.add_argument('--out', required=True)
    ap.add_argument('--export-lab2', type=int)
    a = ap.parse_args()
    if a.export_lab2:
        json.dump(export_lab2(a.export_lab2), open(a.out, 'w'), separators=(',', ':'))
    else:
        lo, hi = (int(x) for x in a.seeds.split('-'))
        with open(a.out, 'a') as f:
            for s in range(lo, hi + 1):
                r = run(s, a.cond)
                f.write(json.dumps(r) + '\n'); f.flush()
                print(a.cond, s, 'cpu', r['cpu'], flush=True)
