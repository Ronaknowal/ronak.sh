"""Pilot: capacity against coding level (covariance rule, k-winners recall) and forgetting with bounded synapses."""
import numpy as np, time

def kwta(x, k):
    out = np.zeros_like(x, dtype=float)
    idx = np.argpartition(-x, k - 1, axis=-1)[..., :k]
    np.put_along_axis(out, idx, 1.0, axis=-1)
    return out

def patterns(rng, P, N, k):
    X = np.zeros((P, N))
    for p in range(P):
        X[p, rng.choice(N, k, replace=False)] = 1
    return X

def recall_ok(W, X, k, rng, cue_frac=0.1, steps=10, thr=0.9):
    ok = []
    for x in X:
        on = np.flatnonzero(x); off = np.flatnonzero(x == 0); m = int(round(cue_frac * k))
        c = x.copy(); c[rng.choice(on, m, replace=False)] = 0; c[rng.choice(off, m, replace=False)] = 1
        s = c
        for _ in range(steps):
            s = kwta(W @ s, k)
        ok.append((s * x).sum() / k >= thr)
    return np.array(ok)

if __name__ == '__main__':
    t0 = time.process_time()
    N = 1000
    print('capacity: largest P (grid) with >= 90% of patterns recalled (overlap>=0.9), N=1000')
    for a in [0.5, 0.2, 0.1, 0.05, 0.02]:
        k = int(a * N); best = 0
        for P in [25, 50, 75, 100, 150, 200, 300, 400, 600, 800, 1200]:
            rng = np.random.default_rng(int(P + 1000 * a))
            X = patterns(rng, P, N, k)
            Xc = X - a; W = Xc.T @ Xc; np.fill_diagonal(W, 0)
            idx = rng.choice(P, min(P, 100), replace=False)
            f = recall_ok(W, X[idx], k, rng).mean()
            if f >= 0.9: best = P
            else: break
        th = 1 / (2 * a * np.log(1 / a)) if a < 0.5 else 0.138
        print(f'  a={a}: P_max ~ {best} (per N {best/N:.3f}); 1/(2a ln(1/a)) = {th:.2f} per N', flush=True)
    print('forgetting: 600 patterns stored in sequence, a=0.1, N=1000')
    a = 0.1; k = 100; rng = np.random.default_rng(7)
    X = patterns(rng, 600, N, k)
    for kind in ['unbounded', 'bounded']:
        W = np.zeros((N, N))
        for x in X:
            W += np.outer(x - a, x - a)
            if kind == 'bounded':
                np.clip(W, -1.5, 1.5, out=W)
        np.fill_diagonal(W, 0)
        ages = [0, 10, 30, 60, 100, 200, 400, 599]
        res = []
        for age in ages:
            idx = [599 - age - j for j in range(5) if 599 - age - j >= 0]
            res.append(recall_ok(W, X[idx], k, rng).mean())
        print(f'  {kind}: ' + ' '.join(f'age {g}:{r:.1f}' for g, r in zip(ages, res)), flush=True)
    print('cpu s', time.process_time() - t0)
