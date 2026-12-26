"""Two bays and a reed bed. One free morning, one gradient step on all numbers of a small policy, one counted morning.

Lakes: fish west or fish east, half each. Choices: 0 west, 1 east, 2 reeds. In the right bay the fish bite with
chance `bite` (then 2). The reeds always pay `small[lake]`. Exact sums, no drawing."""
import numpy as np
from common import softmax, climb, check_slope


def world(bite=.75, small=(1., 0.)):
    cases = []                                                      # lake, choice, pay, chance
    for lake in (0, 1):
        cases += [(lake, lake, 2., bite), (lake, lake, 0., 1 - bite), (lake, 1 - lake, 0., 1.), (lake, 2, small[lake], 1.)]
    return cases, np.array([[2 * bite, 0, small[0]], [0, 2 * bite, small[1]]])


def start(seeds, step, base=.5, scale=.3):
    z = np.array([scale * np.random.default_rng(s).normal(size=11) for s in seeds])
    return dict(theta=z[:, :3], B=z[:, 3:9].reshape(-1, 3, 2), h=z[:, 9:], la=np.full(len(z), np.log(step)), b=np.full(len(z), base))


def evaluate(p, cases, mean, credit=True, keep_trying=0., sent=False):
    """Policy: chances = softmax(theta + B h). keep_trying: weight of the entropy push, one number or one per run."""
    th, B, h, al, b = p['theta'], p['B'], p['h'], np.exp(p['la']), p['b']
    R, pi = len(th), softmax(th + np.einsum('rkm,rm->rk', B, h))
    G = {k: np.zeros_like(v) for k, v in p.items()}
    dl, total, later = np.zeros_like(pi), np.zeros(R), np.zeros((R, 2, 3))
    for lake, a, pay, chance in cases:
        score = np.eye(3)[a] - pi
        ad = (pay - b)[:, None]
        g = ad * score
        # one step on all numbers
        t1, B1 = th + al[:, None] * g, B + al[:, None, None] * g[..., None] * h[:, None]
        Bg = np.einsum('rkm,rk->rm', B, g)
        h1 = h + al[:, None] * Bg
        q = softmax(t1 + np.einsum('rkm,rm->rk', B1, h1))
        V = q @ mean[lake]
        W = .5 * chance * (np.full(R, float(a == 2)) if sent else pi[:, a])
        total += W * V
        later[:, lake] += 2 * W[:, None] * q
        # the way through the step
        u = q * (mean[lake] - V[:, None]) * W[:, None]
        dB1, dh1 = u[..., None] * h1[:, None], np.einsum('rkm,rk->rm', B1, u)
        A = al[:, None] * (u + np.einsum('rkm,rm->rk', dB1, h) + np.einsum('rkm,rm->rk', B, dh1))
        G['theta'] += u
        G['B'] += dB1 + al[:, None, None] * g[..., None] * dh1[:, None]
        G['h'] += dh1 + al[:, None] * np.einsum('rkm,rk->rm', dB1, g)
        G['la'] += al * ((u * g).sum(-1) + np.einsum('rkm,rk,rm->r', dB1, g, h) + (dh1 * Bg).sum(-1))
        G['b'] -= (score * A).sum(-1)
        dl -= ad * pi * (A - (pi * A).sum(-1, keepdims=True))
        # the way through the tries
        if credit and not sent:
            dl += (W * V)[:, None] * score
    if np.any(keep_trying):
        lp = np.log(pi)
        dl -= np.reshape(keep_trying, (-1, 1)) * pi * (lp - (pi * lp).sum(-1, keepdims=True))
    G['theta'] += dl
    G['B'] += dl[..., None] * h[:, None]
    G['h'] += np.einsum('rkm,rk->rm', B, dl)
    return total, G, pi, later


def after_reeds(p, pay):
    """Chances on the second morning after a first morning at the reeds that paid `pay` (1 in west lakes, 0 in east lakes)."""
    th, B, h, al = p['theta'], p['B'], p['h'], np.exp(p['la'])
    g = (pay - p['b'])[:, None] * (np.eye(3)[2] - softmax(th + np.einsum('rkm,rm->rk', B, h)))
    B1, h1 = B + al[:, None, None] * g[..., None] * h[:, None], h + al[:, None] * np.einsum('rkm,rk->rm', B, g)
    return softmax(th + al[:, None] * g + np.einsum('rkm,rm->rk', B1, h1))


def train(seeds, steps, step, rate, bite=.75, small=(1., 0.), **arm):
    cases, mean = world(bite, small)
    p = start(seeds, 1.)
    p['la'] = np.log(np.broadcast_to(np.asarray(step, float), p['b'].shape)).copy()
    return climb(p, lambda x: evaluate(x, cases, mean, **arm)[1], steps, rate)


if __name__ == '__main__':
    cases, mean = world()
    p = start([5], 1.4, scale=1.)
    print('slope check', f"{check_slope(lambda x: evaluate(x, cases, mean)[0], lambda x: evaluate(x, cases, mean)[1], p):.0e}")
