import alone
exec(open('scan.py').read().split("for dec in")[0])
pick = np.concatenate([np.arange(i * N, i * N + 80) for i in range(5)]); a, b, d, e = kind, truth, y, m
kind, truth, y, m, N = a[pick], b[pick], d[pick], e[pick], 80
for dec in (0., .003, .01, .03, .1):
    t0 = clock(); p = alone.fit(y, m, 1, dec); print('alone', dec, row(p), 'on seen %.2f' % typical_miss(p, y, m), 's %.1f' % (clock() - t0), flush=True)
kind, truth, y, m, N = a, b, d, e, 200
for dec in (100., 300.):
    net, parts = plain.fit(y, m, 1, 3000, .003, decay_parts=dec, first=0, width=88); p = plain.answer(net, parts); print('joint', dec, row(p), 'on seen %.2f' % typical_miss(p, y, m), flush=True)
print('total', round(clock(), 1))
