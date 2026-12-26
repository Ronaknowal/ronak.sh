"""Experiment B, one block per call: python finals_b.py <seed> <spoons> [repeats] [fit_repeats]

Every method estimates a threshold `repeats` times in three conditions: her line at 1.0 (the base),
her line at 0.5 (readier to say yes, nothing else changed) and the base with a lapse share of 0.05.
Fitting methods run `fit_repeats` times (each fit is slow). Writes runs/b_<seed>_<spoons>.json.
Seeds 1410 to 1413 at 160 and 640 spoons are the final runs.
"""
import json, os, sys, time
import numpy as np
from world import METHODS_B, FITTED, run_method, target

t0 = time.process_time()
seed, spoons = int(sys.argv[1]), int(sys.argv[2])
repeats = int(sys.argv[3]) if len(sys.argv) > 3 else 1000
fit_repeats = int(sys.argv[4]) if len(sys.argv) > 4 else 300
rng = np.random.default_rng(seed)
CONDITIONS = {'base': (1.0, 0.0), 'readier': (0.5, 0.0), 'lapses': (1.0, 0.05)}
out = {'seed': seed, 'spoons': spoons, 'methods': {}}
for method in METHODS_B:
    r = fit_repeats if method in FITTED else repeats
    est = {}
    for cond, (line, p_lapse) in CONDITIONS.items():
        est[cond] = [round(float(v), 5) for v in run_method(rng, method, r, spoons, line, p_lapse)]
    out['methods'][method] = {'repeats': r, 'target_base': target(method, 1.0), 'target_readier': target(method, 0.5),
                              'estimates': est}
    print(f'{method:42s} {time.process_time() - t0:6.1f} s', flush=True)
out['process_seconds'] = round(time.process_time() - t0, 1)
os.makedirs('runs', exist_ok=True)
with open(f'runs/b_{seed}_{spoons}.json', 'w', encoding='utf-8') as fh:
    json.dump(out, fh)
print(f'seed {seed}, {spoons} spoons: {out["process_seconds"]} s of processor time')
