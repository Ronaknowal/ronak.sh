"""The rival "one step for each evening" when all houses share one plan, searched again with care, for the streets of street_test.py.

The first search (six starts, one number at a time) stopped at poor plans of steps. There is a better kind: bold steps let the
steep direction grow, and the last step wipes it out, if it is right to about one percent. To find it we need many plans.
With one shared plan the miss along each direction of the plan follows its own simple rule, so the mean discomfort of the 200
past houses can be computed for 100,000 plans at once, without walking.
Usage: python pacing_test.py first last out.json"""
import json
import sys
import time

import numpy as np
from radiators import EVENINGS, NOISE, ROOMS, discomfort, street, walk


def scorer(G, R, X):
    values, axes = np.linalg.eigh(G[0] @ G[0].T)
    z = np.stack([-R @ axes, *(x @ axes for x in X)], 1)                 # houses x (wish, four noises) x directions
    second = np.einsum('nak,nbk->kab', z, z) / len(R)

    def score(plans):
        total = 0
        for mu, m in zip(values, second):
            c = np.zeros((len(plans), EVENINGS + 1))
            c[:, 0] = 1
            for j in range(EVENINGS):
                c = c * (1 - plans[:, [j]] * mu)
                c[:, j + 1] -= plans[:, j] * mu
            total = total + .5 * ((c @ m) * c).sum(1)
        return total
    return score, values[-1]


def search(G, R, X):
    score, steepest = scorer(G, R, X)
    sizes, last = np.geomspace(.5, 80, 13), np.linspace(.97, 1.03, 61)
    grid = lambda *lists: np.stack(np.meshgrid(*lists), -1).reshape(-1, EVENINGS) / steepest
    plans = np.concatenate([grid(sizes, sizes, sizes, sizes), grid(sizes, sizes, sizes, last)])
    plans = plans[np.argsort(score(plans))[:50]]
    kept = score(plans)
    for zoom in (1.2, 1.05, 1.01, 1.002, 1.0005):
        for _ in range(60):
            tries = np.repeat(plans[:, None], 2 * EVENINGS, 1)
            for j in range(EVENINGS):
                tries[:, 2 * j, j] *= zoom
                tries[:, 2 * j + 1, j] /= zoom
            s = score(tries.reshape(-1, EVENINGS)).reshape(len(plans), -1)
            k, better = s.argmin(1), s.min(1) < kept
            if not better.any():
                break
            plans[better], kept[better] = tries[np.arange(len(plans)), k][better], s.min(1)[better]
    return plans[kept.argmin()], float(kept.min()), steepest


if __name__ == '__main__':
    result, clock = {}, time.process_time()
    for seed in range(int(sys.argv[1]), int(sys.argv[2]) + 1):
        rng = np.random.default_rng(seed)
        G, R = street(rng, 200, 0.0)
        N, W = street(rng, 400, 0.0)
        Xp, Xn = NOISE * rng.normal(size=(EVENINGS, 200, ROOMS)), NOISE * rng.normal(size=(EVENINGS, 400, ROOMS))
        rates, past, steepest = search(G, R, Xp)
        assert abs(discomfort(G, R, walk(G, R, Xp, np.eye(ROOMS), rates)).mean() - past) < 1e-6 * past      # the short cut equals the walk
        e = discomfort(N, W, walk(N, W, Xn, np.eye(ROOMS), rates))
        off = discomfort(N, W, walk(N, W, Xn, np.eye(ROOMS), rates * np.array([1, 1, 1, 1.02])))
        result[seed] = {'mean': float(e.mean()), 'median': float(np.median(e)), 'worse': float((e > discomfort(N, W, 0 * W)).mean()), 'past': past,
                        'setting': [round(float(r * steepest), 3) for r in rates], 'last step 2% larger': float(off.mean())}
        print(seed, result[seed], f'{time.process_time() - clock:.1f} s', flush=True)
        with open(sys.argv[3], 'w', encoding='utf-8') as f:
            json.dump(result, f)
