"""python search_again.py 300 : the search for dials with three starts (three searches, best on the past commuters) for the sets of runs/first/main_300.json. Writes runs/main_300.json."""
import json, sys, time
from losses import *; from commuters import *
N = int(sys.argv[1]); S = json.load(open('runs/first/main_%d.json' % N)); lists = list(next(iter(S.values()))['scores'])
HOW = {'5 trips': (301, 3000, 5, {}, 8.), '20 trips': (302, 1000, 20, {}, 8.), '100 trips': (303, 600, 100, {}, 8.),
       'chance .4': (304, 1500, 5, dict(chances=[.4]), 8.), 'no hold-ups': (305, 1500, 5, dict(chances=[0.]), 8.), 'mean 20': (306, 1500, 5, {}, 20.)}
for s, run in S.items():        # 1. fix every setting
    r = np.random.default_rng(int(s)); past = commuters(r, N); y, later = trips(r, past, 5), trips(r, past, 20); found = {}; run['past'] = {}
    for k in FORMS: found[k], run['past'][k] = tune_well(k, y, later, int(s), found, first=run['dials'][k]); run['dials'][k] = list(map(float, found[k]))
    f = np.array(run['dials']['free loss']); run['past']['free loss'] = [float(judged(walk(f, y), later)[0].mean())]
    print(N, s, 'stuck:', {k: round(v[0] - min(v), 3) for k, v in run['past'].items() if v[0] - min(v) > .003}, flush=True)
for k in lists:                 # 2. then the exams
    seed, n, m, how, hold = HOW[k]; r = np.random.default_rng(seed); who = commuters(r, n, **how); z = trips(r, who, m, hold)
    for s, run in S.items():
        old = np.load('runs/first/main_%d_%s.npz' % (N, s)) if k == '5 trips' else None; each = {}
        for name in FORMS: each[name] = true_cost(advice(name, np.array(run['dials'][name]), z), who, hold); run['scores'][k][name] = float(each[name].mean())
        if old: np.savez_compressed('runs/main_%d_%s.npz' % (N, s), **{q: each[q].astype(np.float32) if q in each else old[q] for q in old.files})
json.dump(S, open('runs/main_%d.json' % N, 'w'), indent=0); print('processor %.1f s' % time.process_time())
