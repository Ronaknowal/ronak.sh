"""The lake step by step: a table with one row of logits for every place. A morning has four half hours:
jetty (six bays or the hill), then on the water (row on or drift), then in the bay (cast or drift).
Every cast in the right bay is one fish, so a perfect morning brings two. All rows take the step.

J[7]: jetty.  W[6,2]: on the water, row on / drift.  C[6,2]: in the bay, cast / drift.  Every array: one row per run."""
import numpy as np
from common import softmax, climb, check_slope

BAYS = 6
NEAR = np.array([2, 1, 1, 1, 1, 0]) / 6                              # the sixth bay never held the fish in the past
FAR = np.eye(6)[5]


def start(seeds, step=1., scale=.1):
    z = np.array([scale * np.random.default_rng(s).normal(size=31) for s in seeds])
    return dict(J=z[:, :7], W=z[:, 7:19].reshape(-1, 6, 2), C=z[:, 19:].reshape(-1, 6, 2), la=np.full(len(z), np.log(step)), b=np.zeros(len(z)))


def mornings(g, x, lake, n):
    """n mornings with the policy x on every lake. Returns choices, counts of what was done, and fish."""
    X = lake.shape
    pj, pw, pc = (softmax(x[k]) for k in 'JWC')
    a = (g.random(X + (n, 1)) > np.cumsum(pj, -1)[..., None, :-1]).sum(-1)
    k, rowed = np.minimum(a, BAYS - 1), a < BAYS
    on, cast = np.take_along_axis(pw[..., 0], k, -1), np.take_along_axis(pc[..., 0], k, -1)
    nW, nC, there = np.zeros(X + (n, 2)), np.zeros(X + (n, 2)), np.zeros(X + (n,), bool)
    for _ in range(3):
        u = g.random(X + (n,))
        water, bay = rowed & ~there, rowed & there
        go, throw = water & (u < on), bay & (u < cast)
        nW[..., 0] += go
        nW[..., 1] += water & ~go
        nC[..., 0] += throw
        nC[..., 1] += bay & ~throw
        there = there | go
    return a, k, rowed, nW, nC, nC[..., 0] * (a == lake[..., None])


def counted(x, lake):
    """Expected fish of one more morning (exact) and its slopes."""
    pj, pw, pc = (softmax(x[k]) for k in 'JWC')
    i = lake[..., None]
    at = lambda q: np.take_along_axis(q, i, -1)[..., 0]
    j, on, cast = at(pj), at(pw[..., 0]), at(pc[..., 0])
    V = j * (on * 2 * cast + (1 - on) * on * cast)
    gJ = -pj * V[..., None]
    np.put_along_axis(gJ, i, (V - j * V)[..., None], -1)
    gW, gC = np.zeros_like(pw), np.zeros_like(pc)
    for q, d in ((gW, j * cast * (3 - 2 * on) * on * (1 - on)), (gC, V * (1 - cast))):
        for side, sign in ((0, 1.), (1, -1.)):
            np.put_along_axis(q[..., side], i, (sign * d)[..., None], -1)
    return V, dict(J=gJ, W=gW, C=gC)


def per_lake(p, M):
    return {k: np.broadcast_to(p[k][:, None], (len(p[k]), M) + p[k].shape[1:]) for k in 'JWC'}


def step(x, seen, al, b):
    """One policy-gradient step on every row: alpha * (fish - base) * (what was done - what was to be expected)."""
    a, k, rowed, nW, nC, fish = seen
    ad = fish - b[..., None]
    K = np.eye(BAYS)[k] * rowed[..., None]
    did = dict(J=np.eye(7)[a], W=K[..., None] * nW[..., None, :], C=K[..., None] * nC[..., None, :])
    out, aux = {}, {}
    for q in 'JWC':
        w = ad.reshape(ad.shape + (1,) * (did[q].ndim - ad.ndim))
        A, N, pi = (w * did[q]).sum(2), (w * did[q]).sum(-1, keepdims=True).sum(2), softmax(x[q])
        out[q] = x[q] + al.reshape(al.shape + (1,) * (A.ndim - 2)) * (A - N * pi)
        aux[q] = A, N, pi, did[q].sum(2)
    return out, aux


def slope(p, x, lake, seen, credit=True):
    """Slope of the mean counted morning over the lakes, for tries drawn from the start."""
    R, M = lake.shape
    al, b = (np.repeat(v[:, None], M, 1) for v in (np.exp(p['la']), p['b']))
    new, aux = step(x, seen, al, b)
    V, v = counted(new, lake)
    G, gla, gb = {}, 0., 0.
    for q in 'JWC':
        A, N, pi, did = aux[q]
        wide = lambda y: y.reshape(y.shape + (1,) * (A.ndim - 2))
        d, axes = v[q], tuple(range(1, A.ndim))
        more = did - did.sum(-1, keepdims=True) * pi
        t = d - wide(al) * N * pi * (d - (pi * d).sum(-1, keepdims=True))                      # through the step
        if credit:
            t = t + wide(V - V.mean(1, keepdims=True)) * more                                  # through the tries
        G[q] = t.mean(1)
        gla = gla + (wide(al) * d * (A - N * pi)).sum(axes) / M
        gb = gb - (wide(al) * d * more).sum(axes) / M
    return V, dict(G, la=gla, b=gb)


def train(seeds, steps, step0, rate, credit=True, n=3, lakes=60):
    p = start(seeds)
    p['la'] = np.log(np.broadcast_to(np.asarray(step0, float), len(seeds))).copy()
    g = np.random.default_rng(1000 + seeds[0])

    def push(q):
        lake = g.choice(BAYS, size=(len(seeds), lakes), p=NEAR)
        x = per_lake(q, lakes)
        return slope(q, x, lake, mornings(g, x, lake, n), credit)[1]
    return climb(p, push, steps, rate)


def one_for_all(seeds, steps=300, rate=.05):
    """One policy for all past lakes: exact slope of its mean fish."""
    p = start(seeds)
    lake = np.tile(np.arange(BAYS), (len(seeds), 1))

    def push(q):
        v = counted(per_lake(q, BAYS), lake)[1]
        zero = np.zeros(len(seeds))
        return dict({k: (v[k] * NEAR.reshape((1, BAYS) + (1,) * (v[k].ndim - 2))).sum(1) for k in 'JWC'}, la=zero, b=zero)
    return climb(p, push, steps, rate)


def fourth_morning(p, lakes, seed, al=None, b=None, kind=NEAR, n=3):
    """Mean fish of the first morning, and of the morning after n free ones and one step, for every run."""
    R, g = len(p['J']), np.random.default_rng(seed)
    lake = g.choice(BAYS, size=(R, lakes), p=kind)
    x = per_lake(p, lakes)
    al, b = (np.broadcast_to(np.asarray(v, float).reshape(-1, 1), lake.shape) for v in (np.exp(p['la']) if al is None else al, p['b'] if b is None else b))
    new = step(x, mornings(g, x, lake, n), al, b)[0]
    return counted(x, lake)[0].mean(1), counted(new, lake)[0].mean(1)


def long_stay(p, seed, first, later, kind=NEAR, rounds=12, lakes=400):
    """Three mornings, a step, again and again. Expected fish of the next morning after 0, 3, 6, ... mornings."""
    R, g = len(p['J']), np.random.default_rng(seed)
    lake = g.choice(BAYS, size=(R, lakes), p=kind)
    x, out = per_lake(p, lakes), []
    for t in range(rounds + 1):
        out.append(counted(x, lake)[0].mean(1))
        al, b = (np.broadcast_to(np.asarray(v, float).reshape(-1, 1), lake.shape) for v in (later if t else first))
        x = step(x, mornings(g, x, lake, 3), al, b)[0]
    return np.array(out).T                                                                     # run, point


def slope_gap(credit):
    """Compare the slopes with small moves; the drawn mornings and the average that is subtracted stay fixed."""
    g = np.random.default_rng(1)
    p = start([2], 2., scale=.7)
    p['b'][:] = .4
    lake = g.choice(BAYS, size=(1, 40), p=NEAR)
    seen = mornings(g, per_lake(p, 40), lake, 3)
    a, k, rowed, nW, nC, _ = seen
    V0 = slope(p, per_lake(p, 40), lake, seen, credit)[0]

    def value(q):
        V = slope(q, per_lake(q, 40), lake, seen, credit)[0]
        lj, lw, lc = (np.log(softmax(q[z]))[0] for z in 'JWC')
        chance = (lj[a] + (rowed[..., None] * (nW * lw[k] + nC * lc[k])).sum(-1)).sum(-1)
        return (V + credit * (V0 - V0.mean()) * chance).mean(1)
    return check_slope(value, lambda q: slope(q, per_lake(q, 40), lake, seen, credit)[1], p)


if __name__ == '__main__':
    print('slope check without and with credit', f'{slope_gap(False):.0e} {slope_gap(True):.0e}')
