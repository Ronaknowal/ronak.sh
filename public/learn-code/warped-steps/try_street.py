"""One street, start to finish: measure or learn the matrix on past houses, use it in new ones."""
import numpy as np
from radiators import EVENINGS, NOISE, ROOMS, curvature_from_nudges, discomfort, learn_box, street, walk

rng = np.random.default_rng(7)
plans, wishes = street(rng, 200, vary=.2)               # past houses
new_plans, new_wishes = street(rng, 400, vary=.2)       # new houses, never used for learning
noise = NOISE * rng.normal(size=(EVENINGS, 400, ROOMS))

H = curvature_from_nudges(plans, wishes, rng)
top = np.linalg.eigvalsh(H)[-1]
box = learn_box(plans, wishes, rng, np.eye(ROOMS) / np.sqrt(top))
shrink = 1 / (1 + np.arange(EVENINGS))

for name, P in [('nothing', 0 * H), ('plain', np.eye(ROOMS) * 1.8 / top), ('measured, inverted', np.linalg.inv(H)), ('learned box', box)]:
    left = discomfort(new_plans, new_wishes, walk(new_plans, new_wishes, noise, P, shrink))
    print(f'{name:20s} mean discomfort {left.mean():.3f}')
