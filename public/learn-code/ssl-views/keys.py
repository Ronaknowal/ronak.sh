"""A drawer of drawn keys for your own change list. NumPy only.    python keys.py   prints a few of them

Each key has a cut (five notches with depths 0, 1 or 2), a bow (round or square head) and a side the notches are on.
Turning a flat key over shows its mirror image. Notches on the other side are a different key.
"""
import numpy as np

H, W = 12, 28


def drawer(n, rng):
    """n different keys. Every row: five depths, bow, side."""
    all_keys = np.array(np.meshgrid(*[range(3)] * 5, range(2), range(2), indexing="ij")).reshape(7, -1).T
    return all_keys[rng.choice(len(all_keys), n, replace=False)]


def photographs(keys, per_key, rng):
    """Pictures (rows x 12 x 28) and the number of the key on each. Own place, light, rust and noise every time."""
    number = np.repeat(np.arange(len(keys)), per_key)
    out = np.empty((len(number), H, W), np.float32)
    for i, k in enumerate(number):
        *cut, bow, side = keys[k]
        body = np.zeros((10, 26))
        yy, xx = np.mgrid[:10, :8]
        body[:, :8] = 1 if bow else (yy - 4.5) ** 2 + (xx - 3.5) ** 2 < 20
        body[4:6, 2:4] = 0                                        # the hole for the ring
        body[2:8, 8:] = 1
        for j, depth in enumerate(cut):
            rows = slice(8 - depth, 8) if side else slice(2, 2 + depth)
            body[rows, 10 + 3 * j:12 + 3 * j] = 0
        dy, dx = rng.integers(0, 3, 2)
        picture = np.full((H, W), rng.uniform(.75, .9))
        metal = rng.uniform(.3, .55) * (1 - .25 * rng.random() * (rng.random((10, 26)) < .2))
        picture[dy:dy + 10, dx:dx + 26] = np.where(body > 0, metal, picture[dy:dy + 10, dx:dx + 26])
        out[i] = picture + rng.normal(0, .03, picture.shape)
    return out, number


if __name__ == "__main__":
    rng = np.random.default_rng(0)
    keys = drawer(3, rng)
    pictures, number = photographs(keys, 1, rng)
    for k, x in zip(keys, pictures):
        print("cut", "".join(map(str, k[:5])), " bow", "square" if k[5] else "round", " notches", "below" if k[6] else "above")
        print("\n".join("".join("#" if v < .65 else "." for v in row) for row in x))
