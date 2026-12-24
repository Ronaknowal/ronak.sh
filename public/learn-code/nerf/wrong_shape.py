"""A bare drum that returns every training picture exactly, because its paint may depend on the direction.
Nothing is trained. The paint is a table: where a ray hits, from which direction, and what colour the picture had."""
import numpy as np
from scipy.spatial import cKDTree
from floor_plan import *

SCENE, DRUM, DIRECTION = 1, 1.28, 0.3       # radius of the drum; how much direction counts in the look-up


def drum(starts, directions):
    """Distance to a round drum about the middle."""
    along = (starts * directions).sum(1)
    inside = along ** 2 - (starts ** 2).sum(1) + DRUM ** 2
    return np.where(inside > 0, -along - np.sqrt(np.maximum(inside, 0)), np.inf)


def repaint(shape, training, wanted):
    """Colour the wanted rays from the closest entry of the table, on the given shape."""
    rows = {}
    for name, angles in (("training", training), ("wanted", wanted)):
        starts, directions = rays([camera(a) for a in angles])
        colour, true_distance = look(SCENE, starts, directions)
        r = drum(starts, directions) if shape == "drum" else true_distance
        hit = np.isfinite(r)
        entry = np.c_[starts[hit] + r[hit, None] * directions[hit], DIRECTION * directions[hit]]
        rows[name] = hit, entry, colour
    hit, entry, truth = rows["wanted"]
    table, paint = rows["training"][1], rows["training"][2][rows["training"][0]]
    made = np.tile(BACK, (len(truth), 1))
    made[hit] = paint[cKDTree(table).query(entry)[1]]
    return made, truth


if __name__ == "__main__":
    test = test_angles(SCENE)
    print("pictures   training, both    new views: true shapes   drum   nearest picture (dB)")
    for views in (4, 16, 48, 128, 512):
        training = training_angles(views)
        largest = max(np.abs(np.subtract(*repaint(s, training, training))).max() for s in ("true", "drum"))
        copied = take_pictures(SCENE, [camera(a) for a in training[gap(test, training)[1]]]).reshape(-1, 3)
        made = {s: repaint(s, training, test) for s in ("true", "drum")}
        print(f"{views:8d}   largest error {largest:.0f} {decibels(*made['true']):16.1f} {decibels(*made['drum']):14.1f} {decibels(copied, made['true'][1]):10.1f}")
