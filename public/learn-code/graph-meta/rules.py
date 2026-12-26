"""Rules that name the unnamed things of one card.

X [cards, classes, named, numbers]   the named examples
Q [cards, unnamed, numbers]          the unnamed things
Every rule returns scores [cards, unnamed, classes]; the largest score is the answer.
"""
import itertools
import numpy as np


def gaps(a, b):
    """Squared distances between all rows of a and all rows of b."""
    return np.maximum((a ** 2).sum(-1)[..., None] + (b ** 2).sum(-1)[..., None, :] - 2 * a @ np.swapaxes(b, -1, -2), 0)


def shares(s):
    """Softmax over the last axis."""
    e = np.exp(s - s.max(-1, keepdims=True))
    return e / e.sum(-1, keepdims=True)


def right(scores, truth):
    """Share of right answers on each card."""
    return (scores.argmax(-1) == truth).mean(-1)


# --- rules that read one unnamed thing at a time ---
def average(X, Q):
    return -gaps(Q, X.mean(2))


def vote(X, Q, tau):
    T, N, K, d = X.shape
    return shares(-gaps(Q, X.reshape(T, N * K, d)) / tau).reshape(T, -1, N, K).sum(-1)


# --- rules that read all unnamed things together ---
def renewed(X, Q, tau, weight, rounds=10, equal=False, others=None):
    """Class averages, computed again and again with the unnamed things (soft k-means).
    weight: how much an unnamed thing counts beside a named one.
    equal:  told that every class has the same number of unnamed things.
    others: unnamed things to learn from, instead of the questions themselves."""
    U = Q if others is None else others
    named = X.sum(2)
    centre = named / X.shape[2]
    for _ in range(rounds):
        r = shares(-gaps(U, centre) / tau)
        if equal:
            r = level(r)
        centre = (named + weight * np.swapaxes(r, -1, -2) @ U) / (X.shape[2] + weight * r.sum(-2)[..., None])
    s = -gaps(Q, centre) / tau
    return level(shares(s)) if equal else s


def counted(X, Q, tau, extra, rounds=10):
    """renewed, and the share of every class is counted along. extra: imagined things of each class."""
    N, K = X.shape[1:3]
    named = X.sum(2)
    centre, part = named / K, np.full((len(X), 1, N), 1 / N, X.dtype)
    for _ in range(rounds):
        r = shares(-gaps(Q, centre) / tau + np.log(part))
        n = r.sum(1)
        part = ((n + extra) / (n + extra).sum(-1, keepdims=True))[:, None]
        centre = (named + np.swapaxes(r, -1, -2) @ Q) / (K + n[..., None])
    return -gaps(Q, centre) / tau + np.log(part)


def spreading(X, Q, tau, alpha, near):
    """Label spreading: only names travel, along links to the nearest things; no training.
    F = (I - alpha S)^-1 Y with S = D^-1/2 W D^-1/2."""
    T, N, K, d = X.shape
    n = N * K
    A = np.concatenate([X.reshape(T, n, d), Q], 1)
    m = A.shape[1]
    g = gaps(A, A).astype(float)
    g[:, np.arange(m), np.arange(m)] = np.inf
    near = min(near, m - 1)
    cut = np.partition(g, near - 1, -1)[..., near - 1][..., None]
    W = np.where(g <= cut, np.exp(-g / tau), 0)
    W = np.maximum(W, np.swapaxes(W, 1, 2))
    root = 1 / np.sqrt(np.maximum(W.sum(-1), 1e-30))
    S = W * root[..., None] * root[:, None]
    Y = np.zeros((T, m, N))
    Y[:, np.arange(n), np.repeat(np.arange(N), K)] = 1
    return np.linalg.solve(np.eye(m) - alpha * S, Y)[:, n:]


# --- the promise "equally many of each class" ---
def level(r, rounds=20):
    """Scale the shares until every class has the same total (Sinkhorn's scaling)."""
    r = r + 1e-30
    M, N = r.shape[-2:]
    for _ in range(rounds):
        r = r * (M / N / r.sum(-2, keepdims=True))
        r = r / r.sum(-1, keepdims=True)
    return r


def equal_totals_only(X, Q, tau):
    """The plain averages stay as they are. Only the totals of the scores are made equal."""
    return level(shares(-gaps(Q, X.mean(2)) / tau))


def one_to_one(X, Q):
    """One unnamed thing of each class: try every way of handing out the names, take the best."""
    N = X.shape[1]
    g = gaps(Q, X.mean(2))
    orders = np.array(list(itertools.permutations(range(N))))
    best = orders[g[:, np.arange(N), orders].sum(-1).argmin(1)]
    return np.eye(N)[best]


# --- a statistic of the batch ---
def batch_centred(X, Q):
    """Take the average of the questions from the questions, that of the named from the named."""
    N, d = X.shape[1], X.shape[-1]
    return average(X - X.reshape(len(X), -1, d).mean(1)[:, None, None], Q - Q.mean(1, keepdims=True))
