"""Pilot 1: does a Poisson-based choice of the rate's timescale go wrong on non-Poisson trains?
Seeds 1-2 settings worlds (hand rule tuning), 3-5 pilot worlds. Never printed as results."""
import sys, time
import numpy as np
from trains import *

KINDS = ['poisson', 'dead', 'regular', 'bursty', 'gain']
NS = [5, 20, 80]
SIGMAS = np.array([2, 3, 5, 7, 10, 15, 20, 30, 40, 60, 80, 120, 160, 250, 400]) / 1000
WIDTHS = np.array([5, 8, 10, 20, 25, 40, 50, 100, 125, 200, 250, 500, 1000]) / 1000
REPS = int(sys.argv[1]) if len(sys.argv) > 1 else 30
t_start = time.process_time()

# 0. checks: mean intensity and CV / LV of each kind on a flat rate
rng = np.random.default_rng(0)
flat = np.full(GRID.size, 20.0)
print('check: flat 20 Hz, 400 trials')
for kind in KINDS:
    trials = [sample_trial(rng, flat, kind) for _ in range(400)]
    C = counts_1ms(trials)
    mean_rate = C[:, WIN].sum() / (400 * (W1 - W0))
    isi = np.concatenate([np.diff(t) for t in trials])
    cv, lv = cv_lv(isi)
    cnt = C[:, WIN].sum(1)
    ff = cnt.var() / cnt.mean()
    print(f'  {kind:8s} rate {mean_rate:6.2f} Hz  CV {cv:.3f}  LV {lv:.3f}  Fano(1 s) {ff:.3f}')

res = {}
for world in [1, 2, 3, 4, 5]:
    wr = np.random.default_rng(1000 + world)
    R = rate_shape(wr)
    for kind in KINDS:
        for n in NS:
            rows = []
            for rep in range(REPS):
                rr = np.random.default_rng([world, KINDS.index(kind), n, rep])
                C = counts_1ms([sample_trial(rr, R, kind) for _ in range(n)])
                ks = kernel_scores(C, R, SIGMAS)
                bs = bin_scores(C, R, WIDTHS)
                rows.append((ks, bs))
            res[(world, kind, n)] = rows
    print(f'world {world} done, cpu {time.process_time() - t_start:.0f} s', flush=True)

# tune hand rules on worlds 1-2: one sigma and one width minimising mean ISE over all conditions
def mean_ise(worlds, fam):
    acc = 0; cnt = 0
    for (w, k, n), rows in res.items():
        if w in worlds:
            for ks, bs in rows:
                acc = acc + (ks if fam == 'k' else bs)[:, 0]; cnt += 1
    return acc / cnt
hk = SIGMAS[np.argmin(mean_ise([1, 2], 'k'))]
hb = WIDTHS[np.argmin(mean_ise([1, 2], 'b'))]
print(f'tuned hand rules on worlds 1-2: sigma {hk*1000:.0f} ms, bin {hb*1000:.0f} ms')

def summarise(fam, grid, hand_fixed, hand_tuned):
    print(f'\n== {"kernel" if fam=="k" else "bins"}: median over reps of ISE / oracle ISE; picks in ms (median); flat ISE / oracle')
    print('kind     n   poisson-cost   cross-trial   hand-fixed  hand-tuned  flat   | pick P  pick X  pick oracle')
    for kind in KINDS:
        for n in NS:
            r = []
            for w in [3, 4, 5]:
                for ks, bs in res[(w, kind, n)]:
                    s = ks if fam == 'k' else bs
                    ise = s[:, 0]; orc = ise.min()
                    iP = np.argmin(s[:, 1]); iX = np.argmin(s[:, 2])
                    flat_ise = ise[-1] if fam == 'b' else np.nan
                    r.append((ise[iP] / orc, ise[iX] / orc,
                              ise[np.argmin(abs(grid - hand_fixed))] / orc,
                              ise[np.argmin(abs(grid - hand_tuned))] / orc,
                              flat_ise / orc, grid[iP], grid[iX], grid[np.argmin(ise)]))
            r = np.array(r)
            med = np.median(r, 0)
            print(f'{kind:8s} {n:3d}  {med[0]:6.2f}        {med[1]:6.2f}      {med[2]:6.2f}     {med[3]:6.2f}   {med[4]:6.2f} | {med[5]*1000:5.0f}  {med[6]*1000:5.0f}  {med[7]*1000:5.0f}')

summarise('k', SIGMAS, 0.020, hk)
summarise('b', WIDTHS, 0.050, hb)
print(f'\ncpu total {time.process_time() - t_start:.0f} s')
