"""Final test in the houses: ten fresh streets, three questions. Every dial is chosen on the 200 past houses of the street.
Usage: python street_test.py first last out.json"""
import json
import sys
import time

import numpy as np
from radiators import EVENINGS, NOISE, ROOMS, curvature_from_nudges, discomfort, learn_box, street, walk

I, evening = np.eye(ROOMS), np.arange(EVENINGS)
SHRINK = (0, .5, 1, 1.5, 2, 3, 4, 6, 8)
FACTORS = (.3, .45, .6, .8, 1, 1.3, 1.6, 2.2, 3)
DAMP = (1e-5, 1e-4, 3e-4, 1e-3, 3e-3, 1e-2, 3e-2, .1, .3, 1)
LIMITS = (1, 2, 5, 10, 20, 50)


def one_street(seed, vary, noise=NOISE, lean=False, pump_too=False):
    rng = np.random.default_rng(seed)
    G, R = street(rng, 200, vary)
    N, W = street(rng, 400, vary)
    if lean:                                                 # wishes lie mostly along the steep directions: all rooms alike
        values, axes = np.linalg.eigh(np.exp(-abs(np.arange(ROOMS)[:, None] - np.arange(ROOMS)) / 2.0))
        size = np.array([.1, .2, .3, .5, 1.2, 2.])
        tilt = axes @ np.diag(size * np.sqrt(ROOMS / (size ** 2).sum())) @ axes.T
        R, W = R @ tilt, W @ tilt
    Xp, Xn = noise * rng.normal(size=(EVENINGS, 200, ROOMS)), noise * rng.normal(size=(EVENINGS, 400, ROOMS))
    learning = np.random.default_rng(seed + 50_000)
    exact = np.einsum('nki,nkj->ij', G, G) / 200
    measured = curvature_from_nudges(G, R, learning, noise)
    top = np.linalg.eigvalsh(measured)[-1]
    past = lambda P, rates, m=0.0: float(discomfort(G, R, walk(G, R, Xp, P, rates, m)).mean())
    out, kept = {}, {}

    def judge(name, P, rates, m=0.0):
        e = discomfort(N, W, walk(N, W, Xn, P, rates, m))
        kept[name] = (P, rates, m)
        out[name] = {'mean': float(e.mean()), 'median': float(np.median(e)), 'worse': float((e > discomfort(N, W, 0 * W)).mean())}

    def choose(name, matrices, factors, momenta=(0.0,)):
        """matrices: list of (label, P). Full search; the shrinking list goes on while its last value wins."""
        factors, shrink, scores = list(factors), list(SHRINK), {}
        while True:
            for i, (_, P) in enumerate(matrices):
                for f in factors:
                    for b in shrink:
                        for m in momenta:
                            if (i, f, b, m) not in scores:
                                scores[i, f, b, m] = past(P, f / (1 + b * evening), m)
            i, f, b, m = best = min(scores, key=scores.get)
            if b == shrink[-1] and b < 60:
                shrink.append(b * 1.5)
            elif f == factors[-1]:
                factors.append(f * 1.35)
            elif f == factors[0]:
                factors.insert(0, f / 1.35)
            else:
                break
        judge(name, matrices[i][1], f / (1 + b * evening), m)
        out[name].update(past=scores[best], setting=[matrices[i][0], round(f, 4), b, m], tried=len(scores))

    out['nothing'] = {'mean': float(discomfort(N, W, 0 * W).mean()), 'median': float(np.median(discomfort(N, W, 0 * W))), 'worse': 0.0}
    plain = [('I/top', I / top)]
    choose('one step, shrinking', plain, np.geomspace(.3, 30, 16))
    choose('momentum, shrinking', plain, np.geomspace(.3, 30, 16), (.1, .3, .5, .7, .9))
    # one free step for every evening: coordinate search from six orders
    best = (np.inf, None)
    for begin in (kept['one step, shrinking'][1], *[np.array(q) / 1.0 for q in ((1, 1, 20, 60), (60, 1, 1, 1), (1, 30, 1, 5), (1, 1.5, 4, 30), (2, 2, 2, 2))]):
        q, v = np.array(begin, float), past(I / top, np.array(begin, float))
        for zoom in (1.5, 1.2, 1.07, 1.02):
            for _ in range(8):
                for j in evening:
                    for c in (zoom, 1 / zoom):
                        p = q.copy()
                        p[j] *= c
                        u = past(I / top, p)
                        if u < v:
                            q, v = p, u
        if v < best[0]:
            best = (v, q)
    judge('one step for each evening', I / top, best[1])
    out['one step for each evening'].update(past=best[0], setting=[round(float(x), 2) for x in best[1]])
    # a step for each valve and a full box, both learned from slopes only, both from the same round start
    begin = I / np.sqrt(top)
    valves = learn_box(G, R, np.random.default_rng(seed + 60_000), begin, noise=noise, diagonal=True)
    choose('learned step for each valve', [('learned', valves)], FACTORS)
    box = learn_box(G, R, np.random.default_rng(seed + 70_000), begin, noise=noise)
    choose('learned box', [('learned', box)], FACTORS)
    short = learn_box(G, R, np.random.default_rng(seed + 70_000), begin, visits=100, noise=noise)
    choose('learned box, a third of the visits', [('learned', short)], FACTORS)

    def damped(H):
        values, axes = np.linalg.eigh(H)
        return [(d, axes @ np.diag(1 / (np.maximum(values, 0) + d * top)) @ axes.T) for d in DAMP]
    choose('curvature from nudges', damped(measured), FACTORS)
    choose('curvature from exact plans', damped(exact), FACTORS)
    # both together: the box goes on learning from the nudged curvature
    P = kept['curvature from nudges'][0]
    f = out['curvature from nudges']['setting'][1]
    values, axes = np.linalg.eigh(P * f)
    both = learn_box(G, R, np.random.default_rng(seed + 80_000), axes @ np.diag(np.sqrt(np.maximum(values, 1e-12))) @ axes.T, rate=.01, noise=noise)
    choose('box learned on from nudges', [('learned', both)], FACTORS)
    out['box'] = box.tolist()
    if pump_too:
        N2, W2 = street(np.random.default_rng(seed + 90_000), 400, vary, pump=True)
        rest = discomfort(N2, W2, 0 * W2)
        pump = {'nothing': {'mean': float(rest.mean())}}
        for name in ('one step, shrinking', 'momentum, shrinking', 'one step for each evening', 'learned step for each valve', 'curvature from nudges', 'learned box'):
            P, rates, m = kept[name]
            path = [discomfort(N2, W2, w) for w in walk(N2, W2, Xn, P, rates, m, trace=True)]
            pump[name] = {'mean': float(path[-1].mean()), 'median': float(np.median(path[-1])), 'worse each evening': [float((e > rest).mean()) for e in path],
                          'median each evening': [float(np.median(e)) for e in path]}
        # guard: home if the discomfort passes limit x that of the first day, then one safe plain step each evening
        P, rates, _ = kept['learned box']
        safe = 1.5 / top                                    # below 2/top no direction of an ordinary house can grow

        def guarded(A, Q, X, limit):
            w, home, start = np.zeros_like(Q), np.zeros(len(Q), bool), discomfort(A, Q, 0 * Q)
            for j in evening:
                slope = np.einsum('nij,ni->nj', A, np.einsum('nij,nj->ni', A, w) - Q + X[j])
                new = np.where(home[:, None], w - safe * slope, w - rates[j] * slope @ P)
                alarm = ~home & (discomfort(A, Q, new) > limit * start)
                w = np.where(alarm[:, None], 0, new)
                home |= alarm
            return discomfort(A, Q, w), home
        free = past(P, rates)
        cost = {c: float(guarded(G, R, Xp, c)[0].mean()) for c in LIMITS}
        # rule fixed beforehand: the smallest limit that costs at most 5% on past houses
        limit = next((c for c in LIMITS if cost[c] <= 1.05 * free), LIMITS[-1])
        pump['guard'] = {'limit': limit, 'past cost': cost, 'past free': free}
        for name, (A, Q) in {'street': (N, W), 'pump': (N2, W2)}.items():
            e, home = guarded(A, Q, Xn, limit)
            pump['guard'][name] = {'mean': float(e.mean()), 'median': float(np.median(e)), 'sent home': float(home.mean())}
        # the test in advance: the miss along a direction with sharpness mu (eigenvalue of P H) is multiplied by 1 - rate mu each evening
        for name, A in (('street', N), ('pump', N2)):
            mu = np.sort(np.linalg.eigvals(np.einsum('ij,nkj,nkl->nil', P, A, A)).real, 1)
            grown = np.abs(np.prod(1 - rates[:, None, None] * mu, 0)).max(1)
            pump['test ' + name] = {'median eigenvalues': np.median(mu, 0).tolist(), 'median factor': float(np.median(grown)), 'share above 1': float((grown > 1).mean())}
        for name in ('one step, shrinking', 'learned box'):
            Q, r, m = kept[name]
            path = [discomfort(N, W, w) for w in walk(N, W, Xn, Q, r, m, trace=True)]
            pump[name]['ordinary houses, median each evening'] = [float(np.median(e)) for e in path]
            pump[name]['ordinary houses, worse each evening'] = [float((e > discomfort(N, W, 0 * W)).mean()) for e in path]
        out['pump'] = pump
    return out


if __name__ == '__main__':
    first, last, file = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3]
    clock, result = time.process_time(), {}
    for seed in range(first, last + 1):
        result[seed] = {'one plan': one_street(seed, 0.0), 'plans vary': one_street(seed, .2, pump_too=True),
                        'no noise': one_street(seed, .2, noise=0.0), 'all rooms alike': one_street(seed, .2, lean=True)}
        with open(file, 'w', encoding='utf-8') as f:
            json.dump(result, f)
        print(seed, f'{time.process_time() - clock:.1f} s', flush=True)
