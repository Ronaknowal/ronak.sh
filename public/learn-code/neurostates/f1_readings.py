"""F1: how much of a cell's trial-to-trial variation can each reading predict?

Held-out share of single-trial deviations (from each grating's training mean) explained, pooled over
cells and five contiguous blocks. Every arm sees the same trials. Seeds 20100 + run.
    OMP_NUM_THREADS=1 python f1_readings.py <part>     part: main | extras | check | lab
Writes runs/f1_<part>.json.
"""
import json
import sys
import time

import numpy as np

import world as W

ARMS = ['running split', 'pupil', 'camera readings', 'population total', 'peer reading',
        'camera + peers', 'linear on true states', 'limit']


def arms_for(w):
    Y, g = w['counts'], w['grating']
    camera = np.column_stack([w['pupil'], w['running'], w['face']])
    states = np.column_stack([w['arousal'], w['move'], w['inner']])

    def running_split(D, train, fit, valid):
        r = w['running']

        def make(a, rows):
            P = np.zeros_like(D)
            for gg in (0, 1):
                for rr in (0, 1):
                    sel_rows = rows[(g[rows] == gg) & (r[rows] == rr)]
                    if len(sel_rows):
                        P[(g == gg) & (r == rr)] = D[sel_rows].mean(0)
            return P
        make.alphas = [0]
        return make

    def ridge_on(X):
        def predictor(D, train, fit, valid):
            def make(a, rows):
                Z = W.standardise(X, rows)
                Wt = W.ridge(Z[rows], D[rows] - D[rows].mean(0), a)
                return D[rows].mean(0) + Z @ Wt
            return make
        return predictor

    def population_total(D, train, fit, valid):
        def make(a, rows):
            tot = D.sum(1, keepdims=True) - D            # the other cells, summed
            x = tot - tot[rows].mean(0)
            y = D - D[rows].mean(0)
            slope = (x[rows] * y[rows]).sum(0) / ((x[rows] ** 2).sum(0) + 1e-12)
            return D[rows].mean(0) + x * slope
        make.alphas = [0]
        return make

    def peers_with(extra):
        def predictor(D, train, fit, valid):
            def make(a, rows):
                X = D if extra is None else np.column_stack([extra, D])
                mu, sd = X[rows].mean(0), X[rows].std(0)
                sd[sd == 0] = 1.0
                Z = (X - mu) / sd
                k = 0 if extra is None else extra.shape[1]
                zp = W.peers_predict(Z, a, rows, n_extra=k)
                return mu[k:] + sd[k:] * zp
            return make
        return predictor

    def limit(D, train, fit, valid):
        E = W.deviations(w['expected'], g, train)

        def make(a, rows):
            return E
        make.alphas = [0]
        return make

    return {
        'running split': running_split,
        'pupil': ridge_on(w['pupil'][:, None]),
        'camera readings': ridge_on(camera),
        'population total': population_total,
        'peer reading': peers_with(None),
        'camera + peers': peers_with(camera),
        'linear on true states': ridge_on(states),
        'limit': limit,
    }


def one_world(seed, cells, q_inner, rel=0.5, trials=600):
    rng = np.random.default_rng(seed)
    w = W.recording(rng, trials=trials, cells=cells, pupil_rel=rel, q_inner=q_inner)
    out, chosen = {}, {}
    for name, pred in arms_for(w).items():
        out[name], chosen[name] = W.held_out_share(w['counts'], w['grating'], pred)
    return out, chosen


def main(part):
    t0 = time.process_time()
    rows = []
    if part == 'main':
        for cells in [5, 10, 20, 40, 80, 320]:
            for q in [0.0, 0.25]:
                for run in range(1, 21):
                    s, ch = one_world(20100 + run, cells, q)
                    rows.append(dict(cells=cells, q_inner=q, rel=0.5, trials=600, run=run, seed=20100 + run, share=s, alpha=ch))
    elif part == 'extras':
        for rel, trials in [(0.2, 600), (0.8, 600), (0.5, 1200)]:
            for run in range(1, 21):
                s, ch = one_world(20100 + run, 80, 0.25, rel=rel, trials=trials)
                rows.append(dict(cells=80, q_inner=0.25, rel=rel, trials=trials, run=run, seed=20100 + run, share=s, alpha=ch))
    elif part == 'check':
        # the leave-one-column identity against one ridge regression per cell (run 1, 20 cells)
        rng = np.random.default_rng(20101)
        w = W.recording(rng, cells=20)
        D = W.deviations(w['counts'], w['grating'], np.arange(600))
        Z = W.standardise(D, np.arange(600))
        rows_ = np.arange(600)
        worst = 0.0
        for a in [1e-2, 1.0, 1e2]:
            fast = W.peers_predict(Z, a, rows_)
            for j in range(20):
                X = np.delete(Z, j, axis=1)
                direct = X @ W.ridge(X, Z[:, j], a)
                worst = max(worst, float(np.abs(direct - fast[:, j]).max()))
        rows.append(dict(largest_difference=worst))
    elif part == 'lab':
        rng = np.random.default_rng(20101)
        w = W.recording(rng, cells=320, q_inner=0.25)
        Y, g = w['counts'], w['grating']
        n = len(g)
        cell = 0
        lab = dict(counts=Y[:, cell].tolist(), grating=g.tolist(), pupil=w['pupil'].tolist(),
                   running=w['running'].tolist(), face=w['face'][:, 0].tolist(), arousal=w['arousal'].tolist())
        # held-out predictions of cell 0 from each reading (contiguous blocks), for sorting
        for cells in [5, 20, 80, 320]:
            sub = dict(w)
            sub['counts'] = Y[:, :cells]
            sub['expected'] = w['expected'][:, :cells]
            arms = arms_for(sub)
            pred = np.zeros(n)
            for test in W.blocks(n):
                train = np.setdiff1d(np.arange(n), test)
                D = W.deviations(sub['counts'], g, train)
                fit, valid = train[: int(0.8 * len(train))], train[int(0.8 * len(train)):]
                make = arms['peer reading'](D, train, fit, valid)
                errs = [((D[valid] - make(a, fit)[valid]) ** 2).sum() for a in W.ALPHAS]
                a = W.ALPHAS[int(np.argmin(errs))]
                pred[test] = make(a, train)[test, cell]
            lab[f'peers_{cells}'] = pred.tolist()
        rows.append(lab)
    cpu = time.process_time() - t0
    with open(f'runs/f1_{part}.json', 'w') as f:
        json.dump(dict(part=part, cpu_seconds=cpu, rows=rows), f)
    print(f'f1 {part}: {len(rows)} rows, {cpu:.1f} processor seconds')


if __name__ == '__main__':
    main(sys.argv[1])
