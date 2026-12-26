"""python main_run.py 300 201 202 ... : learn or tune every arm on past commuters, score it on the exam lists, save runs/."""
import json, os, sys, time
from beliefs import *; from losses import *
N, seeds = int(sys.argv[1]), [int(s) for s in sys.argv[2:]]
LISTS = {'5 trips': (301, 3000, 5, {}, 8.), '20 trips': (302, 1000, 20, {}, 8.), '100 trips': (303, 600, 100, {}, 8.),
         'chance .4': (304, 1500, 5, dict(chances=[.4]), 8.), 'no hold-ups': (305, 1500, 5, dict(chances=[0.]), 8.), 'mean 20': (306, 1500, 5, {}, 20.)}
if N < 100: LISTS = dict(list(LISTS.items())[:3])
if os.environ.get('CHECK'): LISTS = {'5 trips': (950, 3000, 5, {}, 8.), '20 trips': (951, 400, 20, {}, 8.)}
exam = {}
for name, (seed, n, k, how, hold) in LISTS.items():
    r = np.random.default_rng(seed); who = commuters(r, n, **how); exam[name] = (who, trips(r, who, k, hold), hold)
seen = {k: likelihood(y) for k, (_, y, _) in exam.items()}
cost = lambda k, a: true_cost(a, exam[k][0], exam[k][2])

fixed = {k: {'best possible': None, 'own 75% point': cost(k, np.quantile(y, .75, axis=1)), 'own average': cost(k, y.mean(1)), 'past average': cost(k, np.full(len(y), AVERAGE))} for k, (_, y, _) in exam.items()}
SHARE = {'chance .4': np.tile([0, 0, 0, .2], 5) + 1e-12, 'no hold-ups': np.tile([.2, 0, 0, 0], 5) + 1e-12}
for k, (who, y, hold) in exam.items():      # the best possible knows the changed world, the counted belief does not
    log, table = tables(hold)
    fixed[k]['best possible'] = cost(k, best_advice(seen[k] if hold == HOLD else likelihood(y, log), share=SHARE.get(k, np.full(20, .05)), cost=table))
out = 'runs/main_%d' % N; os.makedirs('runs', exist_ok=True)
S = json.load(open(out + '.json')) if os.path.exists(out + '.json') else {}
for s in seeds:
    t0 = time.process_time(); r = np.random.default_rng(s); past = commuters(r, N); y, later = trips(r, past, 5), trips(r, past, 20); arms, dials = {}, {}
    for name in FORMS: d = dials[name] = tune(name, y, later, s); arms[name] = lambda z, name=name, d=d: advice(name, d, z)
    along = {n: [float(judged(advice(n, np.r_[d[0] + e, d[1:]], y), later)[0].mean()) for e in (-2, -1, 0, 1, 2)] for n, d in dials.items()}
    start = free_start(dials['squared + extra'])
    for name, held in (('free loss', 0),) + ((('free, stopped early', N // 4),) if N < 100 else ()):
        d = dials[name] = learn_free(y, later, start, held=held); arms[name] = lambda z, d=d: walk(d, z, .3, 200)
    b = count_belief(np.c_[y, later]); dials['counted belief'] = np.r_[b[0], b[1], b[2]]
    each = {k: {n: cost(k, f(z)) for n, f in arms.items()} | {'counted belief': cost(k, best_advice(seen[k], *b))} for k, (_, z, _) in exam.items()}
    S[str(s)] = {'dials': {n: list(map(float, d)) for n, d in dials.items()}, 'scores': {k: {n: float(c.mean()) for n, c in v.items()} for k, v in each.items()},
                 'fixed': {k: {n: float(c.mean()) for n, c in v.items()} for k, v in fixed.items()}, 'along': along, 'seconds': time.process_time() - t0}
    json.dump(S, open(out + '.json', 'w'), indent=0)
    k = '5 trips'; np.savez_compressed('%s_%d.npz' % (out, s), **{n: c.astype(np.float32) for n, c in (each[k] | fixed[k]).items()})
    print(N, s, {n: round(v, 3) for n, v in S[str(s)]['scores'][k].items()}, '%.1f s' % S[str(s)]['seconds'], flush=True)
print({k: {n: round(v, 3) for n, v in w.items()} for k, w in S[str(seeds[0])]['fixed'].items()}, 'processor %.1f s' % time.process_time())
