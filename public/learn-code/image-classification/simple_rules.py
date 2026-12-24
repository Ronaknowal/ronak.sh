"""How far do rules get that see almost nothing? Each has one setting, chosen on the validation pictures.

The first one knows only how high and how wide the outline is, in pixels. The drawing program can tell: every
picture is drawn again with a white and with a black glaze, and the pixels that differ belong to the object.
This check was made after the test set had been scored. No model on the page uses it."""
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.neighbors import KNeighborsClassifier
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

from shelf import KINDS, WORK, draw, load, new_object, new_session
from split import histogram, small_pixels

SOURCES = {"train-A": ("train", 101), "train-B": ("train", 102), "validation": ("validation", 201), "test": ("test", 301)}


def outline_size(name, d):
    """Height and width of the object with its handle, in pixels, for every picture of a set. Kept in work/."""
    file = WORK / f"outline-{name}.npy"
    if file.exists():
        return np.load(file)
    region, seed = SOURCES[name]
    rows = np.zeros((len(d["y"]), 2))
    for code in np.unique(d["object"]):
        g = np.random.default_rng([seed, code // 1000, code % 1000])
        thing, session = new_object(KINDS[code // 1000], g), new_session(g, region)
        for photo, row in enumerate(np.flatnonzero(d["object"] == code)):
            before, looks = g.bit_generator.state, []
            if photo == 0:                                      # the same picture as in the set, so the same outline
                assert (draw(thing, session, g)[0] == d["x"][row]).all()
            for shade in (1.0, 0.0):
                g.bit_generator.state = before
                looks.append(draw(dict(thing, glaze=np.full(3, shade), band=None), session, g)[0].astype(int))
            mask = np.abs(looks[0] - looks[1]).max(2) > 12
            rows[row] = [np.ptp(np.flatnonzero(mask.any(axis))) + 1 for axis in (1, 0)]
    np.save(file, rows)
    return rows


forest = lambda leaf: RandomForestClassifier(300, min_samples_leaf=leaf, random_state=0, n_jobs=2)
linear = lambda c: make_pipeline(StandardScaler(), LogisticRegression(C=c, max_iter=3000))
nearest = lambda k: KNeighborsClassifier(k)
RULES = [("outline height and width, random forest", "size", forest, (1, 3, 10, 30)),
         ("colour histogram, logistic regression", "colour", linear, (1e-4, 1e-3, 1e-2, 1e-1)),
         ("colour histogram, nearest neighbours", "colour", nearest, (1, 3, 10, 30)),
         ("16 x 16 pixels, logistic regression", "pixels", linear, (1e-4, 1e-3, 1e-2, 1e-1)),
         ("16 x 16 pixels, nearest neighbours", "pixels", nearest, (1, 3, 10, 30))]

if __name__ == "__main__":
    sets = {name: dict(np.load(WORK / "test.npz")) if name == "test" else load(name) for name in SOURCES}
    see = {name: dict(size=outline_size(name, d), colour=histogram(d["x"]), pixels=small_pixels(d["x"])) for name, d in sets.items()}
    v, t = sets["validation"]["y"], sets["test"]["y"]
    print("share named correctly; the setting is the best of four on validation\n")
    print(f"{'':42} training set A              training set B")
    print(f"{'':42} setting  validation  test  setting  validation  test")
    for name, what, make, settings in RULES:
        line = f"{name:42}"
        for data in "AB":
            fitted = [make(s).fit(see[f"train-{data}"][what], sets[f"train-{data}"]["y"]) for s in settings]
            held = [m.score(see["validation"][what], v) for m in fitted]
            i = int(np.argmax(held))
            answers = fitted[i].predict(see["test"][what])
            line += f" {settings[i]:<8g} {held[i]:.2f}        {(answers == t).mean():.2f} "
            if what == "size" and data == "A":
                recall = "  ".join(f"{kind} {(answers[t == k] == k).mean():.2f}" for k, kind in enumerate(KINDS))
        print(line.rstrip(), flush=True)
    print(f"\noutline size, training set A, recall on the test pictures\n  {recall}")
