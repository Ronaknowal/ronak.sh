"""Readers in closed form: counted word tables, ridge on the written words, and three measures of likeness.

Counted tables
  own bags only            counted from the new shop's sorted bags, with smoothing
  started from the past    the same counts, begun from a past table worth n_0 words per destination
  self-labelled            started from the past, then the new shop's UNSORTED notes are given soft
                           destinations by the table itself and counted in; repeated a few rounds
Ridge on words (one number per written word and destination, no narrow middle)
  own bags only / all past books pooled / one past shop, each refitted on the new shop's bags with a pull
Measures of likeness between two shops
  shared writing           overlap of word frequencies of unsorted notes
  agreement                shared writing, counted only where both send a word to the same destination (needs sorted bags)
  standing together        which words stand in the same note (no destination used)

NumPy only, one thread.
"""
import os
for _name in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS", "MKL_NUM_THREADS", "NUMEXPR_NUM_THREADS"):
    os.environ.setdefault(_name, "1")
import numpy as np
import shops

C, V = shops.C, shops.V


def norm(table):
    return table / table.sum(1, keepdims=True)


def counts_by_destination(counts, dest):
    out = np.zeros((C, V))
    for c in range(C):
        out[c] = counts[dest == c].sum(0)
    return out


def counted_table(own, smoothing, prior=None, n0=0.0, notes=None, weight=1.0, rounds=5):
    """own: (C, V) word counts of the new shop's sorted bags (zeros if it has none).
    prior: (C, V) counts of past books, or None. n0: words per destination the past is worth.
    notes: (n, V) unsorted notes of the new shop, or None. Returns the table, rows sum to 1."""
    base = own + float(smoothing)
    if prior is not None and n0 > 0:
        base = base + n0 * norm(prior)
    table = norm(base)
    if notes is not None and len(notes):
        for _ in range(rounds):
            s = notes @ np.log(table).T
            r = np.exp(s - s.max(1, keepdims=True))
            r /= r.sum(1, keepdims=True)                 # soft destinations of the unsorted notes
            table = norm(base + weight * (r.T @ notes))
    return table


def table_accuracy(table, exam):
    counts, dest = exam
    return float(((counts @ np.log(table).T).argmax(1) == dest).mean())


# ---------------------------------------------------------------- ridge on words
def with_one(counts):
    return np.concatenate([shops.frequencies(counts), np.ones((len(counts), 1))], 1)


def one_hot(dest):
    return np.eye(C)[dest]


def ridge_from_books(books, strength):
    """Ridge fit of one-hot destinations on word shares over the given books: (V + 1) x C numbers."""
    ZZ = np.zeros((V + 1, V + 1))
    ZY = np.zeros((V + 1, C))
    for counts, dest in books:
        Z = with_one(counts)
        ZZ += Z.T @ Z
        ZY += Z.T @ one_hot(dest)
    return np.linalg.solve(ZZ + strength * np.eye(V + 1), ZY)


def ridge_refit(W0, support, pull):
    """Refit on the new shop's K bags, pulled towards W0 (W0 = zeros: own bags only). K x K solve."""
    counts, dest = support
    if len(dest) == 0:
        return W0
    Z = with_one(counts)
    return W0 + Z.T @ np.linalg.solve(Z @ Z.T + pull * np.eye(len(dest)), one_hot(dest) - Z @ W0)


def ridge_accuracy(W, exam_Z, exam_dest):
    return float(((exam_Z @ W).argmax(1) == exam_dest).mean())


# ---------------------------------------------------------------- measures of likeness
def shared_writing(freq_a, freq_b):
    """freq_*: mean word frequencies of unsorted notes of the two shops."""
    return float(np.minimum(freq_a, freq_b).sum())


def together(counts):
    """How often two different written words stand in the same note, as shares that sum to 1."""
    present = (counts > 0).astype(float)
    T = present.T @ present
    np.fill_diagonal(T, 0.0)
    return T / max(T.sum(), 1e-12)


def standing_together(together_a, together_b):
    """Overlap of the two tables of 'which words stand in one note' (0 to 1). No destination is used."""
    return float(np.minimum(together_a, together_b).sum())
