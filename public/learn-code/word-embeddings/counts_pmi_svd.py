"""From counts to short word vectors without any training by gradient steps."""
import os
import sys

import numpy as np
import scipy.sparse as sp
from scipy.sparse.linalg import svds

from glove import count_pairs
from news_corpus import Corpus, load_news, unit

SENTENCES = """we drink hot tea at breakfast
we drink hot coffee at work
they drink cold tea at lunch
they drink cold coffee at lunch
we drive the red car to work
they drive the red van to lunch
we wash the old car at work"""


def surprise(X, power=1.0):
    """PMI of every non-empty cell, in nats. power < 1 makes rare context words look less rare."""
    X = X.tocoo()
    row_total = np.asarray(X.sum(1)).ravel()
    context = np.asarray(X.sum(0)).ravel() ** power
    context = context / context.sum()
    pmi = np.log(X.data / (row_total[X.row] * context[X.col]))
    return sp.csr_matrix((pmi, (X.row, X.col)), X.shape)


def short_vectors(X, dim=100, power=0.75):
    """Keep the positive surprises, then squeeze the wide table to dim columns with an SVD."""
    P = surprise(X, power)
    P.data = np.maximum(P.data, 0)
    P.eliminate_zeros()
    left, strength, _ = svds(P.astype(np.float32), dim, random_state=0)
    return left * np.sqrt(strength)


def nearest(vectors, corpus, word, how_many=5):
    cosine = vectors @ vectors[corpus.id[word]]
    order = np.argsort(-cosine)[1:how_many + 1]
    return " ".join(corpus.words[i] for i in order)


if __name__ == "__main__":
    small = Corpus([line.split() for line in SENTENCES.split("\n")], min_count=1)
    X = count_pairs(small, window=2, by_distance=False)
    table, pmi = X.toarray(), surprise(X).toarray()
    print(f"seven sentences: {len(small.words)} words, {table.sum():.0f} counts")
    rows = unit(table)
    for a, b in (("tea", "coffee"), ("car", "van"), ("tea", "car")):
        i, j = small.id[a], small.id[b]
        print(f"{a:>4} and {b:<6} stand together {table[i, j]:.0f} times, cosine of their rows {rows[i] @ rows[j]:.3f}")
    for c in ("at", "hot"):
        print(f"surprise of (tea, {c}) = {pmi[small.id['tea'], small.id[c]]:.3f} nats")

    corpus = Corpus(load_news()[0])
    os.makedirs("vectors", exist_ok=True)
    for window in (1, 5, 10):
        X = count_pairs(corpus, window, by_distance=False)
        W = short_vectors(X)
        np.savez(f"vectors/svd-w{window}.npz", W=W)
        print(f"\nnews texts, window {window}: {X.nnz:,} non-empty cells, {X.nnz / X.shape[0] ** 2:.1%} of the table")
        for word in "baghdad microsoft football".split():
            print(f"{word:>10}: {nearest(unit(W), corpus, word)}")
        sys.stdout.flush()
