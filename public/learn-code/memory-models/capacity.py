"""Capacity against coding level, and forgetting with bounded weights (the deeper part of the lesson).

Covariance store W = sum_mu (m_mu - a_code)(m_mu - a_code)^T, zero diagonal; N = 1,000 units; 0/1 patterns with
k_on = a_code * N active units. Recall: damage 10 % of a pattern's active units, then 10 steps of k-winners.
A pattern counts as recalled if its overlap after recall is at least 0.9; P_max is the largest grid value at which
at least 90 % of the tested patterns (up to 100) are recalled. The search stops at the first failing grid value.
Forgetting: 1,000 patterns at a_code 0.1 written one after another, weights unbounded or clipped at +-w_max after
every pattern; recall of 5 patterns at each age.
Usage: python capacity.py cap SEED  |  python capacity.py forget SEED
"""
import sys, json, time
import numpy as np

N = 1000
GRID = [25, 50, 75, 100, 150, 200, 300, 400, 600, 800, 1200, 1600, 2000, 2500, 3000, 4000]
AGES = [0, 10, 30, 60, 100, 150, 200, 300, 500, 999]


def kwta(x, k):
    out = np.zeros(x.shape)
    idx = np.argpartition(-x, k - 1, axis=-1)[..., :k]
    np.put_along_axis(out, idx, 1.0, axis=-1)
    return out


def patterns(rng, P, k):
    X = np.zeros((P, N))
    for p in range(P):
        X[p, rng.choice(N, k, replace=False)] = 1
    return X


def recalled(W, X, k, rng, steps=10):
    m = max(1, int(round(0.1 * k)))
    C = X.copy()
    for c, x in zip(C, X):
        on, off = np.flatnonzero(x), np.flatnonzero(x == 0)
        c[rng.choice(on, m, replace=False)] = 0; c[rng.choice(off, m, replace=False)] = 1
    S = C
    for _ in range(steps):
        S = kwta(S @ W, k)          # W symmetric
    return (S * X).sum(1) / k >= 0.9


def cap(seed):
    out = []
    for a in (0.5, 0.2, 0.1, 0.05, 0.02):
        k = int(round(a * N)); best = 0; scan = []
        for P in GRID:
            rng = np.random.default_rng(seed * 10000 + P)
            X = patterns(rng, P, k)
            Xc = X - a; W = Xc.T @ Xc; np.fill_diagonal(W, 0)
            idx = rng.choice(P, min(P, 100), replace=False)
            frac = float(recalled(W, X[idx], k, rng).mean())
            scan.append(dict(P=P, recalled=frac))
            if frac >= 0.9:
                best = P
            else:
                break
        out.append(dict(a_code=a, P_max=best, at_grid_edge=best == GRID[-1], scan=scan))
        print(f"seed {seed} a_code {a}: P_max {best}{' (grid edge)' if best == GRID[-1] else ''}; scan " +
              ' '.join(f"{s['P']}:{s['recalled']:.2f}" for s in scan), flush=True)
    return out


def forget(seed):
    a, k = 0.1, 100
    rng = np.random.default_rng(seed)
    X = patterns(rng, 1000, k)
    out = []
    for w_max in (None, 1.0, 1.5, 3.0):
        W = np.zeros((N, N))
        for x in X:
            d = x - a
            W += np.outer(d, d)
            if w_max is not None:
                np.clip(W, -w_max, w_max, out=W)
        np.fill_diagonal(W, 0)
        r = np.random.default_rng(seed + 1)
        res = [float(recalled(W, X[[999 - age - j for j in range(5) if 999 - age - j >= 0]], k, r).mean()) for age in AGES]
        out.append(dict(w_max=w_max, ages=AGES, recalled=res))
        print(f"seed {seed} w_max {w_max}: " + ' '.join(f"age {g}:{v:.1f}" for g, v in zip(AGES, res)), flush=True)
    return out


if __name__ == '__main__':
    t0 = time.process_time()
    what, seed = sys.argv[1], int(sys.argv[2])
    res = cap(seed) if what == 'cap' else forget(seed)
    json.dump(dict(seed=seed, rows=res, cpu_s=time.process_time() - t0), open(f'finals-{what}-{seed}.json', 'w'), indent=1)
    print(f'processor seconds {time.process_time() - t0:.1f}')
