"""Two drawn shapes side by side: does the score notice which one is where?"""
import warnings
from itertools import combinations

import numpy as np
from PIL import Image, ImageDraw
from sklearn.svm import SVC

from clip_core import DEVICE, encode_captions, encode_pictures

warnings.filterwarnings("ignore")
COLOURS, SHAPES = ["red", "blue", "green", "yellow"], ["circle", "square", "triangle"]
PAIRS = ["+".join(sorted(p)) for p in combinations(COLOURS, 2)]


def draw(shapes):
    """Draw (shape, colour, x, y, radius) on white, four times too large, then average down."""
    page = Image.new("RGB", (896, 896), "white")
    pen = ImageDraw.Draw(page)
    for shape, colour, x, y, r in shapes:
        x, y, r = 4 * x, 4 * y, 4 * r
        if shape == "circle":
            pen.ellipse([x - r, y - r, x + r, y + r], fill=colour)
        elif shape == "square":
            pen.rectangle([x - 0.88 * r, y - 0.88 * r, x + 0.88 * r, y + 0.88 * r], fill=colour)
        else:
            pen.polygon([(x, y - r), (x + r, y + 0.8 * r), (x - r, y + 0.8 * r)], fill=colour)
    return page.resize((224, 224), Image.BOX)


def pair_scene(rng):
    """Two shapes side by side, different in shape and in colour: [(colour, shape), (colour, shape)], left first."""
    c, s = rng.permutation(4)[:2], rng.permutation(3)[:2]
    things = [(COLOURS[c[k]], SHAPES[s[k]]) for k in (0, 1)]
    return draw([(shape, colour, 62 + 100 * k + rng.uniform(-8, 8), 112 + rng.uniform(-40, 40), rng.uniform(24, 38)) for k, (colour, shape) in enumerate(things)]), things


def describe(things):
    (c1, s1), (c2, s2) = things
    return f"a {c1} {s1} to the left of a {c2} {s2}"


def another(options, used):
    return next(o for o in options if o not in used)


CHANGES = {
    "one wrong colour": lambda t: [(another(COLOURS, [t[0][0], t[1][0]]), t[0][1]), t[1]],
    "one wrong shape": lambda t: [(t[0][0], another(SHAPES, [t[0][1], t[1][1]])), t[1]],
    "colours exchanged": lambda t: [(t[1][0], t[0][1]), (t[0][0], t[1][1])],
    "sides exchanged": lambda t: [t[1], t[0]],
}


def learned_match(F, D, train, test):
    """Learn a 512 x 512 matrix M so that u M (true caption - changed caption) is positive.

    A support vector machine finds it without storing M: the kernel of two examples is
    (u . u') times (d . d'), the dot product of the two 512 x 512 tables u d and u' d'.
    """
    F = F - F[train].mean(0)
    F, D = F / np.linalg.norm(F, axis=1, keepdims=True), D / np.linalg.norm(D, axis=1, keepdims=True)
    sign, both = np.r_[np.ones(len(train)), -np.ones(len(train))], np.r_[train, train]
    kernel = lambda rows, s: (F[rows] @ F[both].T) * ((s[:, None] * D[rows]) @ (sign[:, None] * D[both]).T)
    fitted = SVC(kernel="precomputed", C=100).fit(kernel(both, sign), sign)
    return fitted.decision_function(kernel(test, np.ones(len(test)))) > 0


def pairs(draw_number):
    rng = np.random.default_rng(200 + draw_number)
    pictures, things = zip(*[pair_scene(rng) for _ in range(600)])
    F, true = encode_pictures(pictures), encode_captions([describe(t) for t in things])
    rows, unseen, everyone = {}, {}, np.arange(600)
    colours = np.array(["+".join(sorted([t[0][0], t[1][0]])) for t in things])
    for name, change in CHANGES.items():
        D = true - encode_captions([describe(change(t)) for t in things])
        rows[name] = [((F * D).sum(1) > 0).mean()]
        if "exchanged" in name:
            shuffled = F[rng.permutation(600)]
            folds = [(np.setdiff1d(everyone, everyone[k::5]), everyone[k::5]) for k in range(5)]
            for vectors in (F, shuffled):
                rows[name].append(np.concatenate([learned_match(vectors, D, a, b) for a, b in folds]).mean())
            for pair in PAIRS:  # leave out every scene with these two colours, then test on exactly those
                unseen[name, pair] = learned_match(F, D, everyone[colours != pair], everyone[colours == pair]).mean()
    return rows, unseen


if __name__ == "__main__":
    print("device:", DEVICE)
    draws = [pairs(d) for d in range(3)]
    print("true caption against a changed one, 600 pictures per draw, three draws; guessing 0.5")
    print(f"  {'':20} caption score         learned match         pictures shuffled")
    for name in CHANGES:
        columns = np.transpose([rows[name] for rows, _ in draws])
        print(f"  {name:20} " + "   ".join(" ".join(f"{v:.3f}" for v in c) + "  " for c in columns))
    print("\nlearned match on two colours never seen together in training, three draws")
    for name in ("colours exchanged", "sides exchanged"):
        print("  " + name)
        for pair in PAIRS:
            print(f"    {pair:14} " + " ".join(f"{unseen[name, pair]:.3f}" for _, unseen in draws))
