"""News topics without a network: the commonest class, naive Bayes and a linear classifier.

Run:  python baseline.py words | "words and pairs" | "letter runs"      then  python baseline.py report

Recipe  "lower-case words" of the Text Preprocessing lesson. Letter runs are 3 to 5 characters inside a word.
Rows    pool: 5 training draws of 20,000.  tune: picks each setting.  compare: the reported numbers.
        The test file is opened once, by `report`, for the method that did best on the tune rows.
"""
import sys
import time

import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.naive_bayes import MultinomialNB

from news import CLASSES, N_TRAIN, OUT, RECIPES, interval, load

DRAWS, SIZE = 5, 20_000
words = RECIPES["lower-case words"]
FEATURES = {
    "words": dict(ngram_range=(1, 1)),
    "words and pairs": dict(ngram_range=(1, 2)),
    "letter runs": dict(analyzer="char_wb", ngram_range=(3, 5)),
}
METHODS = {"naive Bayes": (MultinomialNB, "alpha", (0.01, 0.1, 1.0)),
           "linear": (lambda C: LogisticRegression(C=C, max_iter=300), "C", (3, 10, 30))}


def run(name):
    text, label, _, side = load()
    joined = [" ".join(words(t)) for t in text]
    pick = lambda rows: [joined[r] for r in rows]
    test = np.arange(N_TRAIN, len(text))
    best, right, right_test, tuned = {}, {m: [] for m in METHODS}, {m: [] for m in METHODS}, {m: [] for m in METHODS}
    for d in range(DRAWS):
        part = OUT / f"part-{name}-{d}.npz".replace(" ", "_")           # finished draws are kept, so a stopped run can go on
        if part.exists():
            saved = np.load(part)
            for i, method in enumerate(METHODS):
                best[method], x_size = saved["best"][i], int(saved["features"])
                tuned[method].append(saved["tuned"][i])
                right[method].append(saved["right"][i])
                right_test[method].append(saved["test"][i])
            continue
        rows = np.random.default_rng(d).permutation(side["pool"])[:SIZE]
        weigh = TfidfVectorizer(token_pattern=None if name == "letter runs" else r"\S+", lowercase=False, min_df=2, sublinear_tf=True, dtype=np.float32, **FEATURES[name])
        x = weigh.fit_transform(pick(rows))                             # word list and weights from training rows only
        tune, compare, held = (weigh.transform(pick(r)) for r in (side["tune"], side["compare"], test))
        for method, (make, setting, values) in METHODS.items():
            tried = {v: make(**{setting: v}).fit(x, label[rows]) for v in (values if d == 0 else [best[method]])}
            marks = {v: (m.predict(tune) == label[side["tune"]]).mean() for v, m in tried.items()}
            best.setdefault(method, max(marks, key=marks.get))          # chosen on tune rows, with draw 0
            model = tried[best[method]]
            tuned[method].append(marks[best[method]])
            right[method].append(model.predict(compare) == label[side["compare"]])
            right_test[method].append(model.predict(held) == label[test])
        x_size = x.shape[1]
        last = lambda table: np.array([table[m][-1] for m in METHODS])
        np.savez(part, best=[best[m] for m in METHODS], tuned=last(tuned), right=last(right), test=last(right_test), features=x_size)
        print(f"{name}, draw {d}: {x_size:,} features", flush=True)
    for method in METHODS:
        np.savez(OUT / f"baseline-{name}-{method}.npz".replace(" ", "_"), right=right[method], test=right_test[method],
                 tune=tuned[method], setting=best[method], features=x_size)


def report():
    _, label, group, side = load()
    compare = side["compare"]
    get = lambda name, method: np.load(OUT / f"baseline-{name}-{method}.npz".replace(" ", "_"))
    common = np.bincount(label[side["pool"]]).argmax()
    print(f"always the commonest class ({CLASSES[common]}): {100 * (label[compare] == common).mean():.1f}%")
    base = get("words", "linear")["right"].astype(float)
    print(f"\n{'':30s}setting   right   against linear on words, in points")
    all_methods = [(n, m) for n in FEATURES for m in METHODS]
    for n, m in all_methods:
        r = get(n, m)
        line = f"{m + ' on ' + n:30s}{float(r['setting']):7g}  {100 * r['right'].mean():5.2f}%"
        if (n, m) != ("words", "linear"):
            gain, low, high = interval(r["right"] - base, group[compare])
            line += f"   {gain:+.2f} [{low:+.2f}, {high:+.2f}]" + ("" if low > 0 or high < 0 else " *")
        print(line)
    print(f"{len(compare):,} rows; * no difference found")
    n, m = max(all_methods, key=lambda k: get(*k)["tune"].mean())
    right = get(n, m)["test"].mean(0)
    fresh = ~np.isin(group[N_TRAIN:], group[side["pool"]])
    print(f"\nbest on the tune rows: {m} on {n}\ntest file: {100 * right.mean():.2f}% of all {len(right):,} rows,"
          f" {100 * right[fresh].mean():.2f}% of the {fresh.sum():,} without a near-copy in the pool")


if __name__ == "__main__":
    started = time.time()
    report() if sys.argv[1] == "report" else run(sys.argv[1])
    if sys.argv[1] != "report":
        print(f"{time.time() - started:.0f} s")
