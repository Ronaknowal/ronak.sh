"""Experiment A, one seed per call: python finals_a.py <seed> [pairs]

For every world, size and condition: `pairs` pairs of sessions (week 1, week 2), and for every arm the
number of pairs in which its one-sided test at 5 % says 'sense improved'. Writes runs/a_<seed>.json.
Seeds 1400 to 1409 are the final runs; the settings were fixed before they were opened.
"""
import json, os, sys, time
import numpy as np
from world import session, measures, claims, extreme_counts, TESTED

t0 = time.process_time()
seed = int(sys.argv[1])
pairs = int(sys.argv[2]) if len(sys.argv) > 2 else 20000
CHUNK = 2500
rng = np.random.default_rng(seed)

# (mean, line) in week 1 and week 2; the line is her height above the blank mean, c + mean/2
CONDITIONS = {
    'C0 nothing changes': ((1.0, 1.0), (1.0, 1.0)),
    'C1 willingness only': ((1.0, 1.0), (1.0, 0.5)),
    'C2 sense only': ((1.0, 1.0), (1.5, 1.0)),
    'C3 sense up, more cautious': ((1.0, 1.0), (1.5, 1.6)),
    'C4 more cautious only': ((1.0, 1.0), (1.0, 1.5)),
}
out = {'seed': seed, 'pairs': pairs, 'cells': []}
for sig in (1.0, 1.25):
    for p_lapse in (0.0, 0.04):
        for spoons in (100, 400):
            for name, ((m1, l1), (m2, l2)) in CONDITIONS.items():
                hits = {arm: 0 for arm in TESTED}
                slopes = []
                for start in range(0, pairs, CHUNK):
                    k = min(CHUNK, pairs - start)
                    w1 = measures(session(rng, k, m1, l1, sig, spoons // 2, spoons // 2, p_lapse))
                    w2 = measures(session(rng, k, m2, l2, sig, spoons // 2, spoons // 2, p_lapse))
                    for arm, said in claims(w1, w2).items():
                        hits[arm] += int(said.sum())
                    slopes.append(float(np.median(w1['fitted slope'][0])))
                out['cells'].append({'sig': sig, 'p_lapse': p_lapse, 'spoons': spoons, 'condition': name,
                                     'claims': hits, 'median_fitted_slope_week1': float(np.median(slopes))})

# Extreme counts: 50 salted + 50 blank spoons, three ways of handling a share of 0 or 1
out['extreme'] = []
for dprime in (1.0, 2.0, 3.0):
    for c in (0.0, 0.5):
        e = extreme_counts(rng, 20000, dprime, c)
        out['extreme'].append({'dprime': dprime, 'c': c, 'extreme_share': float(e['extreme_share']),
                               'loglinear_mean': float(np.mean(e['loglinear'])),
                               'half_n_mean': float(np.mean(e['half_n'])),
                               'dropped_mean': float(np.nanmean(e['dropped'])),
                               'kept_share': float(np.mean(~np.isnan(e['dropped'])))})
out['process_seconds'] = round(time.process_time() - t0, 1)
os.makedirs('runs', exist_ok=True)
with open(f'runs/a_{seed}.json', 'w', encoding='utf-8') as fh:
    json.dump(out, fh, indent=1)
print(f'seed {seed}: {len(out["cells"])} cells, {pairs} pairs each, {out["process_seconds"]} s of processor time')
