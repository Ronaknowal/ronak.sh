"""GloVe: fit the logarithms of the counts with dot products and two biases.

python glove.py --seed 0            saves vectors/glove-0.npz
"""
import argparse
import os
import time

import numpy as np
import scipy.sparse as sp
import torch
import torch.nn.functional as F

from news_corpus import Corpus, load_news

torch.set_num_threads(2)


def count_pairs(corpus, window=5, by_distance=True):
    """X[w, c]: how often c stands within the window of w. A word d places away can count 1/d."""
    size = len(corpus.words)
    X = sp.csr_matrix((size, size), dtype=np.float32)
    for d in range(1, window + 1):
        same = corpus.text[d:] == corpus.text[:-d]
        left, right = corpus.token[:-d][same], corpus.token[d:][same]
        weight = np.full(len(left), 1 / d if by_distance else 1, dtype=np.float32)
        half = sp.coo_matrix((weight, (left, right)), (size, size)).tocsr()
        X = X + half + half.T
    return X.tocsr()


def train(X, seed=0, dim=100, epochs=12, rate=0.05, x_max=100, alpha=0.75, size=8192):
    """AdaGrad on the non-empty cells only. The last column of each table holds the biases."""
    torch.manual_seed(seed)
    X = X.tocoo()
    row, column = torch.from_numpy(X.row).long(), torch.from_numpy(X.col).long()
    count = torch.from_numpy(X.data)
    weight, goal = (count / x_max).clamp(max=1) ** alpha, count.log()
    tables = [(torch.rand(X.shape[0], dim + 1) - 0.5) / dim for _ in range(2)]
    squares = [torch.ones(X.shape[0], dim + 1) for _ in range(2)]
    started = time.time()
    for epoch in range(epochs):
        total = 0.0
        for cells in torch.randperm(len(count)).split(size):
            ids = row[cells], column[cells]
            w, c = F.embedding(ids[0], tables[0]), F.embedding(ids[1], tables[1])
            miss = (w[:, :-1] * c[:, :-1]).sum(1) + w[:, -1] + c[:, -1] - goal[cells]
            pull = weight[cells] * miss
            total += (pull * miss).sum().item()
            slopes = pull[:, None] * c, pull[:, None] * w
            for side in range(2):
                slopes[side][:, -1] = pull                            # a bias has input 1
                past = F.embedding(ids[side], squares[side]).sqrt()
                tables[side].index_add_(0, ids[side], slopes[side] / past, alpha=-rate)
                squares[side].index_add_(0, ids[side], slopes[side] ** 2)
        print(f"pass {epoch + 1:2d}  average weighted squared error {total / len(count):.4f}", flush=True)
    print(f"finished in {time.time() - started:.0f} s")
    return tables[0].numpy(), tables[1].numpy()


if __name__ == "__main__":
    ask = argparse.ArgumentParser()
    ask.add_argument("--seed", type=int, default=0)
    seed = ask.parse_args().seed
    corpus = Corpus(load_news()[0])
    X = count_pairs(corpus)
    print("non-empty cells:", f"{X.nnz:,}", f"({X.nnz / X.shape[0] ** 2:.1%} of the table)")
    print("filled cells with a count of 100 or more:", f"{(X.data >= 100).mean():.2%}")
    W, U = train(X, seed)
    os.makedirs("vectors", exist_ok=True)
    np.savez(f"vectors/glove-{seed}.npz", W=W[:, :-1], U=U[:, :-1], b=W[:, -1], c=U[:, -1])
