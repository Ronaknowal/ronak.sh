"""The whole network learns during the season: plain steps, replay, single steps with a pull back.

B seasons run side by side, each with its own copy of the network: q = [W1, b1, W2, b2, head].
Deliveries are equal here (five jars), x has the shape (B, N, 5, D).
"""
from learners import *


def start(p, past, B):
    """B copies of a trained network p. Its outputs are scaled so that past jars, centred, have a mean squared
    length of 16; m is the centre. The last layer starts at 0."""
    one = [a[None].astype(np.float32) for a in p]
    P = see(one, past.reshape(1, -1, D), 0)[1][0]; sc = 4 / np.sqrt(((P - P.mean(0)) ** 2).sum(-1).mean())
    q = [np.repeat(a, B, 0) for a in one]; q[2] = q[2] * sc; q[3] = q[3] * sc
    return q + [np.zeros((B, N, P.shape[1]), np.float32)], (P.mean(0) * sc).astype(np.float32)


def see(q, x, m):
    h = np.maximum(x @ q[0] + q[1][:, None], 0); o = np.maximum(h @ q[2] + q[3][:, None], 0); return h, o, o - m


def slope(q, x, y, m):
    """slope of the mean loss of the jars x (B, n, D) with names y (B, n), for all five blocks"""
    h, o, c = see(q, x, m); e = (softmax(c @ q[4].transpose(0, 2, 1)) - I[y]) / x.shape[1]
    g = (e @ q[4]) * (o > 0); u = (g @ q[2].transpose(0, 2, 1)) * (h > 0)
    return [x.transpose(0, 2, 1) @ u, u.sum(1), h.transpose(0, 2, 1) @ g, g.sum(1), e.transpose(0, 2, 1) @ c]


def move(q, g, a, lo=0):
    """one step of size a (one number, or one for each of the B copies); lo=4 moves the last layer only"""
    if np.ndim(a): a = np.asarray(a, np.float32)
    size = lambda w: a.reshape((-1,) + (1,) * (w.ndim - 1)) if np.ndim(a) else a
    return [w - size(w) * d if i >= lo else w for i, (w, d) in enumerate(zip(q, g))]


def stream(arm, q, m, x, xq, yq, alpha, r, mem=10, rounds=15, pull=1., lo=0):
    """One pass over the ten deliveries. Returns the score table (B, N, N).

    arm "plain":  `rounds` steps on the five jars of the delivery
        "random": `rounds` steps on the delivery and five jars drawn from a memory that is a random sample
                  of all earlier jars (reservoir sampling)
        "even":   `rounds` steps on ten jars dealt evenly from the delivery and the memory
        "single": the same ten jars, but one step for each jar in turn; then the weights are pulled back
                  to where the round began, keeping the share `pull` of the way (pull=1: no pull back)
    Example slopes used for each delivery: plain 5 x rounds, the others 10 x rounds."""
    B, _, K, _ = x.shape; b = np.arange(B)[:, None]; T = np.zeros((B, N, N))
    cnt = np.full((B, N), K); order = jar_order(r, np.ones((B, N, K), np.float32))
    mx = np.zeros((B, mem, D), np.float32); my = np.zeros((B, mem), int); seen = 0
    for t in range(N):
        xt, yt = x[:, t], np.full((B, K), t)
        for _ in range(rounds):
            if arm == "plain" or (arm == "random" and seen == 0): xb, yb = xt, yt
            elif arm == "random":
                j = r.integers(0, min(seen, mem), (B, K)); xb, yb = np.concatenate([xt, mx[b, j]], 1), np.concatenate([yt, my[b, j]], 1)
            else:
                yb, s = deal(r, t, cnt, order, mem, 2 * K); xb = x[b, yb, s]
            if arm == "single":
                q0 = q
                for i in r.permutation(2 * K): q = move(q, slope(q, xb[:, i:i + 1], yb[:, i:i + 1], m), alpha, lo)
                if pull != 1: q = [u + pull * (v - u) for u, v in zip(q0, q)]
            else: q = move(q, slope(q, xb, yb, m), alpha, lo)
        if arm == "random":                                          # a fair sample of all jars so far
            for k in range(K):
                j = np.full(B, seen) if seen < mem else r.integers(0, seen + 1, B); ok = j < mem
                mx[ok, j[ok]] = xt[ok, k]; my[ok, j[ok]] = t; seen += 1
        T[:, t] = row(see(q, xq, m)[2] @ q[4].transpose(0, 2, 1), yq, t)
    return T


def all_at_once(q, m, x, xq, yq, alpha, r, its=600, nb=20, lo=0):
    """Not a stream: all fifty jars are kept and drawn again and again. A reference, not a rival."""
    B, _, K, _ = x.shape; b = np.arange(B)[:, None]; xl = x.reshape(B, N * K, D)
    for i in range(its):
        j = r.integers(0, N * K, (B, nb)); q = move(q, slope(q, xl[b, j], j // K, m), alpha * (1 - i / its), lo)
    return right(see(q, xq, m)[2] @ q[4].transpose(0, 2, 1), yq)
