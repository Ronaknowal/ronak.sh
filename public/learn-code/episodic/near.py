"""Which past signs are near each other? Measured by stroke directions, which involve no training. Needs only NumPy."""
import numpy as np

from rivals import stroke_features


def sign_means(world, signs=360, writers=20):
    """The mean stroke directions of each past sign, length 1."""
    table = stroke_features(world.images[:signs, :writers].reshape(-1, 400).astype(np.float32) / 255).astype(float)
    means = table.reshape(signs, writers, -1).mean(1)
    return means / np.linalg.norm(means, axis=1, keepdims=True)


def groups_of_four(world):
    """90 groups of four near signs. Take the closest free pair; add the free sign nearest to the group, twice; repeat."""
    means = sign_means(world)
    angle = np.arccos(np.clip(means @ means.T, -1, 1))
    np.fill_diagonal(angle, 9)
    free, groups = np.ones(len(means), bool), []
    while free.any():
        open_pairs = np.where(free[:, None] & free, angle, 9)
        group = list(np.unravel_index(open_pairs.argmin(), angle.shape))
        while len(group) < 4:
            gap = np.where(free, angle[group].mean(0), 9)
            gap[group] = 9
            group.append(gap.argmin())
        groups.append(group)
        free[group] = False
    return np.array(groups)
