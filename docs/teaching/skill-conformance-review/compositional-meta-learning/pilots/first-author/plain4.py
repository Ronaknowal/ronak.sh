exec(open('pilot3.py').read().split("for name, first")[0])
for first, dec in ((2000, .1), (2000, .3), (0, .1), (0, .3)):
    _, parts_net = None, None
    net, parts = plain.fit(G if first else y, M if first else m, 1, 3000, .003, decay_parts=dec, first=first); p = plain.answer(net, parts[-len(y):])
    print('together' if first else 'new only', dec, ' '.join('%5.2f/%5.2f' % tuple(typical_miss(p[s][kind[s] == c], truth[s][kind[s] == c], ~m[s][kind[s] == c]) for c in (0, 1)) for s in [slice(i * N, i * N + N) for i in range(5)]), flush=True)
print('total', round(clock(), 1))
