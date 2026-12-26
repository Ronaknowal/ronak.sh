"""One examination for every method: the same new nights, the same readings, the same past.
    python score.py WORLD RUN       writes runs/WORLD-RUN.json
Run r uses its own 1,000 past nights. The new nights are the same for all runs."""
import glob, json, os, sys, time
import numpy as np
from van import (G, exact, hidden, log_bell, log_shape, lost, nights, one_bell, pick_readings, whole_nights)
from rivals import fit_all, fit_kernel
from networks import as_one_bell, everywhere, past_of
import torch

COUNTS = dict(steady=(1, 3, 10), fault=(1, 2, 3, 10, 20))
CHANCE_COUNTS = (2, 3, 10)                                      # on fault nights
NIGHTS, CHANCE_NIGHTS, DRAWS = 400, 300, 400


def new_nights(world, k):
    rng = np.random.default_rng([97, k])
    Y = nights(rng, NIGHTS, world)
    idx = pick_readings(rng, NIGHTS, k)
    return Y, idx, np.take_along_axis(Y, idx, 1)


def marks(Y, idx, m, s, shape=None):
    H = hidden(idx)
    out = dict(one_bell=log_bell(Y, m, s)[H].mean(), miss_elsewhere=((m - Y)[H] ** 2).mean() ** .5,
               miss_at_readings=((m - Y)[~H] ** 2).mean() ** .5, coverage=(np.abs(Y - m) < 1.96 * s)[H].mean())
    if shape is not None:
        out['full_shape'] = shape[H].mean()
    return out


def chance(curves):
    return lost(curves).mean(1)


def chance_marks(p, truth, happened):
    gap = np.abs(p - truth)
    return dict(distance=gap.mean(), above_02=(gap > .2).mean(), brier=((p - happened) ** 2).mean())


def in_parts(rng, f, idx, y, draws, step=50):
    """Chance of loss from whole nights and from bells place by place."""
    a, b = [], []
    for i in range(0, len(idx), step):
        q = f(idx[i:i + step], y[i:i + step])
        a.append(chance(whole_nights(rng, q, draws)))
        m, s = one_bell(q)
        b.append(chance(m[:, None] + s[:, None] * rng.normal(size=(len(m), draws, G))))
    return np.concatenate(a), np.concatenate(b)


def belief_marks(f, Y, idx, y, step=100):
    m, s, shape = [], [], []
    for i in range(0, len(idx), step):
        q = f(idx[i:i + step], y[i:i + step])
        a, b = one_bell(q)
        m.append(a), s.append(b), shape.append(log_shape(Y[i:i + step], q))
    return marks(Y, idx, np.concatenate(m), np.concatenate(s), np.concatenate(shape))


def rounded(v):
    if isinstance(v, dict):
        return {k: rounded(a) for k, a in v.items()}
    return v if isinstance(v, str) else round(float(v), 5)


def one_run(W, r):
    return {name: [[p[r:r + 1] for p in pair] for pair in part] for name, part in W.items()}


def exact_side(world, k):
    """The exact answer does not depend on the run: work it out once and keep it."""
    file = f'runs/exact-{world}-{k}.npz'
    if not os.path.exists(file):
        Y, idx, y = new_nights(world, k)
        f = lambda i, v: exact(i, v, world)
        row, c, truth = belief_marks(f, Y, idx, y), slice(0, CHANCE_NIGHTS), np.zeros(0)
        if k in CHANCE_COUNTS:
            truth, alone = in_parts(np.random.default_rng([95, k]), f, idx[c], y[c], 2000)
            row['whole'] = chance_marks(truth, truth, lost(Y[c]))
            row['place_by_place'] = chance_marks(alone, truth, lost(Y[c]))
        np.savez(file, truth=truth, row=json.dumps(row, default=float))
    kept = np.load(file)
    return json.loads(str(kept['row'])), kept['truth']


if __name__ == '__main__':
    world, run = sys.argv[1], int(sys.argv[2])
    began, past = time.process_time(), past_of(world, run)
    rivals, notes = fit_all(past, np.random.default_rng([9, run]))
    print('fitted', round(time.process_time() - began), 's', notes, flush=True)
    if world == 'steady':
        rivals['kernel from 10 nights'] = fit_kernel(past[:10])
    nets = {}
    for file in sorted(glob.glob(f'saved/*-{world}-*.pt')):
        kind, width = file.replace('\\', '/').split('/')[-1].split('-')[0], int(file.split('width')[-1][:-3])
        W = torch.load(file)
        if run < len(W['encoder'][0][0]):
            nets[kind + ('' if width == 64 else f' {width}')] = (kind, one_run(W, run))
    result = dict(notes={k: str(v) for k, v in notes.items()})
    for k in COUNTS[world]:
        Y, idx, y = new_nights(world, k)
        rng, rows, c = np.random.default_rng([96, run, k]), {}, slice(0, CHANCE_NIGHTS)
        happened, chances = lost(Y[c]), world == 'fault' and k in CHANCE_COUNTS
        rows['exact'], truth = exact_side(world, k)
        for name, f in rivals.items():
            rows[name] = belief_marks(f, Y, idx, y)
            if chances and name in ('one kernel', 'kinds', 'similar nights'):
                whole, alone = in_parts(rng, f, idx[c], y[c], DRAWS)
                rows[name].update(whole=chance_marks(whole, truth, happened), place_by_place=chance_marks(alone, truth, happened))
        for name, (kind, W) in nets.items():
            m, s = everywhere(kind, W, idx, y, draws=100)
            a, b = as_one_bell(m, s)
            shape = None
            if m.ndim == 4:
                shape = np.logaddexp.reduce(log_bell(Y[:, None], m[0], s[0]), axis=1) - np.log(m.shape[2])
            rows[name] = marks(Y, idx, a[0], b[0], shape)
            if ' ' in name or not chances:
                continue
            alone = np.concatenate([chance(a[0][i:i + 50, None] + b[0][i:i + 50, None] * rng.normal(size=(50, DRAWS, G)))
                                    for i in range(0, CHANCE_NIGHTS, 50)])
            rows[name]['place_by_place'] = chance_marks(alone, truth, happened)
            if kind == 'latent':
                m, s = everywhere(kind, W, idx[c], y[c], draws=DRAWS, seed=k)
                whole = np.concatenate([chance(m[0][i:i + 50] + s[0][i:i + 50] * rng.normal(size=m[0][i:i + 50].shape))
                                        for i in range(0, CHANCE_NIGHTS, 50)])
                rows[name]['whole'] = chance_marks(whole, truth, happened)
        result[str(k)] = rows
        print(k, {n: round(float(v['one_bell']), 3) for n, v in rows.items()}, round(time.process_time() - began), 's', flush=True)
    result['processor_seconds'] = round(time.process_time() - began)
    json.dump(rounded(result), open(f'runs/{world}-{run}.json', 'w'))
