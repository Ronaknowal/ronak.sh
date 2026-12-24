"""Trains a small network without labels: two changed views of a picture must agree.
python agree.py plain 0      views differ by a small move, brightness and noise
python agree.py colour 0     ... and every view gets its colours turned by a random angle
python agree.py mirror 0     ... and every view is mirrored half the time
python agree.py untrained 0  the same starting network, no training
The last number is the seed. NumPy only. The features go to features/<change list>-<seed>.npz.
python agree.py colour 0 4   the same with 4 processor threads instead of 2. Rounding differs, and so can the result."""
import os
import sys
from pathlib import Path
THREADS = sys.argv[3] if len(sys.argv) > 3 else "2"
if __name__ == "__main__":                              # has to happen before NumPy is loaded
    for name in ("OPENBLAS_NUM_THREADS", "OMP_NUM_THREADS", "MKL_NUM_THREADS"):
        os.environ[name] = THREADS
import numpy as np
from fruit import draw, SIZE

PICTURES, BATCH, STEPS, RATE, TEMPERATURE = 4000, 128, 1000, 1e-3, .2
LABELLED, TEST = (1000, 300), (2000, 301)       # how many pictures, and their seed


def start(seed):
    r = np.random.default_rng(seed)
    layer = lambda a, b: [r.normal(0, (2 / a)**.5, (a, b)).astype("f4"), np.zeros(b, "f4")]
    return layer(3 * SIZE * SIZE, 64) + layer(64, 32) + layer(32, 16)


def encode(P, x):
    """Input, middle layer, and the 32 features before the head."""
    a = x.reshape(len(x), -1) - .5
    b = np.maximum(a @ P[0] + P[1], 0)
    return a, b, np.maximum(b @ P[2] + P[3], 0)


def turn_colours(x, angle):
    """Turns the colour of every pixel about the grey axis. Angle: one per picture, in radians."""
    c, s = np.cos(angle), np.sin(angle) / 3**.5
    a = (1 - c) / 3
    M = np.stack([c + a, a - s, a + s, a + s, c + a, a - s, a - s, a + s, c + a], 1).reshape(-1, 3, 3)
    return np.einsum("nij,njhw->nihw", M, x)


def view(x, changes, r):
    """One changed copy of every picture."""
    n, along = len(x), np.arange(SIZE)
    i, j = (np.clip(along + r.integers(-2, 3, (n, 1)), 0, SIZE - 1) for _ in range(2))
    if changes == "mirror":
        j = np.where(r.random((n, 1)) < .5, j[:, ::-1], j)
    x = x[np.arange(n)[:, None, None, None], np.arange(3)[None, :, None, None], i[:, None, :, None], j[:, None, None, :]]
    if changes == "colour":
        x = turn_colours(x, r.uniform(0, 2 * np.pi, n))
    return (x * r.uniform(.85, 1.15, (n, 1, 1, 1)) + r.normal(0, .03, x.shape)).astype("f4")


def step(P, one, two):
    """The loss of a batch, and its gradient for every weight, written out."""
    a, b, h = encode(P, np.concatenate([one, two]))
    o = h @ P[4] + P[5]
    length = np.linalg.norm(o, axis=1, keepdims=True) + 1e-8
    z, n = o / length, len(o)
    S = z @ z.T / TEMPERATURE
    np.fill_diagonal(S, -1e9)                               # a view is not its own candidate
    p = np.exp(S - S.max(1, keepdims=True))
    p /= p.sum(1, keepdims=True)
    partner = np.arange(n), np.roll(np.arange(n), n // 2)   # the other view of the same picture
    loss = -np.log(p[partner] + 1e-12).mean()
    p[partner] -= 1
    G = (p + p.T) @ z / TEMPERATURE / n
    go = (G - z * (G * z).sum(1, keepdims=True)) / length
    gh = (go @ P[4].T) * (h > 0)
    gb = (gh @ P[2].T) * (b > 0)
    return loss, [a.T @ gb, gb.sum(0), b.T @ gh, gh.sum(0), h.T @ go, go.sum(0)]


def train(changes, seed):
    P, r, losses = start(seed), np.random.default_rng(1000 + seed), []
    if changes == "untrained":
        return P, losses
    X = draw(PICTURES, 100)[0]                              # the labels are drawn too, and thrown away here
    m, v = [0 * p for p in P], [0 * p for p in P]
    for k in range(1, STEPS + 1):
        x = X[r.integers(0, PICTURES, BATCH)]
        loss, gradient = step(P, view(x, changes, r), view(x, changes, r))
        losses.append(loss)
        for i, g in enumerate(gradient):                    # Adam
            m[i], v[i] = .9 * m[i] + .1 * g, .999 * v[i] + .001 * g**2
            P[i] = (P[i] - RATE * (m[i] / (1 - .9**k)) / (np.sqrt(v[i] / (1 - .999**k)) + 1e-8)).astype("f4")
    return P, losses


if __name__ == "__main__":
    changes, seed = sys.argv[1], int(sys.argv[2])
    if changes not in ("plain", "colour", "mirror", "untrained"):
        sys.exit(__doc__)
    P, losses = train(changes, seed)
    out = {"loss": np.array(losses)}
    for name, rows in (("labelled", LABELLED), ("test", TEST)):
        h = encode(P, draw(*rows)[0])[2]
        out[name], out[name + "_head"] = h, h @ P[4] + P[5]
    Path("features").mkdir(exist_ok=True)
    np.savez(f"features/{changes}-{seed}" + ("" if THREADS == "2" else f"-threads{THREADS}") + ".npz", **out)
    print(f"{changes:9} seed {seed}" + ("" if THREADS == "2" else f"   threads {THREADS}") + (f"   loss at step 1: {losses[0]:.2f}   mean of the last 100 steps: {np.mean(losses[-100:]):.2f}" if losses else "   not trained"))
