import sys, time, numpy as np
from world import *; import rivals as R, table_reader as T
clock = time.process_time
print('largest slope error', T.check())
past = draw(np.random.default_rng(1), 2000)[2]; mu, cov = R.counted(past)
tests = {}
for seen in (5, 7, 9, 12, 15):
    r = np.random.default_rng([98, seen]); kind, truth, y = draw(r, 1000); tests[seen] = (kind, truth, y, holes(r, 1000, seen))
def show(name, f):
    print(name.ljust(26), ' '.join('%5.2f/%5.2f' % tuple(typical_miss(p[k == c], tr[k == c], ~m[k == c]) for c in (0, 1))
          for k, tr, y, m in tests.values() for p in [f(y, m)]), flush=True)
print('one crew / two crews at 5, 7, 9, 12, 15 seen')
show('nearest', lambda y, m: R.nearest(y, m, 10)); show('counted bell', lambda y, m: R.condition(y, m, mu, cov))
show('told one crew', lambda y, m: R.condition(y, m, *R.sum_bell(16 / 3)))
for width, layers, rate in ((32, 2, .003), (32, 3, .003), (32, 3, .01)):
    t0 = clock(); w = lambda t, net: show(f'{width} x {layers}, {rate}, step {t}', lambda y, m: T.answer(net, y, m))
    T.practise(past, 1, 6000, rate, width, layers, watch=(2000, w)); print('   processor s', round(clock() - t0, 1), flush=True)
import psutil; print('total processor s', round(clock(), 1), 'peak MB', round(psutil.Process().memory_info().peak_wset / 1e6))
