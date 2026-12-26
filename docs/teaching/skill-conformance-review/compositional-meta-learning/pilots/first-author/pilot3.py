import time, numpy as np, plain
from world import *
clock = time.process_time
past = draw(np.random.default_rng(1), 2000)[2]; N = 200; cells = []
for seen in (5, 7, 9, 12, 15):
    r = np.random.default_rng([98, seen]); kind, truth, y = draw(r, 1000); m = holes(r, 1000, seen); cells.append((kind[:N], truth[:N], y[:N], m[:N]))
kind, truth, y, m = [np.concatenate(z) for z in zip(*cells)]
G = np.concatenate([past, y]); M = np.concatenate([np.ones((2000, 4, 4), bool), m])
for name, first, rate, dec in (('past and new together', 2000, .003, 0.), ('past and new together', 2000, .003, .03), ('new only', 0, .003, .03)):
    t0 = clock()
    def show(t, net, parts):
        p = plain.answer(net, parts[-len(y):])
        print(f'{name}, decay {dec}, step {t}'.ljust(48), ' '.join('%5.2f/%5.2f' % tuple(typical_miss(p[s][kind[s] == c], truth[s][kind[s] == c], ~m[s][kind[s] == c]) for c in (0, 1))
              for s in [slice(i * N, i * N + N) for i in range(5)]), 'on seen %.2f' % typical_miss(p, y, m), flush=True)
    plain.fit(G if first else y, M if first else m, 1, 6000, rate, decay_parts=dec, first=first, watch=(3000, show))
    print('   processor s', round(clock() - t0, 1), flush=True)
import psutil; print('total', round(clock(), 1), 'peak MB', round(psutil.Process().memory_info().peak_wset / 1e6))
