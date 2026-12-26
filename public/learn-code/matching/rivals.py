"""Two descriptions of a picture that need no training, and the rule that scores them.

Print both beside every trained method, with guessing, raw pixels and the untrained encoder:
a learned description is worth its training only if it beats a simple one. Needs only NumPy.

    raw     = world.flat()
    centred = centre(raw)
    strokes = stroke_features(raw)
    nearest_mean_accuracy(strokes, episodes).mean()

The settings (8 directions, 5 x 5 cells) were chosen on validation signs of world 0.
"""
import numpy as np

SIDE = 20
DIRECTIONS = 8
CELLS = 5


def centre(pictures):
    """Move each picture so that the balance point of its ink lies in the middle.

    pictures [B, 20, 20] or [B, 400] -> float32 [B, 400]. The move may be a fraction of a pixel;
    a new pixel is then a weighted mean of four old ones. Ink pushed over the border is lost.
    An empty picture stays empty.
    """
    ink = np.asarray(pictures, np.float32).reshape(-1, SIDE, SIDE)
    place = np.arange(SIDE, dtype=np.float32)
    total = np.maximum(ink.sum((1, 2)), 1e-12)
    middle = (SIDE - 1) / 2
    down = (ink.sum(2) * place).sum(1) / total - middle          # how far the ink sits too low
    right = (ink.sum(1) * place).sum(1) / total - middle         # and too far to the right
    empty = ink.sum((1, 2)) == 0
    down[empty] = right[empty] = 0

    padded = np.pad(ink, ((0, 0), (SIDE, SIDE), (SIDE, SIDE)))    # so that no index falls outside
    whole_down, whole_right = np.floor(down).astype(int), np.floor(right).astype(int)
    part_down, part_right = (down - whole_down)[:, None, None], (right - whole_right)[:, None, None]
    which = np.arange(len(ink))[:, None, None]
    row = np.arange(SIDE)[None, :, None] + SIDE + whole_down[:, None, None]
    col = np.arange(SIDE)[None, None, :] + SIDE + whole_right[:, None, None]
    moved = ((1 - part_down) * (1 - part_right) * padded[which, row, col]
             + (1 - part_down) * part_right * padded[which, row, col + 1]
             + part_down * (1 - part_right) * padded[which, row + 1, col]
             + part_down * part_right * padded[which, row + 1, col + 1])
    return moved.reshape(len(ink), -1).astype(np.float32)


def _directions(ink):
    padded = np.pad(ink, ((0, 0), (4, 4), (4, 4)))                # room for the slope and the blur
    slope_down = np.roll(padded, -1, 1) - np.roll(padded, 1, 1)
    slope_right = np.roll(padded, -1, 2) - np.roll(padded, 1, 2)
    strength = np.hypot(slope_down, slope_right)
    angle = np.arctan2(slope_down, slope_right) / (2 * np.pi) * DIRECTIONS
    # An edge between two of the 8 directions is shared between them.
    maps = []
    for direction in range(DIRECTIONS):
        away = np.abs((angle - direction + DIRECTIONS / 2) % DIRECTIONS - DIRECTIONS / 2)
        maps.append(strength * np.maximum(1 - away, 0))
    maps = np.stack(maps, 1)
    for axis in (2, 3):
        for _ in range(3):
            maps = (np.roll(maps, 1, axis) + 2 * maps + np.roll(maps, -1, axis)) / 4
    maps = maps[:, :, 4:-4, 4:-4]
    cell = SIDE // CELLS
    means = maps.reshape(len(ink), DIRECTIONS, CELLS, cell, CELLS, cell).mean((3, 5))
    feature = np.sqrt(means).reshape(len(ink), -1)                # strong edges count less
    return feature / np.maximum(np.linalg.norm(feature, axis=1, keepdims=True), 1e-12)


def stroke_features(pictures):
    """How much ink edge runs in each of 8 directions, in each of 5 x 5 cells of the centred picture.

    pictures [B, 20, 20] or [B, 400] -> float32 [B, 200], each row of length 1.
    """
    ink = centre(pictures).reshape(-1, SIDE, SIDE)
    blocks = [_directions(ink[i:i + 1000]) for i in range(0, len(ink), 1000)]
    return np.concatenate(blocks).astype(np.float32)


def nearest_mean_accuracy(features, episodes):
    """Share of right answers in each episode; the answer is the class with the nearest mean.

    features holds one row per row of world.flat(). A tie counts as wrong, as in exact.py.
    """
    features = np.asarray(features)
    scores = np.empty(len(episodes.support))
    for t, (support, query) in enumerate(zip(episodes.support, episodes.query)):
        means = features[support].mean(1)                                      # [N, numbers]
        asked = features[query]                                                # [N, Q, numbers]
        distance = ((asked[:, :, None] - means[None, None]) ** 2).sum(-1)      # [N, Q, N]
        way = len(means)
        own = distance[np.arange(way), :, np.arange(way)]                      # [N, Q]
        distance[np.arange(way), :, np.arange(way)] = np.inf
        scores[t] = (own < distance.min(2)).mean()
    return scores
