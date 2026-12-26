"""Look for overlaps between two sets of drawings. It can find one; it cannot prove that there is none.

    python audit.py             a clean split, one with shared writers, and one with a re-saved copy
"""
import numpy as np


def audit(past, exam, near=0.005):
    """past, exam: {"picture": [B, pixels] in 0..1, "sign": [B], "script": [B], "writer": [B]}.

    -> list of findings. `near` is the largest squared distance per pixel at which two pictures
    count as copies of each other. Units named differently in the two sets are not recognised.
    """
    found = []
    for unit in ("sign", "script", "writer"):
        both = np.intersect1d(past[unit], exam[unit])
        if len(both):
            found.append(f"{len(both)} of {len(np.unique(exam[unit]))} exam {unit}s are also in the past")
    a, b = np.asarray(past["picture"], np.float64), np.asarray(exam["picture"], np.float64)
    length, copies, nearest = (a ** 2).sum(1), 0, np.inf
    for start in range(0, len(b), 500):
        block = b[start:start + 500]
        distance = ((block ** 2).sum(1)[:, None] + length[None] - 2 * block @ a.T) / a.shape[1]
        copies += int((distance.min(1) <= near).sum())
        nearest = min(nearest, float(distance.min()))
    if copies:
        found.append(f"{copies} exam pictures have a near copy in the past")
    return found, max(nearest, 0.0)


def take(world, signs, writers):
    from glyphs import rows_of
    rows, _ = rows_of(world, signs, writers)
    return {"picture": world.flat()[rows], "sign": rows // world.images.shape[1],
            "script": world.script[rows // world.images.shape[1]], "writer": rows % world.images.shape[1]}


if __name__ == "__main__":
    from glyphs import make_glyphs
    world = make_glyphs(0, scripts=8)                           # 160 signs, 20 writers
    past, exam = np.arange(100), np.arange(100, 160)
    clean = take(world, past, range(12)), take(world, exam, range(12, 20))
    same_hands = take(world, past, range(12)), take(world, exam, range(8, 16))
    resaved = {k: v.copy() for k, v in clean[1].items()}
    resaved["picture"][0] = np.clip(clean[0]["picture"][5] + np.random.default_rng(0).normal(0, 0.02, 400), 0, 1)
    for name, pair in (("clean", clean), ("shared writers", same_hands), ("one drawing saved again under a new name", (clean[0], resaved))):
        found, nearest = audit(*pair)
        print(f"{name}: {'; '.join(found) or 'nothing found'} (nearest pair {nearest:.4f})")
