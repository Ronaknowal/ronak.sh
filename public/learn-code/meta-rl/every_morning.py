"""One choice a morning, three mornings, all counted, and a gradient step after EVERY morning.
Exact: every possible holiday is followed with its chance. Ten runs; settings chosen on other start seeds."""
import time
from itertools import product
import numpy as np
from common import softmax, climb, check_slope

SHARE = np.array([2, 1, 1, 1, 1]) / 6
PAY = np.c_[2 * np.eye(5), np.zeros(5)]                              # lake, choice (five bays, hill)


def evaluate(p, mornings=3, credit=True):
    """Fish of the whole holiday and its slopes. credit: a choice is also paid for the fish of later mornings."""
    al, b = np.exp(p['la']), p['b']
    R, K = p['theta'].shape
    c = al[:, None, None] * (PAY[None] - b[:, None, None])
    phi, pis = np.broadcast_to(p['theta'][:, None, None], (R, 5, 1, K)), []
    for j in range(mornings):
        pi = softmax(phi)
        pis.append(pi)
        phi = (phi[..., None, :] + c[:, :, None, :, None] * (np.eye(K) - pi[..., None, :])).reshape(R, 5, -1, K)
    pay, V, back, gla, gb = PAY[None, :, None], None, None, None, None
    for pi in reversed(pis):                                         # from the last morning to the first
        later = 0. if V is None else V.reshape(pi.shape)
        total = pay + later
        U = total if credit else np.broadcast_to(pay, pi.shape)
        g = pi * (U - (pi * U).sum(-1, keepdims=True))
        nla = nb = np.zeros(pi.shape[:-1])
        if back is not None:
            v = back.reshape(pi.shape + (K,))
            pv = (pi[..., None, :] * v).sum(-1, keepdims=True)
            g = g + (pi[..., None] * (v - c[:, :, None, :, None] * pi[..., None, :] * (v - pv))).sum(-2)
            d = np.einsum('...aa->...a', v) - pv[..., 0]
            nla = (pi * (c[:, :, None] * d + gla.reshape(pi.shape))).sum(-1)
            nb = (pi * (-al[:, None, None, None] * d + gb.reshape(pi.shape))).sum(-1)
        V, back, gla, gb = (pi * total).sum(-1), g, nla, nb
    w = SHARE[None]
    return (V[:, :, 0] * w).sum(1), dict(theta=(back[:, :, 0] * w[..., None]).sum(1), la=(gla[:, :, 0] * w).sum(1), b=(gb[:, :, 0] * w).sum(1))


def train(seeds, step, rate, credit, steps=600):
    z = np.array([.1 * np.random.default_rng(s).normal(size=6) for s in seeds])
    p = dict(theta=z, la=np.full(len(z), np.log(step)), b=np.full(len(z), .5))
    return climb(p, lambda x: evaluate(x, credit=credit)[1], steps, rate)


if __name__ == '__main__':
    t = time.process_time()
    p = dict(theta=np.random.default_rng(1).normal(size=(1, 6)), la=np.array([.7]), b=np.array([.3]))
    print('slope check', f'{check_slope(lambda x: evaluate(x)[0], lambda x: evaluate(x)[1], p):.0e}')
    for credit in (False, True):
        tried = {s: evaluate(train(range(10), *s, credit))[0].mean() for s in product((1., 10.), (.03, .1))}
        best = max(tried, key=tried.get)
        fish = evaluate(train(range(100, 110), *best, credit))[0]
        print('credit' if credit else 'no credit', best, f'mean {fish.mean():.3f}  runs', *(f'{v:.3f}' for v in np.sort(fish)))
    print('in turn 3.000, climb first 4.000')
    print('processor seconds', round(time.process_time() - t))
