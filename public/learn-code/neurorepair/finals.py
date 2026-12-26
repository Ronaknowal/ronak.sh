"""The final runs of the lesson. NumPy only, one thread.

    OMP_NUM_THREADS=1 python finals.py <setting> [first_run last_run]

Writes runs/<setting>.json (runs are merged into an existing file). Settings change ONE choice
of repair_toy.DEFAULTS. Choosing (thresholds, curves, the average) uses seed 1000 + run;
the scores use seed 1500 + run. 2000 injuries per world, days 30, 60, 120 and 240.
A tie between thresholds is broken by taking the first (lowest) best one.
"""
import json
import os
import sys
import time

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import repair_toy as T  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
DAYS = [30, 60, 120, 240]
N = 2000
SETTINGS = {
    'default': {},
    'psi0_0.5': dict(psi0=0.5), 'psi0_0.7': dict(psi0=0.7),
    'taumat_30': dict(tau_mat=30.0), 'taumat_120': dict(tau_mat=120.0),
    'sample_5': dict(n_sample=5), 'sample_10': dict(n_sample=10), 'sample_40': dict(n_sample=40),
    'countsd_0.1': dict(sd_count=0.10), 'countsd_0.3': dict(sd_count=0.30),
    'sproutdelay_1.0': dict(sprout_delay=1.0),
    'displace': dict(displace=True),
    'psiinf_0.95': dict(psi_range=(0.95, 1.0)),
}
QUANT = np.linspace(0, 1, 201)
# 'how much' is scored only where a setting touches the late reading or the sharing of fibres
SHARE_SETTINGS = ('default', 'displace', 'psi0_0.5', 'psi0_0.7', 'psiinf_0.95')


def make(seed, p, mixed):
    """mixed: half the injuries regrow, half stop at the repair site. Otherwise all regrow.
    Returns, for each day, the truth and the readings of the whole set."""
    ss = np.random.SeedSequence(seed).spawn(6)
    halves = [(N // 2, False), (N - N // 2, True)] if mixed else [(N, False)]
    parts = []
    for k, (n, stopped) in enumerate(halves):
        w = T.draw_world(np.random.default_rng(ss[3 * k]), n, stopped, p)
        s = T.simulate(np.random.default_rng(ss[3 * k + 1]), w, DAYS, p)
        rr = np.random.default_rng(ss[3 * k + 2])
        parts.append({day: T.readings(w, s, day, rr, p) + (w,) for day in DAYS})
    out = {}
    for day in DAYS:
        tr = {key: np.concatenate([pp[day][0][key] for pp in parts]) for key in parts[0][day][0]}
        R = {key: (np.concatenate([pp[day][1][key] for pp in parts]) if key != 'day' else day) for key in parts[0][day][1]}
        cut = np.concatenate([pp[day][2]['cut'] for pp in parts])
        out[day] = (tr, R, cut)
    return out


def tune_threshold(x, yes):
    cands = np.unique(np.quantile(x, QUANT))
    accs = np.array([T.balanced_accuracy(yes, x >= c) for c in cands])
    k = int(np.argmax(accs))              # first best
    return cands[k], k, len(cands)


def logistic_fit(X, y, iters=30, ridge=1e-3):
    mu, sd = X.mean(0), X.std(0) + 1e-12
    Z = np.column_stack([np.ones(len(X)), (X - mu) / sd])
    b = np.zeros(Z.shape[1])
    for _ in range(iters):
        q = 1 / (1 + np.exp(-Z @ b))
        W = q * (1 - q)
        H = Z.T @ (Z * W[:, None]) + ridge * np.eye(Z.shape[1])
        b += np.linalg.solve(H, Z.T @ (y - q) - ridge * b)
    return lambda X2: np.column_stack([np.ones(len(X2)), (X2 - mu) / sd]) @ b


def detect(day, tune, test):
    trT, RT, cutT = tune[day]
    trE, RE, cutE = test[day]
    yT, yE = trT['any_regrown'], trE['any_regrown']
    fT, fE = T.detection_features(RT), T.detection_features(RE)
    acc, chosen = {}, {}
    for k in fT:
        c, idx, ncand = tune_threshold(fT[k], yT)
        acc[k] = T.balanced_accuracy(yE, fE[k] >= c)
        chosen[k] = [idx, ncand]
        if k == 'score gain':
            split = {}
            for name, m in (('cut under 0.8', cutE < 0.8), ('cut 0.8 or more', cutE >= 0.8)):
                split[name] = T.balanced_accuracy(yE[m], fE[k][m] >= c) if 0 < yE[m].mean() < 1 else None
    # late motor units OR motor-unit count, two thresholds chosen together
    qa = np.unique(np.quantile(fT['late motor units'], np.linspace(0, 1, 41)))
    qb = np.unique(np.quantile(fT['motor-unit count ratio'], np.linspace(0, 1, 41)))
    best, arg = -1, None
    for a in qa:
        la = fT['late motor units'] >= a
        for b in qb:
            v = T.balanced_accuracy(yT, la | (fT['motor-unit count ratio'] >= b))
            if v > best:
                best, arg = v, (a, b)
    acc['late or count'] = T.balanced_accuracy(yE, (fE['late motor units'] >= arg[0]) | (fE['motor-unit count ratio'] >= arg[1]))
    keys = ['score gain', 'constrained score gain', 'amplitude ratio', 'motor-unit count ratio', 'late motor units']
    XT = np.column_stack([np.log(np.maximum(fT[k], 1e-6)) if 'ratio' in k else fT[k] for k in keys])
    XE = np.column_stack([np.log(np.maximum(fE[k], 1e-6)) if 'ratio' in k else fE[k] for k in keys])
    g = logistic_fit(XT, yT.astype(float))
    c, idx, ncand = tune_threshold(g(XT), yT)
    acc['all readings together'] = T.balanced_accuracy(yE, g(XE) >= c)
    chosen['all readings together'] = [idx, ncand]
    return dict(acc=acc, chosen=chosen, score_split=split, share_regrowing=float(yE.mean()))


def share(day, tune, test):
    trT, RT, _ = tune[day]
    trE, RE, _ = test[day]
    okT = np.isfinite(trT['repaired_share']) & (trT['gain'] > 2)
    okE = np.isfinite(trE['repaired_share']) & (trE['gain'] > 2)
    hT, hE = trT['repaired_share'][okT], trE['repaired_share'][okE]
    eT = {k: v[okT] for k, v in T.share_estimates(RT).items()}
    eE = {k: v[okE] for k, v in T.share_estimates(RE).items()}
    cT, cE = RT['cut_read'][okT], RE['cut_read'][okE]
    mae = {k: float(np.mean(np.abs(eE[k] - hE))) for k in eE}
    mae['the average'] = float(np.mean(np.abs(hT.mean() - hE)))
    coef = np.polyfit(cT, hT, 3)
    mae['cut-share curve'] = float(np.mean(np.abs(np.clip(np.polyval(coef, cE), 0, 1) - hE)))

    def X(c, e, R, ok):
        return np.column_stack([np.ones(len(c)), c, c ** 2, e['motor-unit count'], e['late motor units'],
                                (R['score'] - R['score0'])[ok], (R['amp'] / np.maximum(R['amp0'], 1e-9))[ok]])
    beta = np.linalg.lstsq(X(cT, eT, RT, okT), hT, rcond=None)[0]
    mae['curve and readings together'] = float(np.mean(np.abs(np.clip(X(cE, eE, RE, okE) @ beta, 0, 1) - hE)))
    return dict(mae=mae, mean_share=float(hE.mean()), n=int(okE.sum()))


def main():
    name = sys.argv[1]
    lo, hi = (int(sys.argv[2]), int(sys.argv[3])) if len(sys.argv) > 3 else (1, 10)
    p = dict(T.DEFAULTS, **SETTINGS[name])
    path = os.path.join(HERE, 'runs', f'{name}.json')
    os.makedirs(os.path.dirname(path), exist_ok=True)
    rec = json.load(open(path, encoding='utf-8')) if os.path.exists(path) else {
        'setting': name, 'changes': {k: list(v) if isinstance(v, tuple) else v for k, v in SETTINGS[name].items()},
        'days': DAYS, 'n_injuries': N, 'seeds': 'choose 1000 + run, score 1500 + run', 'runs': {}, 'cpu_seconds': {}}
    for run in range(lo, hi + 1):
        t0 = time.process_time()
        out = {}
        tune_m, test_m = make(1000 + run, p, True), make(1500 + run, p, True)
        both = name in SHARE_SETTINGS
        if both:
            tune_a, test_a = make(1000 + run, p, False), make(1500 + run, p, False)
        for day in DAYS:
            out[str(day)] = dict(detect=detect(day, tune_m, test_m))
            if both:
                out[str(day)]['share'] = share(day, tune_a, test_a)
        rec['runs'][str(run)] = out
        rec['cpu_seconds'][str(run)] = time.process_time() - t0
        with open(path, 'w', encoding='utf-8', newline='\n') as f:
            json.dump(rec, f, indent=1)
        print(f'{name} run {run}: {rec["cpu_seconds"][str(run)]:.1f} s', flush=True)


if __name__ == '__main__':
    main()
