"""Learn a mask from mixtures made by adding clean sounds, then test it on sounds it met and sounds it did not."""
import csv
import sys

import numpy as np

from score import si_sdr
from sounds import back, mix, noise, table, voice
from subtract_noise import ALPHAS, kept, subtraction_mask

LENGTH, STEPS, BATCH = 24000, 912, 256       # 1.5 s per clip; the number of updates is fixed


def make(seed, kind, db=None, echo=False):
    rng = np.random.default_rng(seed)
    s = voice(rng, 1.5)
    other = voice(rng, 1.5, quiet=0) if kind == "voice" else noise(rng, kind, LENGTH)
    db = rng.uniform(-5, 10) if db is None else db
    if echo:                                                 # an invented echo; the target is the voice with it
        h, n = np.zeros(4800), np.arange(4800)
        h[0] = 1
        h += 0.042 * rng.normal(size=4800) * np.exp(-n / 1100) * (n > 80)
        s = np.convolve(s, h)[:LENGTH]
    x, other = mix(s, other, db)
    return s, x, table(x), table(s), table(other)


def inputs(Z, x):
    """Log power of this frame and of the frames 2 and 4 steps earlier, for the clip at mean power 1."""
    F = np.log(np.abs(Z)**2 / (x**2).mean() + 1e-4).T
    F = np.vstack([np.repeat(F[:1], 4, axis=0), F])
    return np.hstack([F[4 - d:len(F) - d] for d in (0, 2, 4)]).astype("f4")


def forward(p, X):
    """Layers with positive outputs, then a value from 0 to 1 for each row of the table."""
    layers = [X]
    for W, b in p[:-1]:
        layers.append(np.maximum(layers[-1] @ W + b, 0))
    return layers, 1 / (1 + np.exp(-(layers[-1] @ p[-1][0] + p[-1][1])))


def train(X, mixed, clean, sizes, seed):
    """Lower the squared difference between mask x mixture magnitude and clean magnitude, with Adam."""
    rng = np.random.default_rng(seed)
    p = [[(rng.normal(size=(a, b)) * (0.01 if b == 201 else a**-0.5)).astype("f4"), np.zeros(b, "f4")]
         for a, b in zip(sizes, sizes[1:])]
    first, second = ([[np.zeros_like(v) for v in layer] for layer in p] for _ in range(2))
    step = 0
    while step < STEPS:
        order = rng.permutation(len(X))
        for i in range(0, len(order) - BATCH + 1, BATCH):
            j, step = order[i:i + BATCH], step + 1
            layers, M = forward(p, X[j])
            slope = 2 * (M * mixed[j] - clean[j]) * mixed[j] * M * (1 - M) / BATCH
            grads = []
            for (W, b), below in zip(reversed(p), reversed(layers)):
                grads.insert(0, (below.T @ slope, slope.sum(0)))
                slope = (slope @ W.T) * (below > 0)
            for layer, g, m, v in zip(p, grads, first, second):
                for q in (0, 1):
                    m[q] += 0.1 * (g[q] - m[q])
                    v[q] += 0.001 * (g[q]**2 - v[q])
                    layer[q] -= 0.001 * (m[q] / (1 - 0.9**step)) / (np.sqrt(v[q] / (1 - 0.999**step)) + 1e-8)
            if step == STEPS:
                break
    return p


def main(save=None):
    kinds = ("white", "low")
    clips = [make(seed, kinds[seed % 2])[:4] for seed in range(80)]
    scale = [(c[1]**2).mean()**-0.5 for c in clips]
    X = np.vstack([inputs(c[2], c[1]) for c in clips])
    mixed = np.vstack([np.abs(c[2]).T * g for c, g in zip(clips, scale)]).astype("f4")
    clean = np.vstack([np.abs(c[3]).T * g for c, g in zip(clips, scale)]).astype("f4")
    mean, spread = X.mean(0), X.std(0) + 1e-3
    X = (X - mean) / spread
    print(f"training: 80 mixtures, {len(X):,} frames, {X.shape[1]} inputs, {STEPS} updates")

    by_clip = np.array([[si_sdr(c[0], back(subtraction_mask(c[2], a) * c[2], LENGTH)) for a in ALPHAS] for c in clips])
    alpha = ALPHAS[int(by_clip.mean(0).argmax())]
    print("alpha for subtraction, chosen on the training mixtures:", alpha,
          "; for each noise alone:", *[ALPHAS[int(by_clip[i::2].mean(0).argmax())] for i in (0, 1)])
    one_filter = ((mixed * clean).sum(0) / (mixed**2).sum(0)).clip(0, 1)[:, None]

    models = {}
    for seed in range(5):
        models["one layer", seed] = train(X, mixed, clean, (603, 201), seed)
        models["network", seed] = train(X, mixed, clean, (603, 128, 128, 201), seed)
        print("trained seed", seed, flush=True)
    if save:
        np.savez(save, mean=mean, spread=spread, one_filter=one_filter,
                 **{f"{n.replace(' ', '_')}_{s}_{i}_{q}": v for (n, s), p in models.items() for i, layer in enumerate(p) for q, v in enumerate(layer)})

    rows = []
    for title, kind, echo in (("white noise", "white", False), ("low-heavy noise", "low", False), ("hum with hiss, new", "hum", False),
                              ("one band, new", "band", False), ("low-heavy, voice with echo", "low", True), ("a second voice", "voice", False)):
        for seed in range(6200, 6220):
            s, x, Z, Z1, Z2 = make(seed, kind, 0, echo)
            masks = {("mixture", ""): np.ones(Z.shape), ("one filter", ""): one_filter * np.ones(Z.shape),
                     ("subtraction", ""): subtraction_mask(Z, alpha)}
            masks |= {key: forward(p, (inputs(Z, x) - mean) / spread)[1].T for key, p in models.items()}
            masks["true parts", ""] = np.abs(Z1) / (np.abs(Z1) + np.abs(Z2) + 1e-12)
            rows += [[title, seed, *key, si_sdr(s, back(M * Z, LENGTH)), *kept(M, Z1)] for key, M in masks.items()]
    with open("learn_mask.csv", "w", newline="") as f:
        csv.writer(f).writerows([["test", "clip", "method", "network_seed", "si_sdr", "high_kept", "high_all"], *rows])

    methods = ["mixture", "one filter", "subtraction", "one layer", "network", "true parts"]
    data = np.array([(r[0], r[1], r[2], str(r[3]), r[4], r[5], r[6]) for r in rows], dtype=object)
    print("\n20 new mixtures per row at 0 dB. Mean SI-SDR in dB, then voice power kept above 3 kHz")
    print(f"{'':27s}" + "".join(f"{m:>15s}" for m in methods))
    for title in dict.fromkeys(data[:, 0]):
        parts = [data[(data[:, 0] == title) & (data[:, 2] == m)] for m in methods]
        print(f"{title:27s}" + "".join(f"{p[:, 4].mean() + 0:9.1f}{p[:, 5].sum() / p[:, 6].sum():6.0%}" for p in parts))
    print("\nper network seed: mean SI-SDR minus subtraction, and clips won of 20")
    for title in dict.fromkeys(data[:, 0]):
        here = data[data[:, 0] == title]
        base = here[here[:, 2] == "subtraction"][:, 4].astype(float)
        for m in ("one layer", "network"):
            lead = [here[(here[:, 2] == m) & (here[:, 3] == str(s))][:, 4].astype(float) - base for s in range(5)]
            print(f"{title:27s} {m:10s}", " ".join(f"{d.mean():+5.1f} ({(d > 0).sum():2d})" for d in lead))


if __name__ == "__main__":
    main(*sys.argv[1:2])
