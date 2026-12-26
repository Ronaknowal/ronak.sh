"""python stairs.py 201 202 ... : where a big gain comes from. Five training steps from the average trip, no pull to the average."""
import json, os, sys, time
from losses import *; from commuters import *
r = np.random.default_rng(int(os.environ.get('EXAM', 301))); who = commuters(r, 3000); z = trips(r, who, 5)
score = lambda a: float(true_cost(a, who).mean())

def steps(d, y, turns=5):
    """d = log step, extra, log cap below, log cap above, shift of the start"""
    a = np.full(len(y), AVERAGE + d[4])
    for _ in range(turns): a = a + np.exp(d[0]) * (np.clip(y - a[:, None], -np.exp(d[2]), np.exp(d[3])).mean(1) + d[1])
    return a

def fit(free, y, later, start, seed=3, tries=300):
    rng = np.random.default_rng(seed); x = np.array(start, float); f = lambda d: judged(steps(d, y), later)[0].mean(); best, size = f(x), .5
    for _ in range(tries):
        t = x + size * rng.normal(size=5) * free; t[0] = min(t[0], np.log(3)); v = f(t)
        if v < best: best, x, size = v, t, min(size * 1.4, 1)
        else: size = max(size * .95, .02)
    return best, x

out = {}
for s in map(int, sys.argv[1:]):
    r = np.random.default_rng(s); past = commuters(r, 300); y, later = trips(r, past, 5), trips(r, past, 20); T = {}
    plain = np.array([np.log(.1), 0, 20, 20, 0]); V = {}
    def three(name, free, start, smaller):
        """The usual search, another seed, and one from the best smaller setting (new caps at 10 minutes). The best on the past commuters is kept."""
        c = np.array(max(smaller, key=lambda d: -judged(steps(d, y), later)[0].mean()) if smaller else plain)
        if free[2]: c[2:4] = np.minimum(c[2:4], np.log(10))
        r = [fit(free, y, later, start), fit(free, y, later, start, 1003), fit(free, y, later, c, 2003)]
        V[name] = [float(v) for v, _ in r]; T[name] = min(r, key=lambda q: q[0])[1]
    for on in [(0, 0, 0), (1, 0, 0), (0, 1, 0), (1, 1, 0), (1, 1, 1)]:      # two orders share these five settings
        step, extra, caps = on; name = lambda q: ('step ' * q[0] + 'extra ' * q[1] + 'caps ' * q[2]).strip() or 'plain'
        if not any(on): T['plain'] = plain; continue
        three(name(on), np.array([step, extra, caps, caps, 0]), [plain[0], 0, 1.2 if caps else 20, 1.2 if caps else 20, 0], [T[name(q)] for q in ((0, 0, 0), (1, 0, 0), (0, 1, 0), (1, 1, 0)) if sum(q) == sum(on) - 1 and all(a <= b for a, b in zip(q, on))])
    three('shifted start, own step', np.array([1, 0, 0, 0, 1]), plain, [T['step']])
    R = {k: dict(past=V.get(k), dials=list(map(float, d)), scores={str(j): score(steps(d, z, j)) for j in (5, 10, 20, 50, 1000)}) for k, d in T.items()}
    d = T['step extra']; free = learn_free(y, later, np.r_[-9, np.exp(d[0]) / .1 * (KNOTS + d[1])], step=.1, turns=5, back=False)
    R['free loss at step .1'] = dict(dials=list(map(float, free)), scores={str(j): score(walk(free, z, .1, j, back=False)) for j in (5, 10, 20, 50, 1000)})
    out[str(s)] = R; print(s, {k: round(v['scores']['5'], 3) for k, v in R.items()}, 'after 1,000:', {k: round(v['scores']['1000'], 3) for k, v in R.items()}, flush=True)
os.makedirs('runs', exist_ok=True); json.dump(out, open('runs/stairs.json', 'w'), indent=0); print('processor %.1f s' % time.process_time())
