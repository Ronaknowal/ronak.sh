"""Everything the test set says, from the scores saved by final_test.py.

python report.py [ladder|errors|confidence|objects]   one part, or all of them"""
import sys

import numpy as np
from scipy.optimize import minimize_scalar
from scipy.special import log_softmax, softmax
from sklearn.linear_model import LogisticRegression
from sklearn.neighbors import KNeighborsClassifier
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

from choices import C, POLICY
from features import load_features
from final_test import CONDITIONS, test_set
from probe import probe
from shelf import KINDS, WORK, load
from split import histogram, small_pixels

d = test_set()
y, objects = d["y"], d["object"]
ids = np.unique(objects)
RUNS = {"A": [{} for _ in range(5)], "B": [{} for _ in range(5)]}
for key, z in np.load(WORK / "final.npz").items():
    data, seed, model, condition = key.split("|")
    RUNS[data][int(seed)][f"{model}__{condition}"] = z


def right(data, model, condition="clean"):
    """1 where correct: one row per seed (the probe has a single row, because it has no seed)."""
    return np.array([r[f"{model}__{condition}"].argmax(1) == y for r in RUNS[data] if f"{model}__{condition}" in r])


def interval(rows, rounds=4000):
    """95% interval of the mean of rows (seeds x pictures): objects are drawn again within each kind, and seeds too."""
    rows = np.atleast_2d(rows).astype(float)
    by = np.stack([rows[:, objects == o].mean(1) for o in ids], 1)
    g = np.random.default_rng(0)
    draw = np.concatenate([g.choice(np.flatnonzero(ids // 1000 == k), (rounds, 60)) for k in range(5)], 1)
    seeds = g.integers(len(by), size=(rounds, len(by)))
    return np.percentile([by[np.ix_(s, o)].mean() for s, o in zip(seeds, draw)], [2.5, 97.5])


def line(name, rows, signed=False):
    low, high = interval(rows)
    f = "+.3f" if signed else ".3f"
    print(f"  {name:44} {np.mean(rows):{f}}   ({low:{f}} to {high:{f}})")


def ladder():
    print(f"{len(y)} test pictures of {len(ids)} objects; mean over seeds, 95% interval over objects and seeds")
    for data in "AB":
        t = load(f"train-{data}")
        print(f"\ntraining set {data}")
        line("always the same kind", (y == 0)[None])
        for name, f in [("colour histogram", histogram), ("16 x 16 pixels", small_pixels)]:
            a, b = f(t["x"]), f(d["x"])
            m = make_pipeline(StandardScaler(), LogisticRegression(C=.01, max_iter=3000)).fit(a, t["y"])
            line(f"{name}, logistic regression", (m.predict(b) == y)[None])
            line(f"{name}, nearest neighbour", (KNeighborsClassifier(1).fit(a, t["y"]).predict(b) == y)[None])
        for name in ("no change", POLICY):
            line(f"small network, {name}" if name != POLICY else f"small network, {name} *", right(data, name))
        line("pretrained features, probe", right(data, "probe"))
        line("pretrained, last two blocks fine-tuned", right(data, "fine-tuned"))
        print("  differences on the same pictures")
        base, chosen, p, ft = right(data, "no change"), right(data, POLICY), right(data, "probe"), right(data, "fine-tuned")
        line("chosen changes (*) - no change", chosen.astype(float) - base, True)
        line("probe - small network with chosen changes", p.astype(float) - chosen, True)
        line("fine-tuned - probe", ft.astype(float) - p, True)
        for c in ("blur 1", "noise 1", "dark 1"):
            line(f"fine-tuned - probe, {c}", right(data, "fine-tuned", c).astype(float) - right(data, "probe", c), True)


def table(answers):
    print("  true \\ answered " + "".join(f"{k:>9}" for k in KINDS) + "   recall")
    for i, k in enumerate(KINDS):
        row = [((y == i) & (answers == j)).sum() for j in range(5)]
        print(f"  {k:16}" + "".join(f"{n:9d}" for n in row) + f"   {row[i] / sum(row):.2f}")


def errors():
    print("probe, training set A, clean test pictures")
    table(RUNS["A"][0]["probe__clean"].argmax(1))
    print("\nsmall network with chosen changes, training set A, seed 0")
    table(RUNS["A"][0][f"{POLICY}__clean"].argmax(1))
    print("\nshare called 'mug', by how far the handle sticks out")
    groups = [("under 1 pixel", (y == 0) & (d["handle"] < 1)), ("1 to 3 pixels", (y == 0) & (d["handle"] >= 1) & (d["handle"] < 3)),
              ("3 to 5 pixels", (y == 0) & (d["handle"] >= 3) & (d["handle"] < 5)), ("over 5 pixels", (y == 0) & (d["handle"] >= 5)),
              ("tumblers", y == 1)]
    print(f"  {'':16} pictures   probe A, B     small network, seeds 0-4 on A")
    for name, m in groups:
        p = [RUNS[k][0]["probe__clean"][m].argmax(1) == 0 for k in "AB"]
        n = [r[f"{POLICY}__clean"][m].argmax(1) == 0 for r in RUNS["A"]]
        print(f"  {name:16} {m.sum():8d}   {p[0].mean():.2f}  {p[1].mean():.2f}     " + "  ".join(f"{q.mean():.2f}" for q in n))


def temperature(z, labels):
    nll = lambda t: -log_softmax(z / np.exp(t), 1)[np.arange(len(labels)), labels].mean()
    return float(np.exp(minimize_scalar(nll, bounds=(-3, 3), method="bounded").x))


def confidence():
    vy = load("validation")["y"]
    print("share correct / mean confidence, after a temperature fitted on clean validation pictures")
    for data in "AB":
        for name, model in [("small network", POLICY), ("probe", "probe")]:
            runs = [r for r in RUNS[data] if f"{model}__clean" in r]
            T = [temperature(r[f"{model}__validation"], vy) for r in runs]
            print(f"\n{name}, training set {data}; temperature " + " ".join(f"{t:.2f}" for t in T))
            for c in CONDITIONS:
                z = [r[f"{model}__{c}"] for r in runs]
                print(f"  {c:8} " + "   ".join(f"{(s.argmax(1) == y).mean():.2f}/{softmax(s / t, 1).max(1).mean():.2f}" for s, t in zip(z, T)))


def objects_or_pictures():
    t, f, g_ = load("train-A"), load_features("train-A"), load_features("test-clean")
    number, photo = t["object"] % 1000, np.arange(len(t["y"])) % 8

    def tried(rule):
        s = []
        for seed in range(5):
            g = np.random.default_rng(seed)
            keep = rule(g)
            s.append((probe(f[keep], t["y"][keep], C).predict(g_) == y).mean())
        return s
    some = lambda n: lambda g: np.isin(t["object"], np.concatenate([1000 * k + g.permutation(40)[:n] for k in range(5)]))
    print("probe on new objects, five draws of the training objects: mean (lowest-highest)")
    for n in (2, 5, 10, 20):
        s = tried(some(n))
        print(f"  {n:2d} objects of each kind, 8 pictures each   {np.mean(s):.3f} ({min(s):.3f}-{max(s):.3f})")
    print(f"  40 objects of each kind, 8 pictures each   {tried(some(40))[0]:.3f}")
    print("the same number of training pictures, 400")
    for name, rule in [("10 objects of each kind, 8 pictures each", some(10)), ("40 objects of each kind, 2 pictures each", lambda g: np.isin(photo, g.permutation(8)[:2]))]:
        s = tried(rule)
        print(f"  {name}   {np.mean(s):.3f} ({min(s):.3f}-{max(s):.3f})")


PARTS = dict(ladder=ladder, errors=errors, confidence=confidence, objects=objects_or_pictures)
if __name__ == "__main__":
    for i, part in enumerate(sys.argv[1:] or PARTS):
        print("\n" * (i > 0), end="")
        PARTS[part]()
