"""Split the edit log two ways and score the test events with three counting rules.

A chronological split lets every test prediction read only earlier events. A shuffled split
puts later events into the training set, and the scores read them. Needs NumPy only.
"""
from collections import Counter

import numpy as np

from temporal_common import PAGES, chronological_split, load_stream, mrr, negatives, rank, shuffled_split

RULES = ("edgebank", "pair count", "popularity")


def scores_from(events, src, page):
    """EdgeBank: 1 if the (editor, page) pair occurs in `events`, else 0.
    Pair count: how often the pair occurs. Popularity: how often the page occurs."""
    pairs = Counter((src[i], page[i]) for i in events)
    counts = Counter(page[i] for i in events)
    edgebank = lambda e: np.array([1.0 if pairs[(e, p)] else 0.0 for p in range(PAGES)])
    pair_count = lambda e: np.array([float(pairs[(e, p)]) for p in range(PAGES)])
    popular = lambda e: np.array([float(counts[p]) for p in range(PAGES)])
    return {"edgebank": edgebank, "pair count": pair_count, "popularity": popular}


def evaluate(test, read, src, page, train_pairs):
    """MRR of every rule over the test events. `read(i)` lists the events the score may use."""
    ranks = {(rule, neg): [] for rule in RULES for neg in ("all", "random", "historical")}
    for i in test:
        rules = scores_from(read(i), src, page)
        rand_neg, hist_neg, _ = negatives(src[i], page[i], train_pairs, i)
        for rule, f in rules.items():
            s = f(src[i])
            ranks[(rule, "all")].append(rank(s[page[i]], np.delete(s, page[i])))
            ranks[(rule, "random")].append(rank(s[page[i]], s[rand_neg]))
            ranks[(rule, "historical")].append(rank(s[page[i]], s[hist_neg]))
    return {k: mrr(v) for k, v in ranks.items()}


def main():
    src, page, t, _ = load_stream()
    n = len(t)
    train, val, test = chronological_split(t)
    print(f"events {n}: chronological split {len(train)} / {len(val)} / {len(test)}")
    print(f"  training ends at day {t[train[-1]]:.2f}, test starts at day {t[test[0]]:.2f}")
    s_train, s_val, s_test = shuffled_split(n)
    later = sum(1 for i in s_test if any(src[j] == src[i] and page[j] == page[i] and t[j] > t[i] for j in s_train))
    print(f"shuffled split {len(s_train)} / {len(s_val)} / {len(s_test)}: "
          f"{later} of {len(s_test)} test events have the same pair LATER in training")

    setups = [
        ("chronological, reads training", train, test, lambda i: train),
        ("chronological, reads all earlier events", train, test, lambda i: np.arange(i)),
        ("shuffled, reads training", s_train, s_test, lambda i: s_train),
    ]
    print("\nMRR against: all 19 other pages | 5 random pages | 5 historical pages")
    for name, tr, te, read in setups:
        train_pairs = {(src[j], page[j]) for j in tr}
        r = evaluate(te, read, src, page, train_pairs)
        surprise = np.mean([(src[i], page[i]) not in train_pairs for i in te])
        print(f"{name}  (test pairs never seen in training: {surprise:.3f})")
        for rule in RULES:
            print(f"  {rule:<10}  {r[(rule, 'all')]:.3f} | {r[(rule, 'random')]:.3f} | {r[(rule, 'historical')]:.3f}")


if __name__ == "__main__":
    main()
