"""python penalties.py 201 202 ... : one penalty strength for each of seven weights, learned through the training or counted from the past."""
import json, os, sys, time
import numpy as np
NAMES = ['usual', 'rain', 'school day', 'heavy bag', 'dark', 'market day', 'weekend']
MEAN = np.array([0., 4, 3, 1, 0, 2, -3]); WIDTH = np.array([5., 3, .3, .2, 2.5, .3, .5]); NOISE = 3.   # effects in minutes, their spread between commuters, day noise
BEST = NOISE ** 2 / WIDTH ** 2

def make(rng, n, k):
    w = MEAN + WIDTH * rng.normal(size=(n, 7)); X = np.concatenate([np.ones((n, k, 1)), (rng.random((n, k, 6)) < .5) * 1.], 2)
    return w, X, np.einsum('nkj,nj->nk', X, w) + NOISE * rng.normal(size=(n, k))

def solve(X, y, strength, centre):
    """Ridge towards a centre, for all commuters at once."""
    A = np.linalg.inv(np.einsum('nkj,nki->nji', X, X) + np.diag(strength))
    return np.einsum('nij,nj->ni', A, np.einsum('nkj,nk->nj', X, y) + strength * centre), A

_M = np.full((7, 7), .25); _M[0] = _M[:, 0] = .5; _M[0, 0] = 1; _M[range(1, 7), range(1, 7)] = .5
def miss(w, true): d = w - true; return float(np.sqrt(np.einsum('ni,ij,nj->n', d, _M, d).mean()))    # typical miss on a random day, without day noise

def learn(X, y, one=False, centre=None, rounds=300):
    """Adam on the squared error on the later trips, through the solved ridge. centre given: only the strengths are learned.
    Eight trips play the past, the others are later trips. With few past commuters three such splits are used."""
    X, y = (np.concatenate([np.roll(q, -8 * i if q.shape[1] > 12 else -4 * i, 1) for i in range(3 if len(X) < 100 else 1)]) for q in (X, y))
    A8, b8, Aq, bq = X[:, :8], y[:, :8], X[:, 8:], y[:, 8:]
    th = np.r_[np.zeros(7), np.zeros(7) if centre is None else centre]
    m = v = 0 * th; best = (np.inf, th)
    for t in range(1, rounds + 1):
        s = np.exp(th[:7]); w, A = solve(A8, b8, s, th[7:]); e = np.einsum('nkj,nj->nk', Aq, w) - bq; c = (e ** 2).mean()
        if c < best[0]: best = (c, th)
        h = np.einsum('nj,nji->ni', 2 * np.einsum('nk,nkj->nj', e, Aq) / e.size, A)
        g = np.r_[(h * (th[7:] - w) * s).sum(0), (h * s).sum(0)]
        if one: g[:7] = g[:7].sum()
        if centre is not None: g[7:] = 0
        m = .9 * m + .1 * g; v = .99 * v + .01 * g * g
        th = th - .08 * (1 if t < .6 * rounds else .2) * (m / (1 - .9 ** t)) / (np.sqrt(v / (1 - .99 ** t)) + 1e-9); th[:7] = np.clip(th[:7], -7, 7)
    return np.exp(best[1][:7]), best[1][7:]

def count_simple(X, y):
    """Fit each past commuter alone, take the spread of the weights and subtract what the day noise adds.
    Commuters whose trips cannot tell the weights apart (it never rained, say) are left out."""
    XX = np.einsum('nkj,nki->nji', X, X); keep = np.linalg.matrix_rank(XX) == 7; X, y = X[keep], y[keep]
    A = np.linalg.inv(XX[keep]); w = np.einsum('nij,nj->ni', A, np.einsum('nkj,nk->nj', X, y))
    noise = ((y - np.einsum('nkj,nj->nk', X, w)) ** 2).sum() / (y.size - 7 * len(y))
    width = np.maximum(w.var(0, ddof=1) - noise * A[:, range(7), range(7)].mean(0), noise / 1000)
    return noise / width, w.mean(0)

def count_likely(X, y, rounds=300):
    """The averages, spreads and noise that make all past trips together most likely (EM). No commuter is fitted alone."""
    XX = np.einsum('nkj,nki->nji', X, X); noise, width, centre = y.var() / 2, np.full(7, 10.), np.zeros(7)
    for _ in range(rounds):
        w, A = solve(X, y, noise / width, centre); e = y - np.einsum('nkj,nj->nk', X, w)
        centre, width, noise = w.mean(0), np.maximum(((w - centre) ** 2).mean(0) + noise * A[:, range(7), range(7)].mean(0), noise / 1000), ((e ** 2).sum() + noise * np.einsum('nij,nji->', XX, A)) / y.size
    return noise / width, centre

if __name__ == '__main__':
    true, Xe, ye = make(np.random.default_rng(int(os.environ.get('EXAM', 308))), 4000, 8); new = lambda rule: miss(solve(Xe, ye, *rule)[0], true)
    out = dict(best=new((BEST, MEAN)), average_only=miss(np.tile(MEAN, (4000, 1)), true), own_trips=miss(np.einsum('nij,nj->ni', np.linalg.pinv(Xe), ye), true), runs={})
    print({k: round(v, 3) for k, v in out.items() if k != 'runs'}, 'best strengths', BEST.round(2))
    for k in (28, 12):
        for n in (10, 30, 300):
            for s in map(int, sys.argv[1:] if n < 300 else sys.argv[1:3]):
                _, X, y = make(np.random.default_rng(1000 * s + k), n, k); easy, likely = count_simple(X, y), count_likely(X, y)
                rules = {'one strength, towards 0': learn(X, y, one=True, centre=np.zeros(7)), 'one strength, towards the average': learn(X, y, one=True, centre=likely[1]),
                         'seven learned': learn(X, y), 'seven counted, one by one': easy, 'seven counted, all together': likely}
                out['runs']['%d trips, %d past, set %d' % (k, n, s)] = {a: dict(miss=new(q), strength=q[0].tolist(), centre=q[1].tolist()) for a, q in rules.items()}
            g = [v for q, v in out['runs'].items() if q.startswith('%d trips, %d past,' % (k, n))]; print(k, 'trips,', n, 'past:', {a: [round(v[a]['miss'], 2) for v in g] for a in g[0]}, flush=True)
    os.makedirs('runs', exist_ok=True); json.dump(out, open('runs/penalties.json', 'w'), indent=0); print('processor %.1f s' % time.process_time())
