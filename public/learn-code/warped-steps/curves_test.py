"""Final test with the heat-demand curves. Usage: python curves_test.py world folder [name of an arm to leave out]"""
import json
import sys
import time

import numpy as np
from curves_net import DAYS, STEPS, copies, demand, draw, forward, ordinary_start, slopes, train

world, folder, left_out = int(sys.argv[1]), sys.argv[2], sys.argv[3:]
clock = time.process_time()
FACTORS = np.geomspace(.25, 4, 9)


def exam(seed, houses):
    x, y, p = draw(np.random.default_rng(seed), houses, DAYS)
    grid = np.stack(np.meshgrid(np.linspace(-1, 1, 9), np.linspace(-1, 1, 9)), -1).reshape(-1, 2)
    grid = np.broadcast_to(grid, (houses, 81, 2))
    return x, y, grid, demand(p, grid)


CHOOSE, TEST = exam(5000 + world, 200), exam(6000 + world, 400)


def go(houses, start, T, mover, at=(STEPS,)):
    """Error of every house (mean over 81 places, true curve), capped at 25, after the steps in `at`."""
    x, y, grid, truth = houses
    a, memory, out = copies(start, len(x)), {}, []
    for j in range(max(at)):
        with np.errstate(all='ignore'):
            a = [w - m for w, m in zip(a, mover(j, slopes(a, T, x, y)[1], memory))]
            if j + 1 in at:
                out.append(np.minimum(np.nan_to_num(((forward(a, T, grid)[0] - truth) ** 2).mean(1), nan=25., posinf=25.), 25))
    return np.array(out)


def steps(size):
    return lambda j, g, m: [s * q for s, q in zip(size, g)]


def run_up(size, keep):
    def mover(j, g, m):
        m['v'] = [keep * v + q for v, q in zip(m.get('v', [0] * 6), g)]
        return [s * v for s, v in zip(size, m['v'])]
    return mover


flat = lambda g: np.concatenate([q.reshape(len(q), -1) for q in g], 1)


def matrix(P, fade):
    def mover(j, g, m):
        v, out, i = flat(g) @ P / (1 + fade * j), [], 0
        for q in g:
            n = q[0].size
            out.append(v[:, i:i + n].reshape(q.shape))
            i += n
        return out
    return mover


result = {}


def judge(name, start, T, make, dials):
    """dials: list of lists. Full grid on the 200 choosing houses; a list whose last or first value wins grows by itself."""
    dials, scores = [list(d) for d in dials], {}
    while True:
        for key in np.ndindex(*map(len, dials)):
            values = tuple(d[i] for d, i in zip(dials, key))
            if values not in scores:
                scores[values] = float(go(CHOOSE, start, T, make(*values)).mean())
        best = min(scores, key=scores.get)
        if best[0] == dials[0][-1]:
            dials[0].append(best[0] * dials[0][-1] / dials[0][-2])
        elif best[0] == dials[0][0]:
            dials[0].insert(0, best[0] * dials[0][0] / dials[0][1])
        else:
            break
    e = go(TEST, start, T, make(*best), (1, 3, STEPS))
    result[name] = {'mean': e.mean(1).tolist(), 'median': np.median(e, 1).tolist(), 'capped': int((e[-1] >= 25).sum()), 'houses': np.round(e[-1], 6).tolist(),
                    'setting': [float(b) for b in best], 'chosen at': scores[best], 'tried': len(scores), 'clock': time.process_time() - clock}
    print(f'{name:42s}', np.round(e.mean(1), 4), 'median', round(float(np.median(e[-1])), 4), 'capped', result[name]['capped'], np.round(best, 4), f'{time.process_time() - clock:.0f} s', flush=True)
    with open(f'{folder}/curves-{world}.json', 'w', encoding='utf-8') as f:
        json.dump(result, f)
    return best


start, same = ordinary_start(world)
result['average curve'] = float(((TEST[3] - CHOOSE[3].mean(0)) ** 2).mean())
one = np.ones(6)
a0 = judge('ordinary start, plain steps', start, same, lambda a: steps(a * one), [np.geomspace(.02, 2, 14)])[0]
judge('ordinary start, momentum', start, same, lambda a, b: run_up(a * one, b), [a0 * np.geomspace(.1, 4, 8), (.3, .6, .8, .9)])
# average curvature of 500 past houses, read along their plain walks (after 0, 3 and 10 steps)
x, y, _ = draw(np.random.default_rng(30 + world), 500, DAYS)
a, H = copies(start, 500), 0
for j in range(STEPS + 1):
    if j in (0, 3, 10):
        for q in range(0, 500, 100):
            big = [np.repeat(w[q:q + 100], DAYS, 0) for w in a]
            F = flat(slopes(big, same, x[q:q + 100].reshape(-1, 1, 2), y[q:q + 100].reshape(-1, 1), seed=np.ones((100 * DAYS, 1)))[1])
            H = H + F.T @ F / (3 * 500 * DAYS)
    a = [w - a0 * q for w, q in zip(a, slopes(a, same, x, y)[1])]
values, axes = np.linalg.eigh(H)
judge('ordinary start, average curvature', start, same, lambda q, damp, fade: matrix(q * (axes / (values + damp * values[-1])) @ axes.T, fade),
      [(.4, .7, 1, 1.5, 2.5), (1e-3, 1e-2, 3e-2, .1, .3, 1), (0, .3)])
nets, first = {}, a0 * one
for name, target, learn in (('steps for each block', 'walk', ('step',)), ('fixed layers, local without', 'local', ('T', 'step')), ('fixed layers, local full', 'local full', ('T', 'step')),
                            ('fixed layers, through the walk', 'walk', ('T', 'step')), ('learned start', 'walk', ('start', 'step')), ('learned start and steps for each block', 'walk', ('start', 'step')),
                            ('learned start and fixed layers', 'walk', ('start', 'T', 'step'))):
    if name in left_out:
        continue
    s, T, size = train(start, same, first, 20 + world, target, learn, one_step=name == 'learned start')
    judge(name, s, T, lambda c: steps(c * size), [FACTORS])
    result[name]['steps'] = size.tolist()
    nets[name] = (s, T, size * result[name]['setting'][0])
# no network: products of powers; past houses give the average and the spread of their weights


def powers(x, top=5):
    return np.stack([x[..., 0] ** i * x[..., 1] ** j for i in range(top + 1) for j in range(3) if i + j <= top], -1)


x, y, _ = draw(np.random.default_rng(50 + world), 5000, 2 * DAYS)
F = powers(x)
A, b, p = np.einsum('nki,nkj->nij', F, F), np.einsum('nki,nk->ni', F, y), F.shape[-1]
mean, spread, noise = np.zeros(p), np.eye(p), .02
for _ in range(40):
    inverse = np.linalg.inv(spread)
    V = np.linalg.inv(A / noise + inverse)
    m = np.einsum('nij,nj->ni', V, b / noise + inverse @ mean)
    mean = m.mean(0)
    spread = V.mean(0) + (m - mean).T @ (m - mean) / len(m)
    noise = ((y - np.einsum('nki,ni->nk', F, m)) ** 2).mean() + np.einsum('nij,nji->', V, A) / y.size
x, y, grid, truth = TEST
F, inverse = powers(x), np.linalg.inv(spread)
m = np.linalg.solve(np.einsum('nki,nkj->nij', F, F) / noise + inverse, (np.einsum('nki,nk->ni', F, y) / noise + inverse @ mean)[..., None])[..., 0]
e = ((np.einsum('nki,ni->nk', powers(grid), m) - truth) ** 2).mean(1)
result['no network'] = {'mean': [None, None, float(e.mean())], 'median': [None, None, float(np.median(e))], 'capped': 0, 'houses': np.round(e, 6).tolist()}
result['clock'] = time.process_time() - clock
with open(f'{folder}/curves-{world}.json', 'w', encoding='utf-8') as f:
    json.dump(result, f)
nets['ordinary start, plain steps'] = (start, same, a0 * one)
np.savez_compressed(f'{folder}/nets-{world}.npz', mean=mean, spread=spread, noise=noise, **{f'{name}|{i}': w for name, (s, T, size) in nets.items() for i, w in enumerate([*s, *T, size])})
print('no network', round(float(e.mean()), 4), 'average curve', round(result['average curve'], 4), f'{result["clock"]:.0f} s')
