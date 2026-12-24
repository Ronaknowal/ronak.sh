"""The same pictures and the same models, held out in two ways."""
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.neighbors import NearestNeighbors
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

from shelf import load


def small_pixels(x):
    """Averages over blocks of 4 x 4 pixels: 16 x 16 x 3 numbers."""
    return x.reshape(-1, 16, 4, 16, 4, 3).mean((2, 4)).reshape(len(x), -1) / 255


def histogram(x, steps=6):
    """Share of the pixels in each of 6 x 6 x 6 colour boxes. Where they are is thrown away."""
    r, g, b = np.moveaxis(x.astype(int) * steps // 256, -1, 0)
    boxes = (r * steps + g) * steps + b
    return np.sqrt(np.array([np.bincount(p.ravel(), minlength=steps ** 3) for p in boxes]) / boxes[0].size)


def held_out(objects, by, g):
    """True for a quarter of the pictures: any quarter, or all pictures of ten objects of each kind."""
    if by == "picture":
        return g.permutation(len(objects)) < len(objects) // 4
    kinds = np.unique(objects // 1000)
    return np.isin(objects, np.concatenate([1000 * k + g.permutation(40)[:10] for k in kinds]))


if __name__ == "__main__":
    d = load("train-A")
    y, objects = d["y"], d["object"]
    print("share of held-out pictures named correctly, three random splits; five kinds, so guessing gives 0.20")
    print(f"{'model':42} split by picture     split by object")
    notes = []
    for name, f in [("colour histogram", histogram(d["x"])), ("16 x 16 pixels", small_pixels(d["x"]))]:
        for model in ("nearest neighbour", "logistic regression"):
            line = []
            for by in ("picture", "object"):
                s = []
                for seed in range(3):
                    out = held_out(objects, by, np.random.default_rng(seed))
                    if model == "nearest neighbour":
                        near = NearestNeighbors(n_neighbors=1).fit(f[~out]).kneighbors(f[out])[1][:, 0]
                        s.append((y[~out][near] == y[out]).mean())
                        if name == "colour histogram" and seed == 0:
                            notes.append(f"  split by {by:8} {(objects[~out][near] == objects[out]).mean():.2f}")
                    else:
                        m = make_pipeline(StandardScaler(), LogisticRegression(C=.01, max_iter=3000)).fit(f[~out], y[~out])
                        s.append(m.score(f[out], y[out]))
                line.append(" ".join(f"{v:.2f}" for v in s))
            print(f"{name + ', ' + model:42} {line[0]:20} {line[1]}")
    print("\nhow often the nearest training picture in colour shows the very same object (first split)")
    print(*notes, sep="\n")
