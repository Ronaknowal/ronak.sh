"""Choose and join: an evening's minutes for 5 kinds of scenery = curve of a clearing crew + curve of a building crew.
Nobody wrote down which crews worked. Learn 4 + 4 curves from past evenings, then choose a pair for a new evening."""
import time, numpy as np, itertools
SIG = .3
def world(rng, n_pairs=10):
    F, G = 1 + 8 * rng.random((4, 5)), 1 + 8 * rng.random((4, 5))
    pairs = np.array(list(itertools.product(range(4), range(4))))
    while True:                                  # seen pairs must hang together and use every crew
        p = rng.permutation(16); s = pairs[p[:n_pairs]]; A = np.zeros((4, 4), int); A[s[:, 0], s[:, 1]] = 1
        r = A.copy()
        for _ in range(4): r = ((r @ A.T @ r + r) > 0).astype(int)
        if r.all(): return F, G, s, pairs[p[n_pairs:]]
def cube(rng):
    """every crew has worked with three of the four others; the four missing pairings are new"""
    F, G = 1 + 8 * rng.random((4, 5)), 1 + 8 * rng.random((4, 5)); q = rng.permutation(4)
    pairs = [(i, j) for i in range(4) for j in range(4)]
    return F, G, np.array([p for p in pairs if q[p[0]] != p[1]]), np.array([p for p in pairs if q[p[0]] == p[1]])
def evenings(rng, F, G, pairs, n):
    k = rng.integers(len(pairs), size=n); t = F[pairs[k, 0]] + G[pairs[k, 1]]
    return pairs[k], t, t + SIG * rng.normal(size=t.shape)
def learn(Y, rng, sizes=(4, 4), sweeps=60, hot=0.):
    p, q = sizes; n = len(Y)
    F = Y[rng.integers(n, size=p)] / 2 + rng.normal(size=(p, 5)); G = Y[rng.integers(n, size=q)] / 2 + rng.normal(size=(q, 5))
    for s in range(sweeps):
        S = (F[:, None] + G[None]).reshape(-1, 5); e = ((Y[:, None] - S[None]) ** 2).sum(-1)
        T = hot * max(0, 1 - s / (.8 * sweeps))
        k = (e + T * rng.gumbel(size=e.shape) * -1).argmin(1)
        X = np.zeros((n, p + q)); X[np.arange(n), k // q] = 1; X[np.arange(n), p + k % q] = 1
        A = X.T @ X + 1e-3 * np.eye(p + q); W = np.linalg.solve(A, X.T @ (Y - 10)) ; F, G = W[:p] + 5, W[p:] + 5
    S = (F[:, None] + G[None]).reshape(-1, 5); e = ((Y[:, None] - S[None]) ** 2).sum(-1).min(1)
    return F, G, e.mean()
def choose(list_, y, idx):
    e = ((y[:, None, idx] - list_[None][:, :, idx]) ** 2).sum(-1); w = np.exp(-(e - e.min(1, keepdims=True)) / (2 * SIG ** 2)); w /= w.sum(1, keepdims=True)
    return w @ list_
if __name__ == '__main__':
    t0 = time.process_time(); rows = []; ok = []
    for seed in range(10):
        rng = np.random.default_rng([7, seed]); F, G, seen, new = cube(rng); _, _, Y = evenings(rng, F, G, seen, 200)
        for hot in (20.,):
            runs = sorted((learn(Y, rng, hot=hot) for _ in range(40)), key=lambda r: r[2]); ok.append((hot, sum(r[2] < .5 for r in runs)))
        Fh, Gh, tr = runs[0]; shelf = (Fh[:, None] + Gh[None]).reshape(-1, 5); true = (F[:, None] + G[None]).reshape(-1, 5)
        mu, cov = Y.mean(0), np.cov(Y.T); combos = np.array([Y[np.abs(((Y - a) ** 2).sum(1)) < 6].mean(0) for a in F[seen[:, 0]] + G[seen[:, 1]]])
        for where, P in (('seen pairs', seen), ('new pairs', new)):
            _, t, y = evenings(rng, F, G, P, 600)
            for K in (1, 2, 3):
                idx = np.arange(K); rest = np.arange(K, 5); out = []
                near = Y[((y[:, None, idx] - Y[None][:, :, idx]) ** 2).sum(-1).argmin(1)]
                bell = mu + (y[:, idx] - mu[idx]) @ np.linalg.solve(cov[np.ix_(idx, idx)], cov[idx])
                for p in (near, choose(combos, y, idx), bell, choose(shelf, y, idx), choose(true, y, idx), np.broadcast_to(mu, y.shape)):
                    out.append(np.sqrt(((p - t)[:, rest] ** 2).mean()))
                rows.append((where, K, *out))
    print('restarts that fit, of 40', [c for h, c in ok if h == 0], 'annealed', [c for h, c in ok if h > 0])
    print('where, readings | nearest evening, list of seen pairs, bell, learned shelf, true shelf, average   (median over 12 worlds)')
    for w in ('seen pairs', 'new pairs'):
        for K in (1, 2, 3): print(w, K, np.round(np.median([r[2:] for r in rows if r[0] == w and r[1] == K], 0), 2), 'worst shelf %.2f' % max(r[5] for r in rows if r[0] == w and r[1] == K))
    print('processor s', round(time.process_time() - t0, 1))
