"""How much do near-copies in the training rows flatter a test score?

Run:  python split_effect.py natural LR    the published split, against one with the copies taken out
      python split_effect.py natural NN    the same for a nearest-neighbour model
      python split_effect.py stress LR     10,000 training rows, packed with copies or free of them
      python split_effect.py stress NN
      python split_effect.py report

A training row is a copy if its Jaccard similarity to some test row is at least 0.5.
A test row is matched if some training row is a copy of it. The recipe, C and the threshold were
fixed before this program was first run. An earlier trial had already compared recipes on the test
rows, so they are not untouched.
"""
import sys
import time

import numpy as np
from sklearn.feature_extraction.text import TfidfTransformer

from agnews import N_TRAIN, THRESHOLD, WORK, group_ids, interval, load_rows
from cleaning_ablation import count_words, right, train
from text_rules import RECIPES, REFERENCE

DRAWS = 5
C = 3


def nearest_label(x, label, queries):
    """Label of the most similar training row by TF-IDF cosine."""
    out = []
    for start in range(0, queries.shape[0], 500):
        similarity = queries[start:start + 500] @ x.T
        out.append(label[np.asarray(similarity.argmax(axis=1)).ravel()])
    return np.concatenate(out)


def correct(model, counts, label, rows, test):
    if model == "LR":
        return right(train(counts, label, rows, C), counts, label, test)
    x = counts[rows]
    known = np.flatnonzero(x.getnnz(axis=0))
    weights = TfidfTransformer().fit(x[:, known])
    guess = nearest_label(weights.transform(x[:, known]), label[rows], weights.transform(counts[test][:, known]))
    return guess == label[test]


def find_copies():
    p = np.load(WORK / "pairs.npz")
    use = (p["j"] >= THRESHOLD) & (p["a"] < N_TRAIN) & (p["b"] >= N_TRAIN)
    return np.unique(p["a"][use]), np.unique(p["b"][use])


def report():
    group = group_ids()
    copies, matched = find_copies()
    test = np.arange(N_TRAIN, N_TRAIN + 7600)
    hit = np.isin(test, matched)
    print(f"training rows that copy a test row: {len(copies):,} of {N_TRAIN:,}")
    print(f"matched test rows: {hit.sum():,}; unmatched: {(~hit).sum():,}\n")
    print("gain = accuracy with copies minus accuracy without, same training size, in points [95% interval]\n")
    for kind in ("stress", "natural"):
        for model in ("LR", "NN"):
            file = WORK / f"split-{kind}-{model}.npz"
            if not file.exists():
                continue
            r = np.load(file)
            gain = r["present"].astype(float) - r["absent"]
            print(f"{kind}, {'logistic regression' if model == 'LR' else 'nearest neighbour'},"
                  f" {int(r['n']):,} training rows, {len(gain)} draws")
            for name, rows in (("all test rows", np.full(7600, True)), ("matched", hit), ("unmatched", ~hit)):
                m, low, high = interval(gain[:, rows], group[test][rows])
                print(f"  {name:14s} with {100 * r['present'][:, rows].mean():5.2f}"
                      f"   without {100 * r['absent'][:, rows].mean():5.2f}   gain {m:+.2f} [{low:+.2f}, {high:+.2f}]")
            extra = difference_of_gains(gain, hit, group[test])
            print(f"  matched gain minus unmatched gain: {extra[0]:+.2f} [{extra[1]:+.2f}, {extra[2]:+.2f}]\n")


def difference_of_gains(gain, hit, group, repeats=2000):
    rng = np.random.default_rng(0)
    _, g = np.unique(group, return_inverse=True)
    n = g.max() + 1
    parts = []
    for rows in (hit, ~hit):
        size = np.bincount(g[rows], minlength=n)
        total = np.stack([np.bincount(g[rows], weights=d[rows], minlength=n) for d in gain])
        parts.append((size, total))
    out = []
    for _ in range(repeats):
        w = np.bincount(rng.integers(n, size=n), minlength=n)
        d = rng.integers(len(gain), size=len(gain))
        a, b = ((total[d] @ w).sum() / (len(gain) * (size @ w)) for size, total in parts)
        out.append(a - b)
    return 100 * (gain[:, hit].mean() - gain[:, ~hit].mean()), *(100 * np.percentile(out, (2.5, 97.5)))


def run(kind, model):
    """Each trained model's answers are saved at once, so a stopped run continues where it was."""
    started = time.time()
    text, label = load_rows()
    counts = count_words(RECIPES[REFERENCE](t) for t in text)
    copies, _ = find_copies()
    test = np.arange(N_TRAIN, len(text))
    clean = np.setdiff1d(np.arange(N_TRAIN), copies)
    n = 10_000 if kind == "stress" else N_TRAIN - len(copies)

    def answers(name, rows):
        file = WORK / f"split-{kind}-{model}-{name}.npy"
        if not file.exists():
            np.save(file, correct(model, counts, label, rows, test))
            print(f"{kind} {model} {name}: {time.time() - started:.0f} s", flush=True)
        return np.load(file)

    present, absent = [], []
    for d in range(DRAWS):
        order = np.random.default_rng(d).permutation(clean)
        if kind == "stress":
            present.append(answers(f"with-{d}", np.r_[copies, order[:n - len(copies)]]))
            absent.append(answers(f"without-{d}", order[:n]))
        else:                          # drop as many ordinary rows as there are copies
            present.append(answers(f"with-{d}", np.r_[copies, order[len(copies):]]))
            absent.append(answers("without", clean))      # the same training rows in every draw
    np.savez(WORK / f"split-{kind}-{model}.npz", present=np.stack(present), absent=np.stack(absent), n=n)


if __name__ == "__main__":
    command = sys.argv[1]
    if command == "report":
        report()
    else:
        run(command, sys.argv[2])
