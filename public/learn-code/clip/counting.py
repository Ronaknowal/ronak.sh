"""How many circles? The caption score, a probe on the vector, and simple quantities that could give the answer away."""
import warnings
from pathlib import Path

import numpy as np
from PIL import Image
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from threadpoolctl import threadpool_limits

from clip_core import DEVICE, encode_captions, encode_pictures
from scenes import COLOURS, draw

warnings.filterwarnings("ignore")
WORDS = "one two three four five six".split()
WORDINGS = ["{n} {c} {s}", "a photo of {n} {c} {s}", "a drawing of {n} {c} {s}", "a picture of {n} {c} {s}", "an image with {n} {c} {s}", "there are {n} {c} {s}",
            "{n} {s}", "a photo of {n} {s}", "a drawing of {n} {s}", "{d} {c} {s}", "a photo of {d} {c} {s}", "a drawing of {d} {c} {s}"]
STRENGTHS = [0.01, 0.1, 1, 10, 100, 1000]  # C in scikit-learn: larger means less regularisation


def scene(n, rng, size_is_free):
    """n circles of one colour and one radius, and that colour and radius."""
    places = [(40 + 48 * i, 48 + 64 * j) for i in range(4) for j in range(3)]
    # either the total area ignores n, and then the radius must shrink with n; or the radius itself ignores n
    colour, chance = COLOURS[rng.integers(4)], rng.uniform()
    radius = 9.5 + 7.5 * chance if size_is_free else ((1600 + 600 * chance) / n / np.pi) ** 0.5
    spots = [places[k] for k in rng.permutation(12)[:n]]
    return draw([("circle", colour, x + rng.uniform(-5, 5), y + rng.uniform(-8, 8), radius) for x, y in spots]), colour, radius


def make(seed, each, size_is_free):
    """Pictures of 1 to 6 circles: the counts, their colours, and one table of numbers per input to compare, and a random order."""
    rng = np.random.default_rng(seed)
    n = np.repeat(np.arange(1, 7), each)
    pictures, colours, radius = zip(*[scene(k, rng, size_is_free) for k in n])
    radius = np.array(radius)
    amount = np.array([(255 - np.asarray(p, float).min(axis=2)).mean() / 255 for p in pictures])
    grey = np.stack([np.asarray(p.convert("L").resize((16, 16), Image.BOX), float).ravel() / 255 for p in pictures])
    inputs = {"CLIP vector": encode_pictures(pictures), "amount of colour": amount[:, None], "radius": radius[:, None], "total outline": (n * radius)[:, None],
              "these three together": np.c_[amount, radius, n * radius], "16 x 16 grey copy": grey}
    return n, np.array(colours), inputs, rng.permutation(len(n))


def join(groups):
    return np.concatenate([g[0] for g in groups]), np.concatenate([g[1] for g in groups]), {k: np.concatenate([g[2][k] for g in groups]) for k in groups[0][2]}


def caption_answers(F, colours):
    """One row per wording: the count whose caption has the largest cosine with each picture."""
    rows = []
    for wording in WORDINGS:
        W = {c: encode_captions([wording.format(n=w, d=i + 1, c=c, s="circle" if i == 0 else "circles") for i, w in enumerate(WORDS)]) for c in COLOURS}
        rows.append([1 + (f @ W[c].T).argmax() for f, c in zip(F, colours)])
    return np.array(rows)


def learn_and_answer(X, n, X_new):
    """A linear classifier whose C is chosen by cross-validation on the learning pictures only."""
    middle, spread = X.mean(0), X.std(0)
    spread = np.where(spread < 1e-9, 1, spread) if X.shape[1] < 10 else X.std()
    X, X_new = (X - middle) / spread, (X_new - middle) / spread
    with threadpool_limits(1):  # many threads make these small fits slower, not faster
        best = max(STRENGTHS, key=lambda C: cross_val_score(LogisticRegression(C=C, max_iter=2000), X, n, cv=5).mean())
        return LogisticRegression(C=best, max_iter=2000).fit(X, n).predict(X_new), best


if __name__ == "__main__":
    print("device:", DEVICE, "  guessing 0.167")
    draws = [make(100 + d, 60, False) for d in range(5)]
    scores = {}
    for n, colours, inputs, order in draws:
        a, b = order[:240], order[240:]
        said = caption_answers(inputs["CLIP vector"], colours)
        pick = (said[:, a] == n[a]).mean(1).argmax()
        scores.setdefault("caption score", []).append((said[pick, b] == n[b]).mean())
        for name, X in inputs.items():
            scores.setdefault(name, []).append((learn_and_answer(X[a], n[a], X[b])[0] == n[b]).mean())
    print("\nsame amount of colour for every count: 240 pictures to learn from, 120 to test, five draws")
    for name, values in scores.items():
        print(f"  {name:22} mean {np.mean(values):.3f}   draws {' '.join(f'{v:.3f}' for v in values)}")

    n, colours, inputs = join(draws)
    new_n, new_colours, new, _ = make(9001, 120, True)
    said = caption_answers(inputs["CLIP vector"], colours)
    share = (said == n).mean(1)
    print(f"\ntwelve wordings of the caption on these 1,800 pictures: {share.min():.3f} to {share.max():.3f}; best: {WORDINGS[share.argmax()]!r}")
    answers = {"caption score": caption_answers(new["CLIP vector"], new_colours)[share.argmax()]}
    print("\nthe radius ignores the count: learn from the 1,800, test once on 720 new pictures")
    for name, X in inputs.items():
        answers[name], C = learn_and_answer(X, n, new[name])
        print(f"  {name:22} {(answers[name] == new_n).mean():.3f}   C {C}")
    print(f"  {'caption score':22} {(answers['caption score'] == new_n).mean():.3f}")
    right = {k: (v == new_n).astype(float) for k, v in answers.items()}
    rival = max((k for k in right if k not in ("CLIP vector", "caption score")), key=lambda k: right[k].mean())
    gap = right["CLIP vector"] - right[rival]
    again = [gap[r].mean() for r in np.random.default_rng(0).integers(0, 720, (5000, 720))]
    print("  CLIP vector minus %s: %.3f, middle 95%% of 5,000 redraws %.3f to %.3f" % (rival, gap.mean(), *np.percentile(again, [2.5, 97.5])))
    for name in ("caption score", "CLIP vector"):
        print(f"  answers of the {name}; one row per true count, one column per answer")
        for k in range(1, 7):
            print("   ", k, [int(((new_n == k) & (answers[name] == g)).sum()) for g in range(1, 7)])
    with open(Path(__file__).with_name("counting-answers.csv"), "w", newline="\n") as file:
        file.write("true count,circle radius," + ",".join(answers) + "\n")
        for i in range(720):
            file.write(f"{new_n[i]},{new['radius'][i, 0]:.4f}," + ",".join(str(v[i]) for v in answers.values()) + "\n")
