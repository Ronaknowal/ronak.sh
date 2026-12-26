"""The sums of the first sections: a ring read by hand, buttons that merge, a colour that turns."""
from itertools import combinations

import numpy as np

TIN = {("amber", "two", "small"): 18, ("amber", "two", "large"): 4, ("amber", "four", "small"): 14, ("amber", "four", "large"): 4,
       ("blue", "two", "small"): 6, ("blue", "two", "large"): 20, ("blue", "four", "small"): 6, ("blue", "four", "large"): 28}
PROPERTIES = ["colour", "holes", "size"]


def ceiling(tin, task, merged):
    """Buttons that differ only in merged properties look the same; the best answer for a pile is its commonest one."""
    piles = {}
    for button, count in tin.items():
        pile = piles.setdefault(tuple(v for i, v in enumerate(button) if i not in merged), {})
        pile[button[task]] = pile.get(button[task], 0) + count
    return sum(max(p.values()) for p in piles.values()), len(piles)


if __name__ == "__main__":
    print("A ring of eight places")
    two, four = np.array([1, 0, 0, 0, 1, 0, 0, 0.]), np.array([.5, 0, .5, 0, .5, 0, .5, 0])
    quarter = np.roll(two, 2)
    print("two holes, against its own quarter turn:", np.linalg.norm(two - quarter), " against four holes:", np.linalg.norm(two - four))
    apart = lambda ring, d: float(ring @ np.roll(ring, d))
    for name, ring in (("two holes ", two), ("four holes", four)):
        turned = [np.roll(ring, k) for k in range(8)]
        print(name, "mean", {float(r.mean()) for r in turned}, " products two apart", {apart(r, 2) for r in turned},
              " squares", {apart(r, 0) for r in turned})

    print("\nA tin of 100 buttons: the best score that is still possible")
    for size in range(4):
        for merged in combinations(range(3), size):
            best = [ceiling(TIN, task, merged) for task in range(3)]
            name = ", ".join(PROPERTIES[i] for i in merged) or "nothing"
            print(f"does not matter: {name:20s} piles {best[0][1]}   " + "   ".join(f"{p} {b[0]}" for p, b in zip(PROPERTIES, best)))

    print("\nColour turned by up to s degrees either way, families half a circle apart")
    rng = np.random.default_rng(0)
    for s in (0, 30, 60, 90, 120, 150, 180):
        r = np.deg2rad(s)
        shared = 1. if s == 0 else (np.sin(r) / r) ** 2
        a, b = rng.uniform(-r, r, (2, 1_000_000))
        best = 1. if s <= 90 else 90 / s
        print(f"s = {s:3d}   arrows of two views agree by {shared:.3f} (drawn: {np.cos(a - b).mean():.3f})   "
              f"family from one view, best rule: {best:.3f}")
