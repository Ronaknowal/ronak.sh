"""python practice_dials.py 201 202 ... : practice 6 (a pull that fades for far trips) and practice 7 (late and early cost the same)."""
import json, sys, time
from losses import *; from commuters import *
r = np.random.default_rng(301); who = commuters(r, 3000); z = trips(r, who, 5)

def fade(d, y, turns=60, step=.3):
    """d = log pull to the average, extra, log cap below, log cap above, log of the distance over which a far trip loses half its pull"""
    a = np.full(len(y), AVERAGE); lam = np.exp(d[0]); low, high, far = np.exp(d[2:5])
    for _ in range(turns):
        u = y - a[:, None]; a = a + step * ((np.clip(u, -low, high) / (1 + np.maximum(u - high, 0) / far)).mean(1) + d[1] - lam * (a - AVERAGE))
    return a
def even(a, later): return np.abs(later - a[:, None]).mean()

out = {}
for s in map(int, sys.argv[1:]):
    r = np.random.default_rng(s); past = commuters(r, 300); y, later = trips(r, past, 5), trips(r, past, 20); o = out[str(s)] = {}
    found = {}
    for k in ('squared', 'squared + extra', 'extra + cap above', 'extra + two caps'): found[k] = tune_well(k, y, later, s, found)[0]
    caps = found['extra + two caps']; f = lambda d: judged(fade(d, y), later)[0].mean(); x = np.r_[caps, np.log(100)]; best, size, g = f(x), .5, np.random.default_rng(s); found = {}
    for _ in range(140):
        t = x + size * g.normal(size=5) * (g.random(5) < .7); v = f(t)
        if v < best: best, x, size = v, t, min(size * 1.4, .8)
        else: size = max(size * .95, .02)
    o['two caps'], o['with fade'], o['fade distance'] = (float(true_cost(advice('extra + two caps', caps, z), who).mean()), float(true_cost(fade(x, z), who).mean()), float(np.exp(x[4])))
    for k in ('squared', 'judged', 'squared + extra', 'extra + cap above', 'extra + two caps'):
        form = FORMS[k]; name = k if k != 'judged' else 'middle'
        if k == 'judged': FORMS['middle'] = (lambda u, d: np.sign(u), [])
        d = found[k] = tune_well(name, y, later, s, found, score=lambda d: even(advice(name, d, y), later))[0]; a = advice(name, d, z)
        o['even: ' + name] = float(expected_cost(a - who[0], who[1], who[2], late=1.).mean()); o['dials: ' + name] = list(map(float, d))
    json.dump(out, open('runs/practice.json', 'w'), indent=0); print(s, {k: np.round(v, 3).tolist() for k, v in o.items()}, flush=True)
json.dump(out, open('runs/practice.json', 'w'), indent=0); print('processor %.1f s' % time.process_time())
