"""The losses of train.py once more, with plain loops, for one encoder. Slow, and easy to check."""
import numpy as np


def cross_entropy(scores, right, smoothing=0.0):
    log_p = scores - np.log(np.exp(scores - scores.max()).sum()) - scores.max()
    return -((1 - smoothing) * log_p[right] + smoothing * log_p.mean())


def unit(v):
    return v / np.linalg.norm(v)


def by_names(vectors, signs, columns, bias):
    """Every drawing is judged against the stored column of every past sign."""
    losses = []
    for vector, sign in zip(vectors, signs):
        scores = np.array([vector @ columns[c] + bias[c] for c in range(len(columns))])
        losses.append(cross_entropy(scores, sign))
    return np.mean(losses)


def by_cards(vectors, cards, ways, shots, queries, cosine=False, sharp=10.0, used=None, smoothing=0.0):
    """Card by card: the examples make one mean per sign, the queries are judged against these means."""
    losses, at = [], 0
    if cosine:
        vectors = np.array([unit(v) for v in vectors])
    for _ in range(cards):
        means, asked = [], []
        for n in range(ways):
            pile = vectors[at:at + shots + queries]
            at += shots + queries
            means.append(pile[:used or shots].mean(0))
            asked += [(q, n) for q in pile[shots:]]
        for q, n in asked:
            if cosine:
                scores = np.array([sharp * q @ unit(m) for m in means])
            else:
                scores = np.array([-((q - m) ** 2).sum() for m in means])
            losses.append(cross_entropy(scores, n, smoothing))
    return np.mean(losses)


def by_pairs(vectors, signs, cosine=False, sharp=10.0):
    """Every drawing is asked; all others are examples. The chance of its sign is a sum over that sign's drawings."""
    if cosine:
        vectors = np.array([unit(v) for v in vectors])
    losses = []
    for i in range(len(vectors)):
        weights = np.zeros(len(vectors))
        for j in range(len(vectors)):
            if j != i:
                weights[j] = np.exp(sharp * vectors[i] @ vectors[j] if cosine else -((vectors[i] - vectors[j]) ** 2).sum())
        losses.append(-np.log(weights[signs == signs[i]].sum() / weights.sum()))
    return np.mean(losses)
