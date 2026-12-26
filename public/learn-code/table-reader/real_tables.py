"""Small tables cut from four real ones that come with scikit-learn: two columns, two classes, n known rows, 20 asked."""
import numpy as np
from sklearn import datasets

SIZES, CUTS, SEEDS = (6, 12, 24, 40), 120, (1002, 1003, 1004)


def sources():
    iris, wine = datasets.load_iris(), datasets.load_wine()
    cancer, diabetes = datasets.load_breast_cancer(), datasets.load_diabetes()
    a, b = iris.target > 0, wine.target < 2
    return {"iris": (iris.data[a], (iris.target[a] == 2).astype(int)), "wine": (wine.data[b], wine.target[b]),
            "breast cancer": (cancer.data, cancer.target),
            "diabetes": (diabetes.data, (diabetes.target > np.median(diabetes.target)).astype(int))}


def places(known, values):
    """Where each value falls in the order of the known ones, stretched to -1 .. 1. Uses no answers."""
    below = (known[:, None] < values[:, :, None]).sum(-1) + (known[:, None] <= values[:, :, None]).sum(-1)
    return below / known.shape[1] - 1


def cut(X, Y, n, seed):
    dice, rows, answers = np.random.default_rng([seed, n]), [], []
    for _ in range(CUTS):
        pick, columns = dice.choice(len(X), n + 20, replace=False), dice.choice(X.shape[1], 2, replace=False)
        rows.append(X[pick][:, columns])
        answers.append(Y[pick])
    x, y = np.stack(rows).astype(float), np.stack(answers)
    x = np.stack([places(x[:, :n, c], x[:, :, c]) for c in (0, 1)], -1)
    return x[:, :n], y[:, :n], x[:, n:], y[:, n:]


def all_cuts():
    for name, (X, Y) in sources().items():
        for seed in SEEDS:
            for n in SIZES:
                yield name, seed, n, cut(X, Y, n, seed)
