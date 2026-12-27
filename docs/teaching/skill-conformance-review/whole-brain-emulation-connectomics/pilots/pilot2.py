"""Row 35 pilot 2. Same world as pilot 1 (imported), stimulations within one modality,
more arms, wider grids, a metric on cells the look-up does not expect."""
import sys, time, json
import numpy as np
from pilot1 import make_world, simulate, stim_vec, auc, RMAX


def true_resp(w, c, mod=1.0):
    b = simulate(w['W'], w['theta'], w['gain'], w['tau'], w['G'], np.zeros(w['N']), mod=mod, inhib=w['inhib'])
    r = simulate(w['W'], w['theta'], w['gain'], w['tau'], w['G'], stim_vec(w['N'], c), mod=mod, inhib=w['inhib'])
    return r - b, b


def metrics(pred, y, mask, look, crit=1.0):
    p, t = pred[mask], y[mask]
    a1 = auc(p, t > crit)
    a2 = auc(-p, t < -crit)
    cr = np.corrcoef(p, t)[0, 1] if p.std() > 0 else 0.0
    un = np.abs(look[mask]) < crit  # cells the same-modality look-up expects not to move
    a3 = auc(p[un], t[un] > crit) if un.sum() > 3 else np.nan
    return [a1, a2, cr, a3]


def degrade_map(w, seed, fn=0.0, fp_pairs=0.0, sign_err=0.0):
    """The map the reader gets: each true synapse missed with probability fn; fp_pairs new false
    connections (share of existing ones, 1 to 2 synapses each); a share of cells with the wrong sign."""
    rng = np.random.default_rng(seed + 555)
    counts = rng.binomial(w['counts'], 1 - fn) if fn > 0 else w['counts'].copy()
    N = w['N']
    if fp_pairs > 0:
        n_new = int(fp_pairs * (w['counts'] > 0).sum())
        prob = (w['counts'] == 0) & ~np.eye(N, dtype=bool) & (w['typ'][:, None] > 0)
        idx = np.flatnonzero(prob)
        pick = rng.choice(idx, n_new, replace=False)
        counts.flat[pick] = rng.integers(1, 3, n_new)
    sign = w['sign'].copy()
    if sign_err > 0:
        cand = np.flatnonzero(w['typ'] == 1)
        flip = rng.choice(cand, int(round(sign_err * len(cand))), replace=False)
        sign[flip] *= -1
    return counts, sign


def run(seed, sigma_q=0.5, gap=True, modular=0.6, mod_test=1.0, n_train=8, n_test=12, fn=0.0, fp=0.0, se=0.0):
    t0 = time.process_time()
    w = make_world(seed, sigma_q, gap, modular=modular)
    N = w['N']
    mcounts, msign = degrade_map(w, seed, fn, fp, se)
    rng = np.random.default_rng(seed + 7)
    pairs = [(m, (5 * m + a, 5 * m + b)) for m in range(4) for a in range(5) for b in range(a + 1, 5)]
    order = rng.permutation(len(pairs))
    pairs = [pairs[i] for i in order]
    # training: 2 per modality; test: 3 per modality (disjoint pairs)
    train, test = [], []
    for m in range(4):
        pm = [p for p in pairs if p[0] == m]
        train += pm[:2]; test += pm[2:5]
    Ytr = [true_resp(w, c)[0] for _, c in train]
    base_obs = true_resp(w, train[0][1])[1]  # spontaneous rates in the training state (observable)
    Yte = [true_resp(w, c, mod_test)[0] for _, c in test]
    mask = w['typ'] > 0
    unit = np.where(msign < 0, 1.5, 1.0)
    Wm = mcounts * (msign * unit)[None, :]
    A = mcounts * msign[None, :]
    rho = max(np.abs(np.linalg.eigvals(A)).max(), 1e-9)
    An = A / rho
    meanY = np.mean(Ytr, 0)
    look = {m: np.mean([y for (mm, _), y in zip(train, Ytr) if mm == m], 0) for m in range(4)}

    def onehop(c):
        return A[:, list(c)].sum(1)

    def walks(c, beta, L):
        cur = np.zeros(N); cur[list(c)] = 1.0; out = np.zeros(N)
        for _ in range(L):
            cur = beta * (An @ cur); out += cur
        return out

    def tune(f, grid):
        best = None
        for g in grid:
            s = np.nanmean([np.corrcoef(f(c, *g)[mask], y[mask])[0, 1] if f(c, *g)[mask].std() > 0 else -1
                            for (_, c), y in zip(train, Ytr)])
            if best is None or s > best[0]:
                best = (s, g)
        return best

    bw = tune(walks, [(b, L) for b in [0.1, 0.2, 0.3, 0.5, 0.7, 0.9, 1.0, 1.2] for L in [1, 2, 3, 4, 6, 8]])

    th0 = np.full(N, 5.0); ta0 = np.full(N, 25.0); g0 = np.ones(N); G0 = np.zeros((N, N))

    def cmodel(c, k, Wmap=Wm, th=th0):
        b = simulate(Wmap, th, g0, ta0, G0, np.zeros(N), k=k)
        r = simulate(Wmap, th, g0, ta0, G0, stim_vec(N, c), k=k)
        return r - b
    kgrid = [(k,) for k in [0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.3, 0.5]]
    bk = tune(cmodel, kgrid)

    # map + observed spontaneous rates: thresholds set to reproduce the observed baseline (operating point)
    def th_from_base(k, margin=2.0):
        x = k * 0.1 * (Wm @ base_obs) + 6.0
        th = x - base_obs / 4.0
        th[base_obs <= 0.01] += margin
        return th
    def cmodel_op(c, k, margin):
        return cmodel(c, k, Wm, th_from_base(k, margin))
    bop = tune(cmodel_op, [(k, mg) for k in [0.01, 0.02, 0.05, 0.1, 0.2, 0.3, 0.5] for mg in [0.5, 2.0, 5.0, 10.0]])

    srng = np.random.default_rng(seed + 99)
    Wsh = Wm.copy()
    for i in range(N):
        for t in range(3):
            cols = np.where(w['typ'] == t)[0]
            Wsh[i, cols] = Wm[i, srng.permutation(cols)]
    # shuffled map gets the operating-point version too (its own thresholds)
    def th_from_base_W(Wx, k, margin):
        x = k * 0.1 * (Wx @ base_obs) + 6.0
        th = x - base_obs / 4.0
        th[base_obs <= 0.01] += margin
        return th
    def sh_op(c, k, margin):
        return cmodel(c, k, Wsh, th_from_base_W(Wsh, k, margin))
    bsh = tune(sh_op, [(k, mg) for k in [0.01, 0.02, 0.05, 0.1, 0.2, 0.3, 0.5] for mg in [0.5, 2.0, 5.0, 10.0]])

    k_op, mg_op = bop[1]
    # blend: least squares of truth on [map-op prediction, look-up] fitted on training (look-up leave-one-out)
    Xb, yb = [], []
    for (m, c), y in zip(train, Ytr):
        others = [yy for (mm, cc), yy in zip(train, Ytr) if mm == m and cc != c]
        lk = np.mean(others, 0) if others else meanY
        pm = cmodel_op(c, k_op, mg_op)
        Xb.append(np.stack([pm[mask], lk[mask]], 1)); yb.append(y[mask])
    coef = np.linalg.lstsq(np.concatenate(Xb), np.concatenate(yb), rcond=None)[0]

    arms = {
        'one hop': lambda m, c: onehop(c),
        'walks': lambda m, c: walks(c, *bw[1]),
        'map model': lambda m, c: cmodel(c, *bk[1]),
        'map + spontaneous rates': lambda m, c: cmodel_op(c, k_op, mg_op),
        'shuffled map + spontaneous rates': lambda m, c: sh_op(c, *bsh[1]),
        'training average': lambda m, c: meanY,
        'same-modality look-up': lambda m, c: look[m],
        'map+rates blended with look-up': lambda m, c: coef[0] * cmodel_op(c, k_op, mg_op) + coef[1] * look[m],
        'limit (true model, training state)': lambda m, c: true_resp(w, c, 1.0)[0],
    }
    res = {}
    for name, f in arms.items():
        sc = np.array([metrics(f(m, c), y, mask, look[m]) for (m, c), y in zip(test, Yte)])
        res[name] = np.round(np.nanmean(sc, 0), 3).tolist()
    return dict(seed=seed, sigma_q=sigma_q, gap=gap, modular=modular, mod_test=mod_test, fn=fn, fp=fp, se=se,
                walks=bw[1], k=bk[1], op=bop[1], sh=bsh[1], blend=np.round(coef, 3).tolist(),
                frac_act=round(float(np.mean([np.mean(y[mask] > 1) for y in Yte])), 3),
                frac_inh=round(float(np.mean([np.mean(y[mask] < -1) for y in Yte])), 3),
                base_active=round(float(np.mean(base_obs[mask] > 0.01)), 3),
                res=res, cpu=round(time.process_time() - t0, 1))


if __name__ == '__main__':
    conds = [tuple(json.loads(a)) for a in sys.argv[1:]]
    for cd in conds:
        for seed in [1, 2, 3]:
            print(json.dumps(run(seed, *cd)), flush=True)
