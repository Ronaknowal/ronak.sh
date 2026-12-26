"""A sign told in words, and two ways to turn the words into a stand-in.

For each stroke the words give its place (one of 3 x 3), its direction (flat, falling, upright,
rising) and whether it is bent. We read them off the pen strokes from which the sign is made, so
the describer never errs. What the words leave out: length, exact place, and how deep the bend is.
"""
import numpy as np

from glyphs import PEN, SIZE, _script, render

PLACES = ["top left", "top", "top right", "left", "middle", "right", "bottom left", "bottom", "bottom right"]
DIRECTIONS = ["flat", "falling", "upright", "rising"]


def pen_strokes(seed, scripts=30, signs=20):
    """The strokes behind make_glyphs(seed): points [signs, 4, 3, 2], used [signs, 4]."""
    points, used, drawn = [], [], np.empty((0, SIZE * SIZE), np.float32)
    for s in range(scripts):
        p, u, drawn = _script(np.random.default_rng([seed, 1, s]), signs, 6, 2.0, drawn)
        points.append(p); used.append(u)
    return np.concatenate(points), np.concatenate(used)


def words(points):
    """place 0 to 8, direction 0 to 3, bent 0 or 1, for every stroke."""
    start, bend, end = points[:, :, 0], points[:, :, 1], points[:, :, 2]
    middle = (start + end) / 2
    cell = np.clip(((middle - 0.2) / 0.2).astype(int), 0, 2)
    line = end - start
    direction = np.round(np.arctan2(line[..., 1], line[..., 0]) % np.pi / (np.pi / 4)).astype(int) % 4
    bent = np.linalg.norm(bend - middle, axis=-1) > 0.25 * np.maximum(np.linalg.norm(line, axis=-1), 1e-9)
    return cell[..., 1] * 3 + cell[..., 0], direction, bent.astype(int)


def say(points, used, sign):
    place, direction, bent = (w[sign] for w in words(points[sign:sign + 1].repeat(sign + 1, 0)))
    return "; ".join(f"{DIRECTIONS[direction[s]]}{' and bent' if bent[s] else ''}, {PLACES[place[s]]}" for s in range(4) if used[sign, s])


def word_table(points, used):
    """Counts of each place-and-direction, the same for bent strokes, and the number of strokes: [signs, 73]."""
    place, direction, bent = words(points)
    table = np.zeros((len(points), 73))
    for i, s in zip(*np.nonzero(used)):
        kind = place[i, s] * 4 + direction[i, s]
        table[i, kind] += 1
        table[i, 36 + kind] += bent[i, s]
    table[:, 72] = used.sum(1)
    return table


def drawn_from_words(points, used):
    """Draw a straight stroke of middling length for every stroke in the words. Learns nothing. [signs, 400]"""
    place, direction, _ = words(points)
    grid = np.array([0.3, 0.5, 0.7])
    middle = np.stack([grid[place % 3], grid[place // 3]], -1)
    half = 0.2 * np.stack([np.cos(direction * np.pi / 4), np.sin(direction * np.pi / 4)], -1)
    return render(np.stack([middle - half, middle, middle + half], 2), used, np.full(len(points), PEN)).reshape(-1, 400).astype(np.float32) / 255


def fit_map(told, centres, penalty):
    """Ridge regression from words to the centres of past signs."""
    middle, goal = told.mean(0), centres.mean(0)
    a = (told - middle).T @ (told - middle)
    b = np.linalg.solve(a + penalty * np.trace(a) / len(a) * np.eye(len(a)), (told - middle).T @ (centres - goal))
    return lambda rows: (rows - middle) @ b + goal
