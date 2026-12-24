"""Skip-gram and CBOW with negative sampling, trained on the news texts.

python skipgram.py --seed 0            saves vectors/skipgram-0.npz
python skipgram.py --seed 0 --cbow     saves vectors/cbow-0.npz
"""
import argparse
import os
import time

import numpy as np
import torch
import torch.nn.functional as F

from news_corpus import Corpus, load_news

torch.set_num_threads(2)


def batches(corpus, rng, epochs, window=5, threshold=1e-4, size=512):
    """For each batch of centre words: the centres, their neighbours, and whose neighbour each one is."""
    steps = torch.tensor([o for o in range(-window, window + 1) if o])
    keep_chance = np.minimum(1, np.sqrt(threshold / corpus.share))[corpus.token]
    for epoch in range(epochs):
        keep = rng.random(len(corpus.token)) < keep_chance            # thin out frequent words
        token = torch.from_numpy(corpus.token[keep])
        text = torch.from_numpy(corpus.text[keep])
        n = len(token)
        reach = torch.from_numpy(rng.integers(1, window + 1, n))      # each centre looks 1 to 5 words away
        order = torch.from_numpy(rng.permutation(n))
        for start in range(0, n, size):
            centre = order[start:start + size]
            place = centre[:, None] + steps
            inside = (place >= 0) & (place < n) & (steps.abs() <= reach[centre][:, None])
            place = place.clamp(0, n - 1)
            inside &= text[place] == text[centre][:, None]            # never cross into another text
            owner, column = inside.nonzero(as_tuple=True)
            yield (epoch + start / n) / epochs, token[centre], token[place[owner, column]], owner


def noise_table(corpus, power=0.75):
    """Running total of the noise distribution, for quick random draws."""
    p = corpus.share ** power
    return torch.from_numpy(np.cumsum(p / p.sum()))


def push_and_pull(h, U, target, table, k, rate):
    """One negative-sampling step for many pairs. Changes U; returns the slope of the loss for each h."""
    draws = torch.rand(len(target), k, dtype=torch.float64)
    noise = torch.searchsorted(table, draws).clamp_(max=len(U) - 1)
    chosen = torch.cat([target[:, None], noise], 1)                   # column 0 is the real word
    u = F.embedding(chosen, U)
    x = torch.einsum("pcd,pd->pc", u, h)                              # one score per pair
    error = torch.sigmoid(x)
    error[:, 0] -= 1                                                  # sigmoid minus the label
    loss = F.softplus(-x[:, 0]) + F.softplus(x[:, 1:]).sum(1)
    slope = torch.einsum("pc,pcd->pd", error, u)
    change = error[:, :, None] * h[:, None]
    U.index_add_(0, chosen.reshape(-1), change.reshape(-1, U.shape[1]), alpha=-rate)
    return slope, loss


def train(corpus, seed=0, cbow=False, dim=100, k=5, epochs=3, rate=None):
    rng = np.random.default_rng(seed)
    torch.manual_seed(seed)
    first_rate = rate or (0.05 if cbow else 0.025)
    W = (torch.rand(len(corpus.words), dim) - 0.5) / dim              # centre vectors v
    U = torch.zeros(len(corpus.words), dim)                           # context vectors u
    table, started, recent = noise_table(corpus), time.time(), []
    for number, (done, centre, context, owner) in enumerate(batches(corpus, rng, epochs)):
        if len(owner) == 0:
            continue
        step = first_rate * max(1 - done, 1e-4)
        if cbow:                                                      # neighbours predict the centre
            has = owner.unique()
            total = torch.zeros(len(centre), dim).index_add_(0, owner, F.embedding(context, W))
            average = total / torch.bincount(owner, minlength=len(centre)).clamp(min=1)[:, None]
            slope, loss = push_and_pull(average[has], U, centre[has], table, k, step)
            full = torch.zeros(len(centre), dim)
            full[has] = slope
            W.index_add_(0, context, full[owner], alpha=-step)        # every neighbour gets the whole slope
        else:                                                         # the centre predicts each neighbour
            slope, loss = push_and_pull(F.embedding(centre, W)[owner], U, context, table, k, step)
            total = torch.zeros(len(centre), dim).index_add_(0, owner, slope)
            W.index_add_(0, centre, total, alpha=-step)
        recent.append(loss.mean().item())
        if number % 2000 == 1999:
            print(f"{done:4.0%} done, average loss of the last 2,000 batches {np.mean(recent):.3f}", flush=True)
            recent = []
    print(f"finished in {time.time() - started:.0f} s")
    return W.numpy(), U.numpy()


if __name__ == "__main__":
    ask = argparse.ArgumentParser()
    ask.add_argument("--seed", type=int, default=0)
    ask.add_argument("--cbow", action="store_true")
    chosen = ask.parse_args()
    name = f"{'cbow' if chosen.cbow else 'skipgram'}-{chosen.seed}"
    corpus = Corpus(load_news()[0])
    W, U = train(corpus, chosen.seed, chosen.cbow)
    os.makedirs("vectors", exist_ok=True)
    np.savez(f"vectors/{name}.npz", W=W, U=U)
    print("saved", name, "with", f"{len(W):,}", "words and", W.shape[1], "numbers each")
