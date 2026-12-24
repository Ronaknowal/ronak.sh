"""Why does one rule make so many false marks in noisy scans? One setting changed at a time, on the first 12 validation patients."""
import numpy as np
from drawn_chest import draw
from marks import mark, tidy
from rule import rule
from scanners import A, read

patients = [draw(200000 + i, i % 2 == 0) for i in range(12)]
scans = {name: [read(p, name) for p in patients] for name in ('A', 'noise')}
print('brightness limit  smallest volume   false marks per scan: scanner A   more noise')
for bright, smallest in ((-750, .02), (-750, .04), (-300, .02), (-300, .04)):
    row = []
    for name, group in scans.items():
        marks = [tidy([mark(v, s, A, p['balls'], truth) for v, s in rule(hu, lung, A, (bright, smallest, 0))]) for p, (hu, lung, truth, _) in zip(patients, group)]
        row.append(np.mean([sum(m[1] < 0 and m[0] >= .140711 for m in one) for one in marks]))      # score limit of the rule of set 1
    print(f'{bright:12d} HU  {smallest:12.2f} ml  {row[0]:33.2f}  {row[1]:11.2f}')
