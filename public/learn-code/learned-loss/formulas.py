"""python formulas.py 201 202 ... : a small search over formulas for the pull. A formula is a tree; trees are grown, swapped and changed, the best are kept."""
import json, os, sys, time
from losses import *; from commuters import *
TWO, ONE, LEAF = ['+', '-', '*', 'min', 'max'], ['neg', 'tanh', 'abs'], ['u', 'u', 1., 2., 4.]

def grow(r, depth):
    if depth == 0 or r.random() < .25: return LEAF[r.integers(5)]
    return (TWO[r.integers(5)], grow(r, depth - 1), grow(r, depth - 1)) if r.random() < .8 else (ONE[r.integers(3)], grow(r, depth - 1))

def value(t, u):
    if t == 'u': return u
    if not isinstance(t, tuple): return t
    a = value(t[1], u)
    if len(t) == 2: return {'neg': np.negative, 'tanh': np.tanh, 'abs': np.abs}[t[0]](a)
    return {'+': np.add, '-': np.subtract, '*': np.multiply, 'min': np.minimum, 'max': np.maximum}[t[0]](a, value(t[2], u))

def places(t, at=()): return [at] + ([x for i in range(1, len(t)) for x in places(t[i], at + (i,))] if isinstance(t, tuple) else [])
def get(t, at): return t if not at else get(t[at[0]], at[1:])
def put(t, at, new): return new if not at else tuple(put(x, at[1:], new) if i == at[0] else x for i, x in enumerate(t))
def show(t): return t if t == 'u' else '%.2g' % t if not isinstance(t, tuple) else '%s(%s)' % (t[0], ', '.join(show(x) for x in t[1:]))

def train(t, y, step=.3, back=.1, turns=30):
    a = np.full(len(y), AVERAGE)
    for _ in range(turns): a = np.clip(a + step * (np.broadcast_to(value(t, y - a[:, None]), y.shape).mean(1) - back * (a - AVERAGE)), -50, 90)
    return a

def search(r, y, later, size=40, rounds=12):
    tried, memo = [0], {}
    def score(t):
        if t not in memo: tried[0] += 1; c = judged(train(t, y), later)[0].mean(); memo[t] = c + .002 * len(places(t)) if np.isfinite(c) else 99
        return memo[t]
    with np.errstate(all='ignore'):
        crowd = ['u'] + [grow(r, 3) for _ in range(size - 1)]
        for _ in range(rounds):
            crowd.sort(key=score); new = crowd[:4]
            while len(new) < size:
                a, b = (crowd[min(r.integers(0, size, 3))] for _ in 'ab'); at = places(a); at = at[r.integers(len(at))]; other = places(b)
                c = put(a, at, get(b, other[r.integers(len(other))]) if r.random() < .6 else grow(r, 2))
                if len(places(c)) <= 15: new.append(c)
            crowd = new
        crowd.sort(key=score); t = crowd[0]; numbers = [p for p in places(t) if isinstance(get(t, p), float)]
        def build(x):
            s = t
            for p, v in zip(numbers, x[2:]): s = put(s, p, float(v))
            return s
        f = lambda x: judged(train(build(x), y, np.exp(x[0]), np.exp(x[1])), later)[0].mean()       # then tune step, pull to the average and constants
        x = np.r_[np.log(.3), np.log(.1), [get(t, p) for p in numbers]]; best, width = f(x), .3
        for _ in range(300):
            z = x + width * r.normal(size=len(x)) * (r.random(len(x)) < .5); tried[0] += 1; c = f(z)
            if c < best: best, x, width = c, z, min(width * 1.3, .6)
            else: width = max(width * .96, .02)
    return t, build(x), np.exp(x[:2]), tried[0]

if __name__ == '__main__':
    r = np.random.default_rng(int(os.environ.get('EXAM', 301))); who = commuters(r, 3000); z = trips(r, who, 5); out = {}
    for s in map(int, sys.argv[1:]):
        r = np.random.default_rng(s); past = commuters(r, 300); y, later = trips(r, past, 5), trips(r, past, 20)
        raw, t, (step, back), n = search(np.random.default_rng(40 + s), y, later)
        v = lambda u: float(np.broadcast_to(value(t, np.array([float(u)])), 1)[0]); slope = (v(.5) - v(-.5))
        out[str(s)] = dict(raw=show(raw), formula=show(t), step=step, back=back, tried=n, score=float(true_cost(train(t, z, step, back), who).mean()), longer=float(true_cost(train(t, z, step, back, 600), who).mean()),
                           extra=v(0) / slope if slope else None, cap=v(40) - v(20) < .1 * 20 * slope, curve=[[u, v(u)] for u in np.arange(-15, 20.1, .5)])
        o = out[str(s)]; print(s, 'cost %.3f, longer %.3f, %d candidates, step %.2f, back %.2f, extra %s, cap %s:' % (o['score'], o['longer'], n, step, back, o['extra'] and round(o['extra'], 2), o['cap']), o['formula'], '   found as', o['raw'], flush=True)
    os.makedirs('runs', exist_ok=True); json.dump(out, open('runs/formulas.json', 'w'), indent=0, default=float); print('processor %.1f s' % time.process_time())
