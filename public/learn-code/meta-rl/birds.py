"""Arm F: the climb with the birds in view. One free morning, one gradient step, one counted morning; exact sums.

At the jetty: six choices (five bays, hill) with logits theta. After the climb you walk down one of five paths with
logits theta[bay] + M[bay, birds]. The same theta[bay] serves at the jetty (shared) or the paths have their own
numbers u (table). The climb and the walk pay 0 on every lake."""
import numpy as np
from common import softmax, climb, check_slope

SHARE = np.array([2, 1, 1, 1, 1]) / 6
I5, I6 = np.eye(5), np.eye(6)


def start(seeds, step, base):
    draws = [np.random.default_rng(s) for s in seeds]
    z = [.3 * g.normal(size=6 + 25 + 5) for g in draws]
    z = np.array(z)
    return dict(theta=z[:, :6], M=z[:, 6:31].reshape(-1, 5, 5), u=z[:, 31:], la=np.log(np.broadcast_to(np.asarray(step, float), len(z))).copy(), b=np.broadcast_to(np.asarray(base, float), len(z)).copy())


def evaluate(p, credit=True, shared=True, see=True, sent=False):
    th, M, al, b = p['theta'], p['M'], np.exp(p['la']), p['b']
    R, pi = len(th), softmax(th)
    tried = np.tile(I6[5], (R, 1)) if sent else pi
    G = {k: np.zeros_like(v) for k, v in p.items()}
    total = np.zeros(R)
    for lake in range(5):
        birds = lake if see else 0
        low = (th[:, :5] if shared else p['u']) + M[:, :, birds]
        walk = softmax(low)
        # ten first mornings: row to bay 0..4, or climb and walk down path 0..4
        pay = np.r_[2. * I5[lake], np.zeros(5)]
        chance = SHARE[lake] * np.c_[tried[:, :5], tried[:, 5:] * walk]                         # R,10
        kick = np.r_[I6[:5], np.tile(I6[5], (5, 1))][None] - pi[:, None]                        # score of the jetty choice
        path = I5[None] - walk[:, None]                                                         # score of the path
        score = kick.copy()
        if shared:
            score[:, 5:, :5] += path
        ad = pay[None] - b[:, None]                                                             # pay minus base
        phi = th[:, None] + (al[:, None] * ad)[..., None] * score
        q = softmax(phi)
        V = 2 * q[..., lake]
        total += (chance * V).sum(1)
        u = V[..., None] * (I6[lake] - q) * chance[..., None]                                   # slope at phi
        c = (al[:, None] * ad)[..., None]
        G['theta'] += (u - c * pi[:, None] * (u - (u @ pi[..., None]))).sum(1)
        dlow = np.zeros((R, 5))
        if shared:
            v = u[:, 5:, :5]
            dlow -= (c[:, 5:] * walk[:, None] * (v - v @ walk[..., None])).sum(1)
        us = (u * score).sum(-1)
        G['la'] += (al[:, None] * ad * us).sum(1)
        G['b'] -= (al[:, None] * us).sum(1)
        if credit:
            W = chance * V
            if not sent:
                G['theta'] += (W[..., None] * kick).sum(1)
            dlow += (W[:, 5:, None] * path).sum(1)
        G['M'][:, :, birds] += dlow
        if shared:
            G['theta'][:, :5] += dlow
        else:
            G['u'] += dlow
    return total, G


def train(seeds, steps, step=3., base=0., rate=.05, **arm):
    return climb(start(seeds, step, base), lambda x: evaluate(x, **arm)[1], steps, rate)


if __name__ == '__main__':
    for arm in ({}, dict(shared=False), dict(see=False)):
        p = start([3], 1.7, -.4)
        print('slope check', arm, f"{check_slope(lambda x: evaluate(x, **arm)[0], lambda x: evaluate(x, **arm)[1], p):.0e}")
