"""Draws small pictures of fruit with three independent yes-or-no properties.
ripe: red (1) or green (0).  kind: long (1) or round (0).  side: the leaf points right (1) or left (0)."""
import colorsys
import numpy as np

SIZE, FINE = 20, 3          # 20 x 20 pixels, each the average of 3 x 3 finer ones
PROPERTIES = ("ripe", "kind", "side")


def draw(n, seed):
    """n pictures (n, 3, 20, 20) with values from 0 to 1, their properties (n, 3), and the colour of each body."""
    r = np.random.default_rng(seed)
    grid = (np.arange(SIZE * FINE) + .5) / FINE - SIZE / 2
    X, Y = np.meshgrid(grid, grid)
    y = r.integers(0, 2, (n, 3))
    pictures, colours = np.empty((n, 3, SIZE, SIZE), np.float32), np.empty((n, 3))
    for i, (ripe, long_, right) in enumerate(y):
        # Green is exactly a third of the colour circle away from red, with the same spread.
        hue = r.uniform(-.03, .06) + (0 if ripe else 1 / 3)
        colour = np.array(colorsys.hsv_to_rgb(hue % 1, r.uniform(.6, .95), r.uniform(.55, .95)))
        stretch = r.uniform(1.28, 1.5) if long_ else r.uniform(.95, 1.08)     # height over width
        radius = r.uniform(4.3, 5.6)                                         # the area does not depend on kind
        cx, cy = r.uniform(-1.5, 1.5, 2)
        cy += 1
        body = ((X - cx) / (radius / stretch**.5))**2 + ((Y - cy) / (radius * stretch**.5))**2 < 1
        top, s, t = cy - radius * stretch**.5, 1 if right else -1, np.deg2rad(r.uniform(25, 50))
        u = (X - cx) * s * np.cos(t) - (Y - top) * np.sin(t)
        v = (X - cx) * s * np.sin(t) + (Y - top) * np.cos(t)
        leaf = ((u - 2.6) / 2.8)**2 + (v / 1.2)**2 < 1
        picture = np.full(X.shape + (3,), r.uniform(.75, .95))
        picture[body] = colour
        picture[leaf] = r.uniform(.15, .35)                                  # a grey leaf: its colour says nothing
        pictures[i] = picture.reshape(SIZE, FINE, SIZE, FINE, 3).mean((1, 3)).transpose(2, 0, 1)
        colours[i] = colour
    return pictures, y, colours


if __name__ == "__main__":
    from sklearn.linear_model import LogisticRegression

    def score(a, ya, b, yb):
        m, s = a.mean(0), a.std(0) + 1e-6
        return LogisticRegression(max_iter=500).fit((a - m) / s, ya).score((b - m) / s, yb)

    (A, ya, ca), (B, yb, cb) = draw(2000, 1), draw(2000, 2)
    print("share of pictures with each property:", dict(zip(PROPERTIES, (float(v) for v in ya.mean(0).round(2)))))
    red = np.array([.9, .2, .1])
    print("a red body, turned by a third of the colour circle:", red[[2, 0, 1]], "(the three channels change places)")
    # A turn of the colours keeps two numbers: the grey level, and the distance from grey.
    kept = lambda c: np.c_[c.mean(1), np.linalg.norm(c - c.mean(1, keepdims=True), axis=1)]
    height = lambda p: ((p.min(1) < p.max((1, 2, 3))[:, None, None] - .1).any(2)).sum(1)[:, None]
    print("\nCan a simple number give a property away? Share correct on 2,000 other pictures, guessing gives 0.50")
    print(f"{'':44}" + "".join(f"{p:>7}" for p in PROPERTIES))
    for name, a, b in (("mean colour of the picture", A.mean((2, 3)), B.mean((2, 3))),
                       ("grey level and distance from grey of the body", kept(ca), kept(cb)),
                       ("height of everything that is drawn", height(A), height(B))):
        print(f"{name:45}" + "".join(f"{score(a, ya[:, t], b, yb[:, t]):6.2f} " for t in range(3)))
