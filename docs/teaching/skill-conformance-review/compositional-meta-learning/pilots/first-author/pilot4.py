"""Rules never practised. join = longer + dial * shorter: dial 1 one crew, dial 0 two crews at once, dial .5 half shared."""
import time, sys, numpy as np, rivals as R, fast_reader as F
from world import SIGMA, holes, typical_miss
clock = time.process_time
def part_range(q): lo = 2 - q; return lo, lo + (10 - lo * (1 + q)) / (2 / 3 + q / 3)
def join(q, a, b): return np.maximum(a, b) + q * np.minimum(a, b)
def draw(rng, n, dials):
    q = np.asarray(dials, float)[rng.integers(len(dials), size=n)]; lo, hi = part_range(q)
    a, b = lo[:, None] + (hi - lo)[:, None] * rng.random((n, 4)), lo[:, None] + (hi - lo)[:, None] * rng.random((n, 4))
    t = join(q[:, None, None], a[:, :, None], b[:, None, :]); return q, t, t + SIGMA * rng.normal(size=t.shape)
def told_form(y, mask, rng, dials, sweeps=70, burn=35, points=73):
    n = len(y); grids, fits = [], []
    for q in dials:
        lo, hi = part_range(q); ax = np.linspace(lo, hi, points); a, b = rng.uniform(lo, hi, (n, 4)), rng.uniform(lo, hi, (n, 4)); tot = 0; best = np.full(n, np.inf)
        def redraw(o, yy, mm, heat):
            g = join(q, ax[None, None], o[:, :, None]); w = mm / (2 * (SIGMA * heat) ** 2)
            c0 = (g ** 2).transpose(0, 2, 1) @ w - 2 * g.transpose(0, 2, 1) @ (w * yy)
            return ax[(-c0 + rng.gumbel(size=c0.shape)).argmax(1)] + (ax[1] - ax[0]) * (rng.random((n, 4)) - .5)
        for s in range(sweeps):
            h = max(1., 12 * (1 - s / (burn * .7))); a = redraw(b, y.transpose(0, 2, 1), mask.transpose(0, 2, 1), h); b = redraw(a, y, mask, h)
            if s >= burn: g = join(q, a[:, :, None], b[:, None, :]); tot = tot + g; best = np.minimum(best, ((g - y) ** 2 * mask).sum((1, 2)))
        grids.append(tot / (sweeps - burn)); fits.append(best)
    f = np.array(fits); w = np.exp(-(f - f.min(0)) / (2 * SIGMA ** 2)); w /= w.sum(0); return (w[:, :, None, None] * np.array(grids)).sum(0)
if __name__ == '__main__':
    seed = int(sys.argv[1]); steps = int(sys.argv[2]); DIALS = (1., 0., .5); sets = {}
    arms = {'one crew only': (1.,), 'both': (0., 1.), 'spread, no .5': (0., .1, .2, .3, .7, .8, .9, 1.)}
    for q in DIALS:
        for seen in (7, 9, 12, 15): r = np.random.default_rng([97, seed, seen, int(q * 10)]); _, t, y = draw(r, 300, (q,)); sets[q, seen] = t, y, holes(r, 300, seen)
    def show(name, f): print(name.ljust(30), ' | '.join(' '.join('%5.2f' % typical_miss(f(y, m), t, ~m) for s in (7, 9, 12, 15) for t, y, m in [sets[q, s]]) for q in DIALS), flush=True)
    print('dial 1 (one crew)  | dial 0 (two crews) | dial .5 (never practised), at 7, 9, 12, 15 seen')
    show('nearest', lambda y, m: R.nearest(y, m, 10)); show('told one crew', lambda y, m: R.condition(y, m, *R.sum_bell(16 / 3)))
    r = np.random.default_rng(5); t0 = clock(); show('told dial 0 or 1', lambda y, m: told_form(y, m, r, (0., 1.))); show('told form, 5 dials', lambda y, m: told_form(y, m, r, (0., .25, .5, .75, 1.))); print('  s', round(clock() - t0, 1))
    for name, dials in arms.items():
        past = draw(np.random.default_rng([1, seed]), 2000, dials)[2]; show('counted bell, ' + name, lambda y, m: R.condition(y, m, *R.counted(past)))
        t0 = clock(); net = F.practise(past, seed, steps, .01); show('practised, ' + name, lambda y, m: F.answer(net, y, m)); print('  s', round(clock() - t0, 1), flush=True)
    import psutil; print('total', round(clock(), 1), 'peak MB', round(psutil.Process().memory_info().peak_wset / 1e6))
