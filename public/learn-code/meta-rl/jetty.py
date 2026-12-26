"""Only the choice at the jetty: n free mornings drawn at once from the start, one gradient step, one counted morning.
Every possible set of first mornings is summed, so there is no drawing."""
import itertools
import numpy as np
from common import softmax, climb, check_slope

SHARE = np.array([2, 1, 1, 1, 1]) / 6
PAY = np.c_[2 * np.eye(5), np.zeros(5)]                              # lake, choice (five bays, hill)
SETS = {}


def evaluate(p, n, credit=True):
    if n not in SETS:
        h = np.array(list(itertools.product(range(6), repeat=n)))
        SETS[n] = h, np.eye(6)[h]
    h, e = SETS[n]
    th, al, b = p['theta'], np.exp(p['la']), p['b']
    pi = softmax(th)
    chance = np.exp(np.log(pi)[:, h].sum(-1))[:, None] * SHARE[None, :, None]                  # R,lake,set
    ad = PAY[:, h][None] - b[:, None, None, None]                                              # R,lake,set,n
    S, A = ad.sum(-1), np.einsum('rlhn,hnk->rlhk', ad, e)
    g = A - S[..., None] * pi[:, None, None]
    q = softmax(th[:, None, None] + al[:, None, None, None] * g)
    V = np.einsum('rlhk,lk->rlh', q, PAY)
    u = q * (PAY[None, :, None] - V[..., None]) * chance[..., None]
    pu = np.einsum('rlhk,rk->rlh', u, pi)
    count = e.sum(1)[None, None] - n * pi[:, None, None]
    aS = (al[:, None, None] * S)[..., None]
    G = dict(theta=(u - aS * pi[:, None, None] * (u - pu[..., None])).sum((1, 2)),
             la=(al[:, None, None] * (u * g).sum(-1)).sum((1, 2)),
             b=-(al[:, None, None] * (u * count).sum(-1)).sum((1, 2)))
    if credit:
        G['theta'] += ((chance * V)[..., None] * count).sum((1, 2))
    return (chance * V).sum((1, 2)), G


def train(seeds, n, steps, step, rate, credit=True, fixed=()):
    z = np.array([.1 * np.random.default_rng(s).normal(size=6) for s in seeds])
    p = dict(theta=z, la=np.log(np.broadcast_to(np.asarray(step, float), len(z))).copy(), b=np.zeros(len(z)))
    return climb(p, lambda x: evaluate(x, n, credit)[1], steps, rate, fixed)


if __name__ == '__main__':
    p = dict(theta=np.random.default_rng(0).normal(size=(1, 6)), la=np.array([.4]), b=np.array([.3]))
    for n in (1, 2):
        print('slope check', n, f"{check_slope(lambda x: evaluate(x, n)[0], lambda x: evaluate(x, n)[1], p):.0e}")
