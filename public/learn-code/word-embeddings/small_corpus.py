"""How far can a small corpus be trusted? Seeds, rare words and corpus size."""
import glob
import itertools
import json

import numpy as np

from counts_pmi_svd import nearest, short_vectors
from evaluate import analogy
from glove import count_pairs
from news_corpus import Corpus, load_news, unit
from word_lists import CAPITALS

if __name__ == "__main__":
    texts, topics = load_news()
    corpus = Corpus(texts)
    runs = [unit(np.load(p)["W"]) for p in sorted(glob.glob("vectors/skipgram-*.npz"))]
    rng, saved = np.random.default_rng(0), {"overlap": [], "size": []}

    print(f"{len(runs)} skip-gram runs that differ only in the seed: shared words among the 10 nearest")
    for low, high in ((5, 20), (20, 100), (100, 1000), (1000, np.inf)):
        band = np.nonzero((corpus.count >= low) & (corpus.count < high))[0]
        band = rng.choice(band, 200, replace=False)
        top = [np.argsort(-(W[band] @ W.T), 1)[:, 1:11] for W in runs]
        pairs = [np.mean([len(set(a) & set(b)) for a, b in zip(top[i], top[j])])
                 for i, j in itertools.combinations(range(len(runs)), 2)]
        label = f"seen {low} to {high - 1} times" if high < np.inf else f"seen {low} times or more"
        print(f"{label:<26}{np.mean(pairs):5.1f} of 10   (pairs of runs: {min(pairs):.1f} to {max(pairs):.1f})")
        saved["overlap"].append([low, np.mean(pairs), min(pairs), max(pairs)])

    for word in ("nurse", "iraq"):
        print(f"\nnearest to {word}, seen {corpus.count[corpus.id[word]]:.0f} times")
        for seed, W in enumerate(runs):
            row = nearest(W, corpus, word)
            print(f"  seed {seed}: {row}   nearest cosine {np.sort(W @ W[corpus.id[word]])[-2]:.2f}")

    print("\ntwo random words of the same band, seed 0")
    for low, high in ((5, 20), (20, 100), (100, 1000), (1000, np.inf)):
        band = np.nonzero((corpus.count >= low) & (corpus.count < high))[0]
        one, two = rng.choice(band, (2, 20000))
        label = f"seen {low} to {high - 1} times" if high < np.inf else f"seen {low} times or more"
        print(f"{label:<26}average cosine {(runs[0][one] * runs[0][two]).sum(1)[one != two].mean():.2f}")

    print("\nwhere the words of the seven sentences occur in the news")
    for word in ("coffee", "tea"):
        where = np.bincount([topic for text, topic in zip(texts, topics) for w in text if w == word], minlength=4)
        shares = ", ".join(f"{name} {n / where.sum():.0%}" for name, n in zip(("world", "sport", "business", "science"), where))
        print(f"  {word}, {where.sum()} times: {shares}; nearest, seed 0: {nearest(runs[0], corpus, word)}")

    print("\ncapital found by nearest neighbour, counts + SVD, window 5; a missing word counts as wrong")
    for share in (0.03, 0.1, 0.3, 1.0):
        scores, kept = [], []
        for subset in range(5 if share < 1 else 1):
            order = np.random.default_rng(subset).permutation(len(texts))[:int(share * len(texts))]
            part = Corpus([texts[i] for i in order])
            pairs = [p for p in CAPITALS if p[0] in part.id and p[1] in part.id]
            right = analogy(unit(short_vectors(count_pairs(part, 5, by_distance=False))), part.id, pairs)
            scores.append(float(np.nansum(right["neighbour only"])) / 870)
            kept.append(len(part.words))
        print(f"{share:4.0%} of the texts, {np.mean(kept):>7,.0f} words: {np.mean(scores):.2f}   (subsets: {min(scores):.2f} to {max(scores):.2f})", flush=True)
        saved["size"].append([share, np.mean(kept), scores])
    json.dump(saved, open("vectors/small_corpus.json", "w"), default=float)
