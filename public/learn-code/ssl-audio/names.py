"""How much do names tell about the sounds? A table by hand, then 50 heaps of spectra from ten minutes of tape. NumPy only."""
import numpy as np, tapes
from prepare import best_shift, hand_rule, heaps, near, straighten, tell

small = np.array([[90, 10], [10, 90]])                           # rows: heaps, columns: sounds
name, sound = [np.repeat(q.ravel(), small.ravel()) for q in np.indices(small.shape)]
print(f'two heaps, 90 and 10 of 100: the names remove {tell(name, sound):.3f} of the uncertainty')
x, y, _, _ = tapes.tapes(11, tapes.language(np.random.default_rng(11)), 40, 250, 1); x = tapes.even_out(x)
rule = hand_rule(x[:25]); h = straighten(x, best_shift(x, rule))
for what, v in (('spectra', x), ('after the hand rule', h)):
    names = near(v.reshape(-1, 24), heaps(v.reshape(-1, 24), 50, 11))[0].reshape(y.shape)
    print(f'50 heaps of {what}: {tell(names, y):.3f}')
rng = np.random.default_rng(0)
print(f'50 names drawn at random, without looking at the sound: {tell(rng.integers(0, 50, y.shape), y):.3f}')
