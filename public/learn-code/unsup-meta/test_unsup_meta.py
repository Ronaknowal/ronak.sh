"""Tests of the programs. Run: python test_unsup_meta.py   (a few seconds, one thread)"""
import json, os, sys
import numpy as np
from crockery import *
from formula import *
from cards import *
from hand import all_different, spread_inside, pieces, pots, two_means
sys.stdout.reconfigure(encoding="utf-8")
here = os.path.dirname(os.path.abspath(__file__))
r = np.random.default_rng(0)

# 1. the gradient of one step of practice, against finite differences
A = r.normal(size=(2, 20, 10)) * .3; s = r.normal(size=(2, 3, 5, 20)); q = r.normal(size=(2, 3, 5, 20)); E = r.normal(size=A.shape); h = 1e-5
_, g = loss_and_gradient(A, s, q)
numeric = (loss_and_gradient(A + h * E, s, q)[0] - loss_and_gradient(A - h * E, s, q)[0]) / (2 * h)
assert np.allclose(numeric, (g * E).sum((1, 2)), rtol=1e-6), "gradient"

# 2. a garden is the same garden every time, and the control world differs only in the part
a, b, c = Garden(7), Garden(7), Garden(7, part=0.)
assert np.array_equal(a.x, b.x) and np.array_equal(a.pot, c.pot) and np.array_equal(a.patch, c.patch) and not np.allclose(a.x, c.x)
assert a.x.shape == (2400, 20) and len(np.unique(a.pot)) == 300 and len(np.unique(a.patch)) == 6 and len(np.unique(a.patchb)) == 12

# 3. dealing: by groups, example and question share the group and are different pieces; by copies, the question is a copy of its example
y = kmeans(np.random.default_rng(1), a.x0, 6)
tag = np.concatenate([a.x0, y[:, None], np.arange(2400)[:, None]], 1)
ex, qu = deal_by_groups(np.random.default_rng(2), tag, y)()
assert np.array_equal(ex[..., -2], qu[..., -2]) and not np.any(ex[..., -1] == qu[..., -1])
assert all(len(set(row)) == 5 for row in ex[..., -2])                       # five different groups on a card
ex, qu = deal_by_copies(np.random.default_rng(3), a.x0, lambda rr, v: v)()
assert np.array_equal(ex, qu)

# 4. the formula: with dial 0 and all directions kept, the unwanted spread is 1 in every direction
start = whiten(a.x0); W = within(a.x0, a.pot); m = scale_down(start, W, 0, 10)
assert np.allclose(m.T @ W @ m, np.eye(10), atol=1e-8)
assert np.allclose(np.cov((a.x0 @ start).T), np.eye(10), atol=1e-8)          # whitening makes the pile's spread equal
assert scale_down(start, W, .1, 5).shape == (20, 5)

# 5. the hand case and the counts printed on the page
g, _ = two_means(pieces, 0, 3)
assert list(g) == [0, 0, 0, 1, 1, 1] and np.allclose(spread_inside(pieces, g), [1 / 3, 6.5]) and np.allclose(spread_inside(pieces, pots), [27, 1 / 3])
assert abs(all_different(3, 2, 3) - .4) < 1e-12 and abs(all_different(1200, 20, 5) - .9921) < 5e-5 and abs(all_different(64, 600, 5) - .8523) < 5e-5
assert abs(all_different(40, 10, 4) - .870) < 5e-4

# 6. the saved final runs are complete and their settings are those of settings.json
st = json.load(open(os.path.join(here, "settings.json")))
for n in range(101, 113):
    run = json.load(open(os.path.join(here, "runs", f"final-{n}.json")))
    assert len(run["copies (stain), cards"]["one"]) == 3 and len(run["5 named pots, formula"]["draws"]) == 8
assert st["300 named pots, formula"]["setting"] == [0, 5] and st["copies (stain), formula"]["setting"] == [3, 7]
print("all tests passed")
