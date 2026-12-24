"""How far do simple cues go? Tree classifiers that see one pixel's position, colour or small patch."""
import numpy as np
from sklearn.ensemble import ExtraTreesClassifier

from label_pixels import scenes
from scenes import CLASSES, IGNORE, THINGS
from scores import confusion, overlap


def cues(X, i, r, c):
    """What each classifier may see of pixel (r, c) of picture i."""
    X = X.astype(np.float32)
    colour, place = X[i, r, c], np.c_[r, c]
    middle = np.median(X[:, 48:80, 48:80].reshape(len(X), -1, 3), 1)
    rim = np.concatenate([X[:, :3].reshape(len(X), -1, 3), X[:, -3:].reshape(len(X), -1, 3),
                          X[:, :, :3].reshape(len(X), -1, 3), X[:, :, -3:].reshape(len(X), -1, 3)], 1)
    border = np.median(rim, 1)
    padded = np.pad(X, ((0, 0), (3, 3), (3, 3), (0, 0)), mode="reflect")
    span = np.arange(7)
    patch = padded[i[:, None, None], r[:, None, None] + span[:, None], c[:, None, None] + span]
    texture = (patch - colour[:, None, None]).reshape(len(i), -1)
    against = np.c_[abs(colour - middle[i]).sum(1), abs(colour - border[i]).sum(1)]
    return {"position": place, "colour + position": np.c_[colour, place], "7 x 7 patch": np.c_[colour, texture],
            "colour against middle and border + position": np.c_[colour - middle[i], colour - border[i], against, place]}


def draw(X, Y, n, seed):
    rng = np.random.default_rng(seed)
    i, r, c = rng.integers(len(X), size=n), rng.integers(128, size=n), rng.integers(128, size=n)
    keep = Y[i, r, c] != IGNORE
    i, r, c = i[keep], r[keep], c[keep]
    return cues(X, i, r, c), Y[i, r, c]


if __name__ == "__main__":
    X, Y, _ = scenes(1000, 3, "scene-cache")
    Xt, Yt, _ = scenes(500, 7, "scene-cache")
    fit, y = draw(X[:400], Y[:400], 30_000, 0)
    test, yt = draw(Xt, Yt, 60_000, 1)
    print(f"{'what it sees':44s}accuracy  mean IoU  cup    plate  spoon")
    rows = [("nothing: always table", np.zeros_like(yt))]
    for name in fit:
        model = ExtraTreesClassifier(100, min_samples_leaf=10, max_features=None if fit[name].shape[1] < 20 else "sqrt", n_jobs=4, random_state=0)
        rows.append((name, model.fit(fit[name], y).predict(test[name])))
    for name, p in rows:
        m = confusion(yt, p, len(CLASSES))
        iou = overlap(m)[0]
        print(f"{name:44s}{np.trace(m) / m.sum():.3f}     {iou.mean():.3f}     " + "  ".join(f"{iou[c]:.3f}" for c in THINGS))
