"""Ways of learning from a season while the way of seeing stays fixed.

Every learner gets the jars as its way of seeing shows them: F (B, N, K, d) with mask (B, N, K), and the exam jars
Fq (B, N*Q, d). Delivery t is F[:, t]; its name is t. A learner returns scores (B, N*Q, N): the name with the
largest score is the answer. With table=True it returns the score table (B, N, N) instead: row t is the share
right for every name after delivery t, answered among the names heard so far.
"""
from honey import *


def right(scores, yq):
    """share right in December for each season (B,)"""
    return (scores.argmax(2) == yq).mean(1)


def row(scores, yq, t):
    """one row of the score table: after delivery t, among the names 0..t; share right for each name (B, N)"""
    ok = scores[:, :, :t + 1].argmax(2) == yq
    return ok.reshape(len(ok), N, -1).mean(2)


def december(T):
    """share right at the end, right after learning, and the change between the two (each (B,))"""
    d = np.diagonal(T, axis1=1, axis2=2); return T[:, -1].mean(1), d.mean(1), (T[:, -1] - d)[:, :-1].mean(1)


# ---------------------------------------------------------------- steps on a last layer

def steps(F, mask, Fq, yq, alpha, weighted=False, table=False):
    """Plain steps, one jar at a time, one pass. weighted: the step is divided by the number of jars in the delivery."""
    B, _, K, d = F.shape; W = np.zeros((B, N, d), np.float32); T = np.zeros((B, N, N))
    a = alpha * mask / (mask.sum(2, keepdims=True) if weighted else 1)
    for t in range(N):
        for k in range(K):
            f = F[:, t, k]; e = softmax((W @ f[:, :, None])[:, :, 0]) - I[t]
            W = W - a[:, t, k, None, None] * e[:, :, None] * f[:, None, :]
        if table: T[:, t] = row(Fq @ W.transpose(0, 2, 1), yq, t)
    return T if table else Fq @ W.transpose(0, 2, 1)


def deal(r, t, cnt, order, mem, nb):
    """A batch of nb jars at delivery t, dealt evenly: every name heard so far is equally likely.
    The memory of mem jars is shared equally among the earlier names. Returns names (B, nb) and places (B, nb)."""
    B = len(cnt); b = np.arange(B)[:, None]
    c = r.integers(0, t + 1, (B, nb)); c[:, 0] = t
    have = np.where(c == t, cnt[b, c], np.minimum(cnt[b, c], max(1, mem // max(t, 1))))
    return c, order[b, c, (r.random((B, nb)) * have).astype(int)]


def jar_order(r, mask):
    """for every delivery, its existing jars in a random order (the order in which they are given up)"""
    return np.argsort(r.random(mask.shape) + 2 * (1 - mask), axis=2)


def replay(F, mask, Fq, yq, alpha, r, mem=10, rounds=15, nb=10):
    """Steps on batches of the delivery and a small memory of old jars, both dealt evenly."""
    B, _, K, d = F.shape; W = np.zeros((B, N, d), np.float32); b = np.arange(B)[:, None]
    cnt = mask.sum(2).astype(int); order = jar_order(r, mask)
    for t in range(N):
        for _ in range(rounds):
            c, s = deal(r, t, cnt, order, mem, nb); f = F[b, c, s]
            e = softmax(f @ W.transpose(0, 2, 1)) - I[c]; W = W - alpha / nb * e.transpose(0, 2, 1) @ f
    return Fq @ W.transpose(0, 2, 1)


def together(F, mask, Fq, yq, alpha, r, its=300, nb=20):
    """Not a stream: every jar of the season is kept and drawn again and again. A reference, not a rival."""
    B, _, K, d = F.shape; W = np.zeros((B, N, d), np.float32); b = np.arange(B)[:, None]
    P = mask.reshape(B, -1) / mask.reshape(B, -1).sum(1, keepdims=True); Fl = F.reshape(B, N * K, d)
    for i in range(its):
        j = (r.random((B, nb, 1)) > np.cumsum(P, 1)[:, None, :]).sum(2).clip(0, N * K - 1); f = Fl[b, j]
        e = softmax(f @ W.transpose(0, 2, 1)) - I[j // K]; W = W - alpha * (1 - i / its) / nb * e.transpose(0, 2, 1) @ f
    return Fq @ W.transpose(0, 2, 1)


# ---------------------------------------------------------------- sums: nothing here depends on the order

def averages(F, mask):
    """one average per name (B, N, d) and the jars' differences from it"""
    c = (F * mask[..., None]).sum(2) / mask.sum(2)[..., None]
    return c, (F - c[:, :, None]) * mask[..., None]


def nearest(c, Fq, heard=None):
    """scores for the nearest average; heard (B, N): 0 for names without any jar"""
    s = 2 * Fq @ c.transpose(0, 2, 1) - (c * c).sum(2)[:, None]
    return s if heard is None else s - 1e9 * (1 - heard[:, None])


def with_spread(c, E, mask, Fq, ridge, past=None, n0=0, upto=N):
    """Nearest average after the readings are evened out by the spread table: the sum of the products of the
    jars' differences from their own average, over the names 0..upto-1. past (d, d) is the same table from
    past honeys, per jar; it enters with the weight of n0 jars."""
    B, _, K, d = E.shape; e = E[:, :upto].reshape(B, -1, d).astype(np.float64); n = mask[:, :upto].sum((1, 2)) - upto
    S = e.transpose(0, 2, 1) @ e
    if n0: S = S + n0 * past
    S = S / np.maximum(n0 + n, 1)[:, None, None]
    S = S + (ridge * np.trace(S, axis1=1, axis2=2) / d + 1e-12)[:, None, None] * np.eye(d)
    G = np.linalg.solve(S, c[:, :upto].transpose(0, 2, 1).astype(np.float64))        # (B, d, upto)
    s = np.full((B, Fq.shape[1], N), -1e9); s[:, :, :upto] = 2 * Fq @ G - np.einsum("bnd,bdn->bn", c[:, :upto], G)[:, None]
    return s


def past_table(P):
    """spread table of past honeys P (honeys, jars, d), per jar"""
    e = (P - P.mean(1, keepdims=True)).reshape(-1, P.shape[2]).astype(np.float64); return e.T @ e / len(e)


def two_averages(F, mask, its=5):
    """Two averages for every name, found inside its delivery: start from the two jars that differ most,
    then give every jar to the nearer average and average again (2-means). Returns (B, N, 2, d)."""
    B, _, K, d = F.shape; b = np.arange(B)[:, None]; n = np.arange(N)[None]
    dist = ((F[:, :, :, None] - F[:, :, None]) ** 2).sum(-1) - 1e9 * (1 - mask[:, :, :, None] * mask[:, :, None])
    far = dist.reshape(B, N, -1).argmax(2); c = np.stack([F[b, n, far // K], F[b, n, far % K]], 2)
    for _ in range(its):
        g = ((F[:, :, :, None] - c[:, :, None]) ** 2).sum(-1).argmin(3)               # (B, N, K): 0 or 1
        for h in (0, 1):
            w = (g == h) * mask; m = w.sum(2)
            new = (F * w[..., None]).sum(2) / np.maximum(m, 1)[..., None]
            c[:, :, h] = np.where(m[..., None] > 0, new, c[:, :, h])
    return c


def nearest_of_two(c2, Fq):
    s = 2 * np.einsum("bqd,bnhd->bqnh", Fq, c2) - (c2 * c2).sum(3)[:, None]; return s.max(3)


def nearest_jar(F, mask, Fq):
    """every jar kept; an exam jar gets the name of the most similar one"""
    B, _, K, d = F.shape; Fl = F.reshape(B, N * K, d)
    s = 2 * Fq @ Fl.transpose(0, 2, 1) - (Fl * Fl).sum(2)[:, None] - 1e9 * (1 - mask.reshape(B, 1, N * K))
    return s.reshape(B, -1, N, K).max(3)


def sum_table(kind, F, mask, Fq, yq, **kw):
    """score table of a sum learner: its sums after delivery t hold the names 0..t and nothing else"""
    c, E = averages(F, mask); T = np.zeros((len(F), N, N))
    for t in range(N):
        s = with_spread(c, E, mask, Fq, upto=t + 1, **kw) if kind == "spread" else nearest(c, Fq)
        T[:, t] = row(s, yq, t)
    return T
