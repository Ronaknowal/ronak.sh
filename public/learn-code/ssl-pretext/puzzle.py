"""Solve 2 x 2 puzzles with a rule that knows nothing about things: put together what matches at the seams."""
import itertools

import numpy as np

import prints

ORDERS = list(itertools.permutations(range(4)))  # 24; order[place] = tile. The first one is the right one


def cut(x, gap):
    """Four tiles, left to right and top to bottom, with `gap` pixels thrown away between them."""
    side = (prints.SIZE - gap) // 2; far = prints.SIZE - side
    return np.stack([x[:, :, r:r + side, c:c + side] for r in (0, far) for c in (0, far)], 1)


def even_out(tiles):
    """Give every tile and colour mean 0 and spread 1."""
    return (tiles - tiles.mean((3, 4), keepdims=True)) / (tiles.std((3, 4), keepdims=True) + 1e-3)


def mismatch(tiles):
    """For each of the 24 orders: how much do the touching edges differ? Mean squared difference, four seams."""
    beside = ((tiles[:, :, None, :, :, -1] - tiles[:, None, :, :, :, 0]) ** 2).mean((3, 4))     # a left of b
    below = ((tiles[:, :, None, :, -1, :] - tiles[:, None, :, :, 0, :]) ** 2).mean((3, 4))      # a above b
    return np.stack([beside[:, p[0], p[1]] + beside[:, p[2], p[3]] + below[:, p[0], p[2]] + below[:, p[1], p[3]] for p in ORDERS], 1)


def solved(x, gap, even=False):
    tiles = cut(x, gap)
    return mismatch(even_out(tiles) if even else tiles).argmin(1) == 0


def table(n=4000, seed=30003):
    out = {}
    for light in (0, prints.LIGHT):
        x = prints.make(n, seed, light=light, date=False)[0]
        for even in (False, True):
            out[f"{light}|{int(even)}"] = [int(solved(x, gap, even).sum()) for gap in (0, 2, 4, 6)]
    return out


if __name__ == "__main__":
    n = 4000
    print(f"share of {n} puzzles solved by the seam rule; guessing solves 1 in 24 = {1 / 24:.3f}")
    print(f"{'gap in pixels':36}{0:>8}{2:>8}{4:>8}{6:>8}")
    for key, counts in table(n).items():
        light, even = key.split("|")
        name = ("light from above" if float(light) else "no light") + (", tiles evened out" if even == "1" else "")
        print(f"{name:36}" + "".join(f"{c / n:8.3f}" for c in counts))
