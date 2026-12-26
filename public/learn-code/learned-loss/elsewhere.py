"""Another model: usual time AND a rain number, ten trips, five of them in the rain. The losses of runs/main_300.json are used as they are."""
import json, time
from losses import *; from commuters import *
r = np.random.default_rng(307); n = 2000; who = commuters(r, n); rain = r.normal(3, 2, n); wet = np.tile([0., 1.], 5); y = trips(r, who, 10) + rain[:, None] * wet

def fit(pull, back, turns=200, step=.2):
    """Steps on both numbers. The pull to the average is weaker by half for ten trips; for the rain number it is scaled by the two spreads, (5/2) squared, and by its share of wet trips."""
    a, b = np.full(n, AVERAGE), np.full(n, 3.)
    for _ in range(turns):
        v = pull(y - a[:, None] - b[:, None] * wet)
        a, b = a + step * (v.mean(1) - back / 2 * (a - AVERAGE)), b + step * ((v * wet).mean(1) - back / 2 * 25 / 4 / 4 * (b - 3))
    return a, b
def score(a, b): return float((expected_cost(a - who[0], who[1], who[2]) + expected_cost(a + b - who[0] - rain, who[1], who[2])).mean() / 2)

out = {}
for s, run in json.load(open('runs/main_300.json')).items():
    d = run['dials']; out[s] = {k: score(*fit(lambda u: FORMS[k][0](u, d[k][1:]), np.exp(d[k][0]))) for k in FORMS}
    f = np.array(d['free loss']); out[s]['free loss'] = score(*fit(lambda u: free_pull(u, f[1:]), np.exp(f[0]))); print(s, {k: round(v, 3) for k, v in out[s].items()}, flush=True)
json.dump(out, open('runs/elsewhere.json', 'w'), indent=0); print('processor %.1f s' % time.process_time())
