import sys, time, numpy as np
from world import *; import rivals as R, reader as N
clock = time.process_time
seed = 1
rng = np.random.default_rng(seed)
past = draw(rng, 2000)[2]
mu, cov = R.counted(past)
print('counted covariances: same cell %.2f row %.2f col %.2f rest %.2f' % (cov[0,0], cov[0,1], cov[0,4], cov[0,5]))
t0 = clock(); nets = {}
nets['practised'] = N.practise(past, seed, 8000, .002)
print('8000 steps', round(clock() - t0, 1), 's processor')
nets['untrained'] = N.practise(past, seed, 0, .002)
print('kind          seen | nearest  sum-fit  counted  sum(draws) max(draws) both  practised untrained mean | wrong rule share')
for seen in (5, 7, 9, 12, 15):
    r = np.random.default_rng([99, seen])
    kind, truth, y = draw(r, 400); mask = holes(r, 400, seen); ask = ~mask
    s, m, both, w = R.told_both(y, mask, r)
    preds = [R.nearest(y, mask, 10), R.condition(y, mask, *R.sum_bell(16 / 3)), R.condition(y, mask, mu, cov), s, m, both,
             N.answer(nets['practised'], y, mask), N.answer(nets['untrained'], y, mask), np.full_like(y, 10.)]
    for k, name in ((0, 'one crew '), (1, 'two crews')):
        c = kind == k
        print(name, seen, '|', ' '.join('%7.2f' % typical_miss(p[c], truth[c], ask[c]) for p in preds), '| %.3f' % np.mean((w[c] > .5) != k))
    print('   sum grid fixed for %.2f of asked cells' % reachable(mask)[ask].mean())
print('processor s', round(clock(), 1))
try:
    import psutil; print('peak MB', round(psutil.Process().memory_info().peak_wset/1e6))
except ImportError: pass
