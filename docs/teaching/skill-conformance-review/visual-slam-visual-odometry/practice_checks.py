"""Recomputes the answers of the practice tasks. Run from the repository root."""
import sys, math
sys.dont_write_bytecode = True
sys.path.insert(0, 'public/learn-code/visual-slam')
import numpy as np
from path_errors import align, absolute_error, relative_error

print('1', [(s, math.log(.01) / math.log(1 - .6**s)) for s in (5, 3)],
      '1c', 500 * .01, math.log(1 / 500) / math.log(1 - .6**5))
for name, C, d in (('A', 1, (.2, 1)), ('B', -1, (.2, 1)), ('C', 1, (.2, -1)), ('D', -1, (.2, -1))):
    print('2', name, np.linalg.solve([[.6, -d[0]], [1, -d[1]]], [C, 0]))
print('2b', np.linalg.solve([[.1, -.3], [1, -1]], [1, 0]), '2c', 2.5 * .35)
print('3', 2 / 1.55, 2 / 1.55 * 9.3, 2 / 1.40, 2 / 1.40 * 9.3)

def walk(slip=0, size=1.):
    h, p, R, C = 0., np.zeros(2), [], []
    for k in range(33):
        if k in (8, 16, 24): h += np.pi / 2
        if k == 16: h += np.radians(slip)
        c, s = np.cos(h), np.sin(h); R.append([[c, s], [-s, c]]); C.append(p); p = p + size * np.array([c, s])
    return np.array(R), np.array(C)
R0, C0 = walk()
jit = C0 + np.random.default_rng(1).normal(0, .04, C0.shape)
for name, (R, C) in (('A', walk(size=.8)), ('B', walk(slip=12)), ('C', (R0, jit))):
    print('5', name, *(round(absolute_error(align(C, C0, s)[1], C0), 2) for s in (False, True)), np.round(relative_error(R, C, R0, C0, 1), 3))
