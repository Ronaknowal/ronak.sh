"""From a joint to a map, and from a map back to a joint, with small numbers."""
import numpy as np

CELL = 4  # one cell of the map covers 4 x 4 pixels; the centre of cell c lies at (c + .5) * 4


def bump(centre, cells, width):
    x = (np.arange(cells) + .5) * CELL
    return np.exp(-(x - centre) ** 2 / (2 * width ** 2))


def readings(h):
    """four ways to read a one-row map, in pixels"""
    c = int(np.argmax(h))
    left, right = h[c - 1], h[c + 1]
    a, b, d = np.log([left, h[c], right])
    x = (np.arange(len(h)) + .5) * CELL
    return {"highest cell": (c + .5) * CELL,
            "quarter step": (c + .5 + .25 * np.sign(right - left)) * CELL,
            "fitted peak": (c + .5 + .5 * (d - a) / (2 * b - a - d)) * CELL,
            "weighted average": float((h * x).sum() / h.sum())}


if __name__ == "__main__":
    a, b = np.array([20., 60.]), np.array([70., 30.])
    print("left wrist equally likely at (20, 60) and (70, 30); average cost of one answer:")
    print(f"{'answer':>12s}{'squared':>10s}{'absolute x + y':>16s}{'distance':>10s}")
    for p in ([20, 60], [45, 45], [70, 60], [80, 60]):
        d = np.array([p - a, p - b])
        print(f"{str(tuple(p)):>12s}{(d ** 2).sum(1).mean():10.0f}{np.abs(d).sum(1).mean():16.0f}{np.linalg.norm(d, axis=1).mean():10.1f}")

    np.set_printoptions(precision=2, suppress=True)
    for name, h in (("one bump at 21.4", bump(21.4, 12, 6)),
                    ("two bumps, 9.2 and 37.2, the first a little higher", .52 * bump(9.2, 12, 4) + .48 * bump(37.2, 12, 4))):
        print(f"\n{name}\n ", h)
        print("  " + ", ".join(f"{k} {v:.1f}" for k, v in readings(h).items()))

    rng = np.random.default_rng(0)
    miss = np.linalg.norm(rng.uniform(-2, 2, (1000000, 2)), axis=1)
    print("\nreturning the centre of the right 4 x 4 cell: mean error %.2f, at most %.2f pixels" % (miss.mean(), 2 * 2 ** .5))
