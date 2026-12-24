"""Recompute every number in the practice solutions. Practice 7 is robust_fit.py itself."""
import numpy as np
at, tan, deg, rad = np.arctan, np.tan, np.degrees, np.radians
Z = np.array([1, 1.25, 2, 2.5, 5]); A = 1.2 * Z; B = np.array([1, 1.3, 2.3, 2.4, 4])
ar = lambda p: np.mean(abs(p - Z) / Z); d1 = lambda p: np.mean(np.maximum(p / Z, Z / p) < 1.25)
print('1', ar(A), d1(A), ar(B), d1(B), 'median-scaled', ar(A * 2 / np.median(A)), ar(B * 2 / np.median(B)), 2 / np.median(B))
print('2 depth', 3 * 1500 / 500, 'width', .9 * 500 / 1500 * 3, 'corner', 2 * deg(at(1 / 3)))
e = at(1.2 / 4) - at(1.2 / 5); print('3 pitch', deg(e), 'then 12 m reads', 1.2 / tan(at(1.2 / 12) - e), 'f', 750 / 1.25, 'h', 1.2 / 1.25)
print('4', 12 * .8 / (.8 - .5), 12 * .8 / (.8 + .2))
f, h = 1000, 1.6; near = f * h / (460 - .5 - 359.5); print('5 near', near, 'height rows', f * 2.2 / near, 'X', (840 - 640) / f * near - 1)
print('  far-left edge', 640 + 1.2 / 21 * 1000, 'middle of box', (840 + 640 + 1.2 / 21 * 1000) / 2)
print('  tilt .3', [h / tan(at(h / near) + rad(t)) for t in (.3, -.3)], 'raised .4', (h - .4) / (h / near), 'ray', deg(np.arctan2(2.2, 18.5)))
r = Z / B; w = 1 / r; o = np.argsort(r); print('6', r[o].round(4), w[o].round(3), w.sum() / 2, np.cumsum(w[o]).round(3)); s = np.linspace(.5, 1.5, 100001); print('  best', s[np.argmin([ar(k * B) for k in s])], ar(B))
