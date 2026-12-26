"""Invented cards and practising on them.

A card here has N pretend classes with one example each and one question each (N-way, 1 shot, 1 question).
The description is one linear map A (20 readings -> k numbers); a question goes to the nearest example.
Several learners can practise side by side (first axis r): that only saves time, they never see each other.
"""
import numpy as np


# ---- three ways to deal a card from a pile without names -------------------------------------------

def deal_by_groups(r, x, y, N=5, M=16):
    """CACTUs: the groups y are the pretend classes. Draw N groups, then two pieces from each."""
    n = np.bincount(y); ok = np.flatnonzero(n >= 2)          # a group needs two pieces
    order = np.argsort(y, kind="stable"); first = np.concatenate([[0], np.cumsum(n)[:-1]])
    N = min(N, len(ok))
    def deal():
        c = ok[np.argsort(r.random((M, len(ok))), 1)[:, :N]]                     # N different groups a card
        a = (r.random(c.shape) * n[c]).astype(int)                               # a piece of each group
        b = (a + 1 + (r.random(c.shape) * (n[c] - 1)).astype(int)) % n[c]        # another piece of it
        return x[order[first[c] + a]], x[order[first[c] + b]]                    # examples, questions
    deal.usable = len(ok)
    return deal


def deal_by_copies(r, x, change, N=5, M=16):
    """UMTRA: every piece is its own pretend class. Draw N pieces; the question is a changed copy."""
    def deal():
        i = r.integers(len(x), size=(M, N))
        return x[i], change(r, x[i])                                             # examples, questions
    return deal


def side_by_side(deals):
    """Cards for several learners at once: [r, M, N, D]."""
    def deal():
        pairs = [d() for d in deals]
        return np.stack([p[0] for p in pairs]), np.stack([p[1] for p in pairs])
    return deal


# ---- one step of practice, the same for every way of dealing ----------------------------------------

def loss_and_gradient(A, s, q):
    """A [r, D, k]; examples s and questions q [r, M, N, D]. Loss: cross-entropy of "question i belongs to example i"."""
    R, M, N, Dx = s.shape
    zs = (s.reshape(R, M * N, Dx) @ A).reshape(R, M, N, -1)
    zq = (q.reshape(R, M * N, Dx) @ A).reshape(R, M, N, -1)
    d = (zq ** 2).sum(-1)[..., None] - 2 * zq @ zs.swapaxes(-1, -2) + (zs ** 2).sum(-1)[..., None, :]
    l = -d; l = l - l.max(-1, keepdims=True)
    p = np.exp(l); p /= p.sum(-1, keepdims=True)                                 # p[i, j]: question i said "example j"
    loss = -np.log(np.diagonal(p, axis1=-2, axis2=-1)).mean((1, 2))
    w = (np.eye(N) - p) / (M * N)                                                # d loss / d distance
    gq = w.sum(-1)[..., None] * zq - w @ zs
    gs = w.sum(-2)[..., None] * zs - w.swapaxes(-1, -2) @ zq
    g = 2 * (q.reshape(R, M * N, Dx).swapaxes(1, 2) @ gq.reshape(R, M * N, -1)
             + s.reshape(R, M * N, Dx).swapaxes(1, 2) @ gs.reshape(R, M * N, -1))
    return loss, g


def practise(A, deal, steps, rates, constant=False, marks=()):
    """Adam on invented cards. A [r, D, k], rates [r]. Warm-up over 100 steps, then a cosine to zero
    (constant=True: stays at the rate, for curves read along the way). Returns A, and copies at `marks`."""
    A = A.copy(); m = np.zeros_like(A); v = np.zeros_like(A); out = {}
    rates = np.asarray(rates, float)[:, None, None]
    for t in range(1, steps + 1):
        s, q = deal()
        _, g = loss_and_gradient(A, s, q)
        size = min(1, t / 100) * (1 if constant else .5 + .5 * np.cos(np.pi * t / steps))
        m += .1 * (g - m); v += .001 * (g * g - v)
        A -= rates * size * (m / (1 - .9 ** t)) / (np.sqrt(v / (1 - .999 ** t)) + 1e-8)
        if t in marks:
            out[t] = A.copy()
    return (A, out) if marks else A
