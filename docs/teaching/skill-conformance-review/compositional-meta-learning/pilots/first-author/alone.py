"""One network per production, trained on that production's seen squares only. Input: which piece before, which after (8 zeros and ones)."""
import numpy as np
X = np.array([[float(i == r) for r in range(4)] + [float(j == c) for c in range(4)] for i in range(4) for j in range(4)])
def fit(y, mask, seed, decay, width=64, steps=400, rate=.01):
    rng = np.random.default_rng([seed, 8]); n = len(y); t = (y.reshape(n, 16) - 10) / 4; m = mask.reshape(n, 16); k = m.sum(1, keepdims=True)
    P = [rng.normal(size=(n, 8, width)) * .5, np.zeros((n, 1, width)), rng.normal(size=(n, width, 1)) / np.sqrt(width), np.zeros((n, 1, 1))]
    A, B = [np.zeros_like(p) for p in P], [np.zeros_like(p) for p in P]
    for s in range(1, steps + 1):
        z = X @ P[0] + P[1]; h = np.maximum(z, 0); g = (((h @ P[2] + P[3])[..., 0] - t) * m * 2 / k)[..., None]
        b = (g * P[2].transpose(0, 2, 1)) * (z > 0)
        G = [X.T @ b + decay * P[0], b.sum(1, keepdims=True), h.transpose(0, 2, 1) @ g + decay * P[2], g.sum(1, keepdims=True)]
        for p, a, q, d in zip(P, A, B, G):
            a += .1 * (d - a); q += .001 * (d * d - q); p -= rate * (a / (1 - .9 ** s)) / (np.sqrt(q / (1 - .999 ** s)) + 1e-8)
    return (np.maximum(X @ P[0] + P[1], 0) @ P[2] + P[3])[..., 0].reshape(n, 4, 4) * 4 + 10
