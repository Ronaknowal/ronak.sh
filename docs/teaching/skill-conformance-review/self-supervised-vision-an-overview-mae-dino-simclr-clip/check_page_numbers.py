"""Recomputes the experiment's numbers on the page from answers.npz, and the practice answers. Run from the repository root."""
import json, re, numpy as np
z = np.load('public/learn-code/ssv/answers.npz'); n = list(z['models']); N = int(z['pictures'])
r = [np.unpackbits(z[f't{k}'], -1, count=N).mean((2, 3)) for k in range(3)]; g = lambda k, m, t: r[k][n.index(m), t]
page = open('src/learn/data/topics/ssv.jsx', encoding='utf8').read(); js = open('src/learn/data/ssv-results.js', encoding='utf8').read()
arms = {'untrained network': ('untrained', 7), 'plain': ('plain', 4), 'mirrored': ('mirror', 4), 'colour turned': ('colour', 7)}
for name, k in (('NEAREST_ROWS', 0), ('MANY_ROWS', 1), ('FEW_ROWS', 2)):
    for row in json.loads(re.search(name + r' = (.*);', js)[1]):
        ms = [row[0]] if row[0] not in arms else [f'{arms[row[0]][0]} {s}' for s in range(arms[row[0]][1])]
        for t in range(3): assert row[1 + t] == ', '.join(f'{g(k, m, t):.2f}' for m in ms), row
c = [g(2, f'colour {s}', 0) for s in range(7)]; assert round(c[0], 2) == .88 and all(.495 < v < .525 for v in c[1:])
c = [g(2, f'colour {s}', 1) for s in range(7)]; assert (round(min(c), 2), round(max(c), 2)) == (.86, .96)
c = [g(2, f'untrained {s}', 2) for s in range(7)]; assert (round(min(c), 2), round(max(c), 2)) == (.64, .85)
c = [g(1, f'colour {s}', 0) for s in range(7)]; assert (round(min(c), 2), round(max(c), 2)) == (.56, 1)
d = [g(1, f'colour {s}', 0) - g(1, f'colour {s}, head output', 0) for s in range(7)]; assert round(g(1, 'colour 0, head output', 0), 2) == .84 and max(d[1:]) <= .10; print('gap before/after the head', np.round(d, 3))
assert g(0, 'plain 0', 0) == 1 and round(g(0, 'colour 4', 0), 2) == .55
assert max(abs(g(k, f'mirror {s}', 2) - .5) for k in range(3) for s in range(4)) < .04
assert sum(g(2, f'plain {s}', 1) > g(2, 'raw pixels', 1) for s in range(4)) == 3
seven = [round(100 * g(0, f'colour {s}', 0)) for s in range(7)]; assert ', '.join(map(str, seven[:-1])) + f' and {seven[-1]}%' in page, seven
assert sum(v >= .05 for v in d) == 4 and sum(abs(v) < .01 for v in d) == 3
side = [g(1, f'mirror {s}', 2) for s in range(4)]; assert (round(min(side), 2), round(max(side), 2)) == (.51, .54); print('side, 1,000 labels, in standard errors above guessing', np.round((np.array(side) - .5) / (.25 / N)**.5, 1))
b = np.load('public/learn-code/ssv/recheck-baseline.npz'); assert round(float(b['test']), 2) == .81 and sum(g(2, f'plain {s}', 1) > b['test'] for s in range(4)) == 1 and all(g(2, f'colour {s}', 1) > b['test'] for s in range(7))
z2 = np.load('public/learn-code/ssv/recheck-threads.npz')['threads']      # rows as EXTRA in recheck.py; [test, property]
two = lambda v: round(float(v), 2)
assert [two(z2[i, 2, 0]) for i in range(3)] == [.88, .64, .65] and [two(z2[i, 0, 0]) for i in range(3)] == [.98, .79, .80]
assert {two(v) for v in z2[3:9, 2, 0]} == {.50, .51, .52} and two(z2[9, 2, 1]) == .66 and two(g(2, 'plain 1', 1)) == .53
assert all(two(z2[10, k, t]) == two(g(k, 'mirror 3', t)) for k in range(3) for t in range(3))
lr = (1 - .24) * (1 - .64); print('practice 1', round(lr, 4), round(lr**2, 3), round(.36**2, 3), round(.63**2, 3))
body = page[:page.index('data-lesson-ending="practice"')] + js + ''.join(open('public/learn-code/ssv/' + f, encoding='utf8').read() for f in ('by_hand.py', 'by_hand.py.stdout.txt', 'fruit.py', 'agree.py', 'compare.py', 'README.md', 'recheck.py', 'recheck.py.stdout.txt', 'compare.py.stdout.txt', 'agree.py.stdout.txt', 'fruit.py.stdout.txt', 'data-provenance.md', 'test-plan.md'))
lab = {round(v, 4) for a in range(21) for v in ((1 - a * .05)**2, (1 - 2 * a * .05)**2)}
for v in (.2736, .0749, .1296, .3969): assert str(v) not in body and v not in lab
for w in ('road sign', 'X-ray film', 'herbar', 'dried plant', 'concrete;', 'factory', 'bird', 'half turn', 'half a circle'): assert w not in body, w
print('all page numbers agree; no practice value or setting in the body, the lab or the files')
