"""Solution of practice 7: a click tool without a network that refuses requests it cannot answer.
"Wanted" clicks add a grown region; "not this" clicks take one away. Tests at the end."""
from collections import deque
from numbers import Real

import numpy as np


def checked_clicks(clicks, width, height):
    """A list of (row, column, wanted). Clicks come as (x, y, wanted) in edge coordinates."""
    if not isinstance(clicks, (list, tuple)) or not clicks:
        raise ValueError("give at least one click as (x, y, wanted)")
    pixels = {}
    for click in clicks:
        if not isinstance(click, (list, tuple)) or len(click) != 3:
            raise ValueError(f"a click has three values, got {click!r}")
        x, y, wanted = click
        if any(isinstance(v, bool) or not isinstance(v, Real) for v in (x, y)):
            raise ValueError(f"x and y must be numbers, got {click!r}")
        if not isinstance(wanted, bool):
            raise ValueError(f"wanted must be True or False, got {wanted!r}")
        if not (0 <= x < width and 0 <= y < height):            # also refuses nan and infinity
            raise ValueError(f"({x}, {y}) is outside the picture of {width} x {height}")
        spot = int(y), int(x)
        if pixels.setdefault(spot, wanted) != wanted:
            raise ValueError(f"pixel {spot} is clicked as wanted and as not wanted")
    if not any(pixels.values()):
        raise ValueError("at least one click must be a wanted one")
    return [(row, column, wanted) for (row, column), wanted in pixels.items()]


def grow(picture, row, column, tolerance):
    """Visit neighbors, first come first served, as long as their color is close to the color at the click."""
    start, height, width = picture[row, column].astype(float), *picture.shape[:2]
    region = np.zeros((height, width), bool)
    region[row, column] = True
    waiting = deque([(row, column)])
    while waiting:
        r, c = waiting.popleft()
        for r2, c2 in ((r - 1, c), (r + 1, c), (r, c - 1), (r, c + 1)):
            if 0 <= r2 < height and 0 <= c2 < width and not region[r2, c2]:
                if np.linalg.norm(picture[r2, c2] - start) <= tolerance:
                    region[r2, c2] = True
                    waiting.append((r2, c2))
    return region


def outline(picture, clicks, tolerance=30):
    picture = np.asarray(picture)
    if picture.ndim != 3 or picture.shape[2] != 3 or 0 in picture.shape or picture.dtype != np.uint8:
        raise ValueError("the picture must be height x width x 3 with whole numbers from 0 to 255")
    if isinstance(tolerance, bool) or not isinstance(tolerance, Real) or not 0 <= tolerance < 450:
        raise ValueError("the tolerance must be a number from 0 to below 450")
    mask = np.zeros(picture.shape[:2], bool)
    ordered = sorted(checked_clicks(clicks, picture.shape[1], picture.shape[0]), key=lambda c: not c[2])
    for row, column, wanted in ordered:                          # first everything wanted, then what is not
        region = grow(picture, row, column, tolerance)
        mask = mask | region if wanted else mask & ~region
    if not mask.any():
        raise ValueError("the 'not this' clicks removed everything that was wanted")
    return mask


if __name__ == "__main__":
    picture = np.full((6, 8, 3), 40, np.uint8)
    picture[1:5, 1:4], picture[1:5, 5:7], picture[2:4, 2] = 200, 200, 120      # two blocks, a dot in the first
    print("one click:", outline(picture, [(1.5, 1.5, True)]).sum(), "pixels")
    print("wide tolerance:", outline(picture, [(1.5, 1.5, True)], 150).sum(), "pixels")
    print("and 'not this' on the dot:", outline(picture, [(1.5, 1.5, True), (2.5, 2.5, False)], 100).sum(), "pixels")
    print("two wanted clicks:", outline(picture, [(1.5, 1.5, True), (5.5, 2.5, True)]).sum(), "pixels")
    bad = [[], None, "click", [(1, 2)], [None], [("1", 2, True)], [(True, 2, True)], [(1, 2, "yes")], [(1, 2, None)], [(8, 0, True)],
           [(-.1, 0, True)], [(float("nan"), 1, True)], [(float("inf"), 1, True)], [(1, 1, False)], [(1.2, 1.2, True), (1.8, 1.8, False)],
           [(1.5, 1.5, True), (1.5, 2.5, False)]]
    refused = 0
    for clicks in bad:
        try:
            outline(picture, clicks)
        except ValueError:
            refused += 1
    for other in (dict(tolerance=-1), dict(tolerance="30"), dict(tolerance=float("nan")), dict(picture=picture[..., 0]), dict(picture=np.zeros((0, 5, 3), np.uint8)), dict(picture=None)):
        try:
            outline(**{"picture": picture, "clicks": [(1.5, 1.5, True)], **other})
        except ValueError:
            refused += 1
    print(f"{refused} of {len(bad) + 6} bad requests refused with a reason")
