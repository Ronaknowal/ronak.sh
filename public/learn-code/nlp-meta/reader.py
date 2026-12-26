"""The reader: a shared way of describing a note, and a per-shop last layer solved from a few bags.

describe(E, f) = [f @ E, 1]              the shared part ("the reader"), d + 1 numbers per note
pulled_layer   = ridge fit of the one-hot destinations on those numbers, pulled towards a stored layer
Plans
  one answer   one last layer for every past shop
  layer each   a shared layer plus a correction for each past shop (its own decay)
  practise     inside the training: solve the layer on K bags of a shop, judge it on other bags
  one shop     trained on a single past shop
  no reader    no shared part at all: ridge straight on the written words

NumPy only, one thread. Slopes are written by hand and tested against finite differences.
"""
import os
for _name in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS", "MKL_NUM_THREADS", "NUMEXPR_NUM_THREADS"):
    os.environ.setdefault(_name, "1")
import numpy as np
import shops

C = shops.C
PLANS = ("one answer", "layer each", "practise", "one shop")


def describe(E, f):
    """Rows of notes -> rows of [d numbers, 1]."""
    return np.concatenate([f @ E, np.ones((len(f), 1))], 1)


def one_hot(dest):
    Y = np.zeros((len(dest), C))
    Y[np.arange(len(dest)), dest] = 1.0
    return Y


def pulled_layer(Zs, Ys, bar, pull):
    """Ridge fit pulled towards `bar`. Returns the layer and the two matrices used again for the slopes."""
    A = Zs.T @ Zs + pull * np.eye(Zs.shape[1])
    B = Zs.T @ Ys + pull * bar
    return np.linalg.solve(A, B), A, B


def plain_loss(Z, Y, layer):
    """Mean squared error over notes and destinations, and its slope at Z and at the layer."""
    e = Z @ layer - Y
    g = 2 * e / e.size
    return float((e ** 2).mean()), g @ layer.T, Z.T @ g


def practise_loss(Zs, Ys, Zq, Yq, bar, pull):
    """Solve the layer on the support bags, judge it on the query bags; slopes carried back through the solve."""
    layer, A, _ = pulled_layer(Zs, Ys, bar, pull)
    e = Zq @ layer - Yq
    g = 2 * e / e.size
    G = Zq.T @ g                                   # slope at the adapted layer
    P = np.linalg.solve(A, G)
    at_Zq = g @ layer.T
    at_Zs = -Zs @ (P @ layer.T + layer @ P.T) + Ys @ P.T
    for_bar = pull * P
    for_log_pull = pull * (-np.trace(P @ layer.T) + float((P * bar).sum()))
    return float((e ** 2).mean()), at_Zs, at_Zq, for_bar, for_log_pull


class Adam:
    """Adam over a list of arrays; `decay` pulls the named arrays towards zero."""

    def __init__(self, arrays, decayed):
        self.a, self.decayed = arrays, decayed
        self.m = [np.zeros_like(q) for q in arrays]
        self.v = [np.zeros_like(q) for q in arrays]
        self.t = 0

    def step(self, slopes, rate, decay):
        self.t += 1
        scale = rate * np.sqrt(1 - .999 ** self.t) / (1 - .9 ** self.t)
        for i, (q, g) in enumerate(zip(self.a, slopes)):
            self.m[i] += .1 * (g - self.m[i])
            self.v[i] += .001 * (g * g - self.v[i])
            if self.decayed[i] and decay[self.decayed[i]]:
                q *= 1 - rate * decay[self.decayed[i]]
            q -= scale * self.m[i] / (np.sqrt(self.v[i]) + 1e-8)
