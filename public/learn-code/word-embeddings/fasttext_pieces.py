"""FastText idea: a word's vector is the average of the vectors of its letter pieces.

python fasttext_pieces.py --run 0        hide 300 words from training, then build their vectors from pieces
python fasttext_pieces.py --run 0 --all  train on every word, for comparison
"""
import argparse
import json
import os
import time

import numpy as np
import torch
import torch.nn.functional as F
from sklearn.metrics import roc_auc_score

from news_corpus import Corpus, load_news, unit
from skipgram import batches, noise_table, push_and_pull

BUCKETS = 100_000


def pieces(word, shortest=3, longest=6):
    """Every run of 3 to 6 letters, after marking the start and the end of the word."""
    marked = f"<{word}>"
    return [marked[i:i + n] for n in range(shortest, longest + 1)
            for i in range(len(marked) - n + 1) if n < len(marked)]


def bucket(piece):
    """FNV-1a: a fixed rule that turns any text into a row number."""
    h = 2166136261
    for byte in piece.encode():
        h = ((h ^ byte) * 16777619) & 0xFFFFFFFF
    return h % BUCKETS


def train(corpus, seed, dim=100, k=5, epochs=3, rate=0.05):
    rng = np.random.default_rng(seed)
    torch.manual_seed(seed)
    size = len(corpus.words)
    rows = [[i] + [size + bucket(p) for p in pieces(w)] for i, w in enumerate(corpus.words)]
    length = torch.tensor([len(r) for r in rows])                     # rows used by each word
    first = length.cumsum(0) - length
    flat = torch.tensor([r for word_rows in rows for r in word_rows])
    Z = (torch.rand(size + BUCKETS, dim) - 0.5) / dim                 # one row per word, then the buckets
    U = torch.zeros(size, dim)
    table, started = noise_table(corpus), time.time()
    for done, centre, context, owner in batches(corpus, rng, epochs):
        if len(owner) == 0:
            continue
        step = rate * max(1 - done, 1e-4)
        many = length[centre]
        whose = torch.repeat_interleave(torch.arange(len(centre)), many)
        offset = torch.arange(len(whose)) - torch.repeat_interleave(many.cumsum(0) - many, many)
        used = flat[first[centre][whose] + offset]
        average = torch.zeros(len(centre), dim).index_add_(0, whose, F.embedding(used, Z)) / many[:, None]
        slope, _ = push_and_pull(average[owner], U, context, table, k, step)
        total = torch.zeros(len(centre), dim).index_add_(0, owner, slope)
        Z.index_add_(0, used, total[whose], alpha=-step)              # each piece gets the whole slope
    print(f"trained {size:,} words in {time.time() - started:.0f} s")
    W = torch.stack([Z[torch.tensor(r)].mean(0) for r in rows])
    return W.numpy(), U.numpy(), Z.numpy()


def from_pieces(word, Z, size):
    return Z[[size + bucket(p) for p in pieces(word)]].mean(0)


def neighbours_in_text(texts, wanted, corpus, window=5):
    """The words that really stand near each wanted word."""
    found = {w: [] for w in wanted}
    for text in texts:
        for i, word in enumerate(text):
            if word in found:
                near = text[max(0, i - window):i] + text[i + 1:i + 1 + window]
                found[word] += [corpus.id[c] for c in near if c in corpus.id and c not in found]
    return found


def pick_hidden(corpus, run, how_many=300):
    """Words of 5 letters or more, seen 20 to 200 times."""
    usable = [w for w, n in zip(corpus.words, corpus.count) if 20 <= n <= 200 and len(w) >= 5]
    return sorted(np.random.default_rng(100 + run).choice(usable, how_many, replace=False).tolist())


def score(vector, U, real, corpus, rng):
    """Chance that a real neighbour scores above a random word. 0.5 is guessing."""
    keep = np.minimum(1, np.sqrt(1e-4 / corpus.share))
    real = np.array(real)
    real = real[rng.random(len(real)) < keep[real]]
    thinned = corpus.share * keep
    noise = rng.choice(len(U), 5 * len(real), p=thinned / thinned.sum())
    s = U @ vector
    return roc_auc_score(np.r_[np.ones(len(real)), np.zeros(len(noise))], np.r_[s[real], s[noise]])


if __name__ == "__main__":
    ask = argparse.ArgumentParser()
    ask.add_argument("--run", type=int, default=0)
    ask.add_argument("--all", action="store_true")
    chosen = ask.parse_args()
    texts, _ = load_news()
    everything = Corpus(texts)
    draws = [0, 1, 2] if chosen.all else [chosen.run]
    hidden = {r: pick_hidden(everything, r) for r in draws}
    if chosen.all:
        corpus = everything
    else:
        out = set(hidden[chosen.run])
        corpus = Corpus([[w for w in t if w not in out] for t in texts])
    W, U, Z = train(corpus, chosen.run)
    rng = np.random.default_rng(chosen.run)
    result = {}
    for r in draws:
        real = neighbours_in_text(texts, hidden[r], corpus)
        rows = []
        for w in hidden[r]:
            guesses = {"pieces": from_pieces(w, Z, len(corpus.words)), "average word": W.mean(0),
                       "random word": W[rng.integers(len(W))]}
            if chosen.all:
                guesses = {"trained": W[corpus.id[w]]}
            rows.append({g: float(score(v, U, real[w], corpus, rng)) for g, v in guesses.items()})
        result[r] = {"words": hidden[r], "scores": rows}
        for g in rows[0]:
            print(f"hidden set {r}: {g:<13} {np.mean([row[g] for row in rows]):.3f}")
        if not chosen.all:
            print(f"hidden set {r}: pieces beat the average word for "
                  f"{np.mean([row['pieces'] > row['average word'] for row in rows]):.0%} of the words")
    name = f"fasttext-{'all' if chosen.all else 'hidden'}-{chosen.run}"
    os.makedirs("vectors", exist_ok=True)
    np.savez(f"vectors/{name}.npz", W=W, U=U, Z=Z)
    if not chosen.all:
        known = unit(W)
        for r, content in result.items():
            for w, row in zip(content["words"], content["scores"]):
                v = from_pieces(w, Z, len(W))
                cosine = known @ (v / np.linalg.norm(v))
                row["nearest"] = [[corpus.words[i], round(float(cosine[i]), 3)] for i in np.argsort(-cosine)[:5]]
    json.dump(result, open(f"vectors/{name}.json", "w"))
