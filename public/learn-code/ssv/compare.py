"""Reads three properties from the saved features with three tests, always next to raw pixels.
python compare.py            scores everything in features/ and saves every single answer to answers.npz
python compare.py --saved    prints the same tables from answers.npz
Needs scikit-learn. Run agree.py first."""
import sys
import warnings
from pathlib import Path
import numpy as np
from sklearn.linear_model import LogisticRegression
from fruit import draw, PROPERTIES
from agree import LABELLED, TEST

warnings.filterwarnings("ignore")
RUNS = [("untrained", 7), ("plain", 4), ("mirror", 4), ("colour", 7)]
TESTS = ("nearest", "linear, 1,000 labels", "linear, 16 labels")


def fit(a, ya, b, C):
    """Every feature is shifted and scaled by the labelled rows it is fitted on."""
    m, s = a.mean(0), a.std(0) + 1e-6
    return LogisticRegression(C=C, max_iter=500).fit((a - m) / s, ya).predict((b - m) / s)


def nearest(a, ya, b):
    """Vote of the 10 most similar labelled pictures, features scaled to length 1. A 5-5 tie goes to the closest."""
    unit = lambda q: q / (np.linalg.norm(q, axis=1, keepdims=True) + 1e-8)
    i = np.argsort(-(unit(b) @ unit(a).T), 1, kind="stable")[:, :10]
    return [(ya[i].mean(1) + 1e-6 * (2 * ya[i[:, 0]] - 1) > .5).astype(int)]


def linear(a, ya, b):
    """The strength C is chosen on 300 of the labelled rows, then all 1,000 are used."""
    C = max((.01, .1, 1, 10), key=lambda c: (fit(a[:700], ya[:700], a[700:], c) == ya[700:]).mean())
    return [fit(a, ya, b, C)]


def few(a, ya, b):
    """8 pictures with the property and 8 without, drawn ten times. The same ten draws for every model."""
    out = []
    for d in range(10):
        r = np.random.default_rng(d)
        i = np.r_[r.choice(np.flatnonzero(ya == 0), 8, False), r.choice(np.flatnonzero(ya == 1), 8, False)]
        out.append(fit(a[i], ya[i], b, 1))
    return out


def score_all():
    (A, ya, _), (B, yb, _) = draw(*LABELLED), draw(*TEST)
    models = {"mean colour": (A.mean((2, 3)), B.mean((2, 3))), "raw pixels": (A.reshape(len(A), -1), B.reshape(len(B), -1))}
    for changes, seeds in RUNS:
        for s in range(seeds):
            z = np.load(f"features/{changes}-{s}.npz")
            models[f"{changes} {s}"] = z["labelled"], z["test"]
            if changes == "colour":
                models[f"colour {s}, head output"] = z["labelled_head"], z["test_head"]
    # right[test][model, property, draw, picture]
    right = [np.array([[[p == yb[:, t] for p in test(a, ya[:, t], b)] for t in range(3)] for a, b in models.values()])
             for test in (nearest, linear, few)]
    np.savez_compressed("answers.npz", models=list(models), pictures=len(B), **{f"t{k}": np.packbits(x, -1) for k, x in enumerate(right)})


def interval(change):
    """95% interval of a mean over test pictures, drawn again 4,000 times. The trained networks stay as they are."""
    r = np.random.default_rng(0)
    means = [change[r.integers(0, len(change), len(change))].mean() for _ in range(4000)]
    return np.quantile(means, (.025, .975))


if __name__ == "__main__":
    if "--saved" not in sys.argv:
        score_all()
    saved = np.load("answers.npz")
    names, n = list(saved["models"]), int(saved["pictures"])
    right = [np.unpackbits(saved[f"t{k}"], -1, count=n).mean(2) for k in range(3)]      # mean over label draws
    print(f"Share correct on {n:,} test pictures. Guessing gives 0.50.\n")
    print(f"{'':24}" + "".join(f"{t:^24}" for t in TESTS) + f"\n{'':24}" + "".join(f"{p:>7}" for p in PROPERTIES * 3).replace("  ripe", "   ripe"))
    for i, name in enumerate(names):
        print(f"{name:24}" + "   ".join(" ".join(f"{right[k][i, t].mean():6.3f}" for t in range(3)) for k in range(3)))

    print("\nDifference on the same pictures, mean over training seeds, with a 95% interval over test pictures")
    for one, other, seeds in (("plain", "raw pixels", 4), ("mirror", "raw pixels", 4), ("colour", "raw pixels", 7), ("colour", "plain", 4)):
        for k in range(3):
            for t in range(3):
                row = lambda m, s: right[k][names.index(m if m == "raw pixels" else f"{m} {s}"), t]
                each = np.array([row(one, s) - row(other, s) for s in range(seeds)])
                low, high = interval(each.mean(0))
                print(f"{one:6} minus {other:10}  {TESTS[k]:20}  {PROPERTIES[t]:4}  {each.mean():+.3f}  [{low:+.3f}, {high:+.3f}]"
                      f"   by seed: " + " ".join(f"{e:+.2f}" for e in each.mean(1)))
    order = np.argsort([right[0][names.index(f"colour {s}"), 0].mean() for s in range(7)], kind="stable")
    print("\nThe colour training in the middle of the seven on ripe, nearest: seed", order[3])
