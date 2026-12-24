"""Does a cleaning step help a news classifier, and does the answer change with more data?

Run:  python cleaning_ablation.py                    every missing result, then the report (about 15 min)
      python cleaning_ablation.py "repair" 500       one recipe at one training size
      python cleaning_ablation.py report             the report only
      python cleaning_ablation.py test               a check of two recipes on the test file

Rows    pool 100,000: training draws.  tune 4,999: picks C.  compare 15,001: every number in the report.
        Near-duplicate groups never cross these sides.
        The 7,600 test rows are a check here, not an untouched test: a trial during the design of the
        lesson had scored nine recipes on them, split_effect.py scores on them too, and `test` was
        started three times (stopped by a time limit, finished, repeated to save the answers).
"""
import sys
import time

import numpy as np
from sklearn.feature_extraction.text import CountVectorizer, TfidfTransformer
from sklearn.linear_model import LogisticRegression

from agnews import N_TRAIN, WORK, group_ids, interval, load_rows, split_rows
from text_rules import PROBES, RECIPES, REFERENCE

SIZES = (500, 20_000)
DRAWS = 10
STRENGTHS = (3, 10, 30)                          # C, the inverse of the penalty
TUNING_DRAWS = {500: 10, 20_000: 2}
ALL = {**RECIPES, **PROBES}
WITH_MORE_DATA = ("words, case kept", REFERENCE, "repair", "all steps", "damage removed")     # at 20,000


def count_words(token_lists):
    """One row per text, one column per word. Counted once, then reused by every draw."""
    counter = CountVectorizer(analyzer=lambda tokens: tokens, dtype=np.float32)
    return counter.fit_transform(token_lists)


def train(counts, label, rows, strength):
    """TF-IDF and logistic regression, both fitted on these rows and on their words only."""
    x = counts[rows]
    known = np.flatnonzero(x.getnnz(axis=0))
    weights = TfidfTransformer().fit(x[:, known])
    x = weights.transform(x[:, known])
    classifier = LogisticRegression(C=strength, solver="newton-cg", max_iter=200).fit(x, label[rows])
    return known, weights, classifier


def right(model, counts, label, rows):
    known, weights, classifier = model
    return classifier.predict(weights.transform(counts[rows][:, known])) == label[rows]


def path(recipe, n):
    return WORK / f"ablation-{recipe.replace(' ', '_').replace(',', '')}-{n}.npz"


def run(recipe, n, text, label, side):
    started = time.time()
    draws = [np.random.default_rng(d).permutation(side["pool"])[:n] for d in range(DRAWS)]
    needed = np.unique(np.concatenate([*draws, side["tune"], side["compare"]]))
    needed = set(needed.tolist())
    counts = count_words(ALL[recipe](t) if r in needed else [] for r, t in enumerate(text))
    kept, tuned = {}, {}
    for c in STRENGTHS:
        score = []
        for d in range(TUNING_DRAWS[n]):
            kept[c, d] = train(counts, label, draws[d], c)
            score.append(right(kept[c, d], counts, label, side["tune"]).mean())
        tuned[c] = np.mean(score)
    best = max(tuned, key=tuned.get)
    models = [kept.get((best, d)) or train(counts, label, draws[d], best) for d in range(DRAWS)]
    correct = np.stack([right(m, counts, label, side["compare"]) for m in models])
    features = np.mean([len(m[0]) for m in models])
    np.savez(path(recipe, n), correct=correct, strength=best, features=features)
    print(f"{recipe}, {n}: C={best}, {100 * correct.mean():.2f}%, {time.time() - started:.0f} s", flush=True)


def report(group):
    print("Accuracy on 15,001 comparison rows, mean of 10 training draws (always one class: 25%)")
    print("gain = recipe minus 'lower-case words', same draws, same rows; [95% interval], in points\n")
    for n in SIZES:
        base = np.load(path(REFERENCE, n))
        title = f"{n:,} training rows"
        print(f"{title:28s}accuracy  features    C    gain")
        for recipe in ALL:
            if not path(recipe, n).exists():
                continue
            r = np.load(path(recipe, n))
            line = f"  {recipe:26s}{100 * r['correct'].mean():6.2f}   {float(r['features']):8,.0f}   {int(r['strength']):2d}"
            if recipe != REFERENCE:
                gain, low, high = interval(r["correct"].astype(float) - base["correct"], group)
                verdict = "" if low > 0 or high < 0 else "   no difference found"
                line += f"   {gain:+.2f} [{low:+.2f}, {high:+.2f}]{verdict}"
            print(line)
        print()
    print(f"does the gain change from {SIZES[0]:,} to {SIZES[-1]:,} rows? (difference of the two gains)")
    for recipe in ("words, case kept", "repair", "all steps"):
        gains = [np.load(path(recipe, n))["correct"].astype(float) - np.load(path(REFERENCE, n))["correct"] for n in SIZES]
        change, low, high = interval(gains[-1] - gains[0], group)
        print(f"  {recipe:26s}{change:+.2f} [{low:+.2f}, {high:+.2f}]")


def check_on_test(text, label, group, side):
    """Train the runner-up and the reference on the whole pool, then score the test rows."""
    n = SIZES[-1]
    mean = {r: np.load(path(r, n))["correct"].mean() for r in WITH_MORE_DATA if r in RECIPES}
    best = max((r for r in mean if r != REFERENCE), key=mean.get)
    test = np.arange(N_TRAIN, len(text))
    out = {}
    for recipe in (best, REFERENCE):
        counts = count_words(RECIPES[recipe](t) for t in text)
        model = train(counts, label, side["pool"], int(np.load(path(recipe, n))["strength"]))
        out[recipe] = right(model, counts, label, test).astype(float)
    fresh = ~np.isin(group[test], group[side["pool"]])          # no near-copy, direct or by a chain
    np.savez(WORK / "check-on-test-rows.npz", fresh=fresh, best=out[best], reference=out[REFERENCE], names=[best, REFERENCE])
    for name, rows in (("all test rows", np.full(len(test), True)), ("without a near-copy in the pool", fresh)):
        print(f"{name}: {rows.sum():,}")
        for recipe in (best, REFERENCE):
            print(f"  {recipe:18s} {int(out[recipe][rows].sum()):,} right, {100 * out[recipe][rows].mean():.2f}%")
        gain, low, high = interval((out[best] - out[REFERENCE])[rows], group[test][rows], draws_axis=False)
        print(f"  difference {gain:+.3f} [{low:+.3f}, {high:+.3f}], rows resampled by group")


if __name__ == "__main__":
    command = sys.argv[1] if len(sys.argv) > 1 else "all"
    group = group_ids()
    side = split_rows(group)
    if command != "report":
        text, label = load_rows()
    if command in ALL:
        run(command, int(sys.argv[2]), text, label, side)
    elif command == "test":
        check_on_test(text, label, group, side)
    else:
        if command == "all":
            for size in SIZES:
                for name in ALL if size == SIZES[0] else WITH_MORE_DATA:
                    if not path(name, size).exists():
                        run(name, size, text, label, side)
        report(group[side["compare"]])
