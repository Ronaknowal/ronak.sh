import fast_reader as F
exec(open('pilot3.py').read().split("for name, first")[0])
def row(p): return ' '.join('%5.2f/%5.2f' % tuple(typical_miss(p[s][kind[s] == c], truth[s][kind[s] == c], ~m[s][kind[s] == c]) for c in (0, 1)) for s in [slice(i * N, i * N + N) for i in range(5)])
for dec in (1., 3.):
    for first in (2000, 0):
        net, parts = plain.fit(G if first else y, M if first else m, 1, 3000, .003, decay_parts=dec, first=first); print('plain', 'together' if first else 'new only', dec, row(plain.answer(net, parts[-len(y):])), flush=True)
for rate in (.01, .02, .04):
    print('reader 3000 steps, rate', rate, row(F.answer(F.practise(past, 1, 3000, rate), y, m)), flush=True)
print('total', round(clock(), 1))
