"""Deals cards from a table of described drawings: table [signs, 20 drawings, numbers]."""
import numpy as np


def deal(table, part, rng, N, K, counts):
    """counts [cards, N]: unnamed drawings of every class; each card has the same number in all.
    Returns named X, unnamed Q, true names, and the signs on each card."""
    T, most, M = len(counts), counts.max(), counts.sum(1)[0]
    signs = part[np.argsort(rng.random((T, len(part))), 1)[:, :N]]
    who = np.argsort(rng.random((T, N, 20)), 2)
    X = table[signs[..., None], who[..., :K]]
    drawn = table[signs[..., None], who[..., K:K + most]]
    keep = np.arange(most) < counts[..., None]
    truth = np.broadcast_to(np.arange(N)[None, :, None], keep.shape)[keep].reshape(T, M)
    return X, drawn[keep].reshape(T, M, -1), truth, signs


def same_of_each(T, N, each):
    return np.full((T, N), each)


def uneven(rng, T, N, M, a, most):
    """M things in all; the mixture is drawn from a Dirichlet distribution. Small a: very uneven."""
    out = []
    while len(out) < T:
        c = rng.multinomial(M, rng.dirichlet(np.full(N, a)))
        if c.max() <= most:
            out.append(c)
    return np.array(out)


def one_kind(rng, T, N, M):
    c = np.zeros((T, N), int)
    c[np.arange(T), rng.integers(N, size=T)] = M
    return c


def strangers(table, part, rng, signs, M):
    """M drawings of signs that are not on the card."""
    T = len(signs)
    key = rng.random((T, len(part)))
    key[(part[None, :, None] == signs[:, None]).any(-1)] = 2
    other = part[np.argsort(key, 1)]
    return table[other[:, np.arange(M) % 40], rng.integers(20, size=(T, M))]
