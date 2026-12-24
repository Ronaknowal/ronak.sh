"""Does the trained score x = v . u reach the value that negative sampling asks for?"""
import glob
import json

import numpy as np
import scipy.sparse as sp

from news_corpus import Corpus, load_news
from skipgram import batches


def drawn_pairs(corpus, passes=6):
    """Average number of times one training pass draws each pair (centre, context)."""
    size = len(corpus.words)
    total = sp.csr_matrix((size, size), dtype=np.float32)
    for seed in range(passes):
        centres, contexts = [], []
        for _, centre, context, owner in batches(corpus, np.random.default_rng(500 + seed), 1, size=65536):
            centres.append(centre[owner].numpy().astype(np.int32))
            contexts.append(context.numpy().astype(np.int32))
        row, column = np.concatenate(centres), np.concatenate(contexts)
        total = total + sp.coo_matrix((np.ones(len(row), np.float32), (row, column)), (size, size)).tocsr()
    return (total / passes).tocoo()


if __name__ == "__main__":
    corpus, k = Corpus(load_news()[0]), 5
    N = drawn_pairs(corpus)
    centre_total = np.bincount(N.row, N.data, len(corpus.words))
    noise = corpus.share ** 0.75 / (corpus.share ** 0.75).sum()
    goal = np.log(N.data / (k * centre_total[N.row] * noise[N.col]))
    bands = [(0, 1), (1, 5), (5, 25), (25, np.inf)]
    print("pairs drawn per pass:", f"{N.data.sum():,.0f}")
    print(f"{'seed':<6}{'drawn per pass':<16}{'cells':>10}{'correlation':>13}{'mean goal':>11}{'mean score':>12}")
    saved = []
    for path in sorted(glob.glob("vectors/skipgram-*.npz")):
        z = np.load(path)
        score = np.concatenate([np.einsum("ij,ij->i", z["W"][r], z["U"][c]) for r, c in
                                zip(np.array_split(N.row, 40), np.array_split(N.col, 40))])
        for low, high in bands:
            here = (N.data >= low) & (N.data < high)
            r = np.corrcoef(goal[here], score[here])[0, 1]
            label = f"{low} to {high}" if high < np.inf else f"{low} or more"
            print(f"{path[-5]:<6}{label:<16}{here.sum():>10,}{r:>13.3f}{goal[here].mean():>11.2f}{score[here].mean():>12.2f}")
            saved.append(dict(seed=path[-5], low=low, cells=int(here.sum()), r=r, goal=goal[here].mean(), score=score[here].mean()))
            if path.endswith("-0.npz"):
                pick = np.random.default_rng(low).choice(np.nonzero(here)[0], min(250, int(here.sum())), replace=False)
                saved[-1]["points"] = [[round(float(goal[i]), 2), round(float(score[i]), 2)] for i in pick]
    json.dump(saved, open("vectors/target_fit.json", "w"), default=float)
