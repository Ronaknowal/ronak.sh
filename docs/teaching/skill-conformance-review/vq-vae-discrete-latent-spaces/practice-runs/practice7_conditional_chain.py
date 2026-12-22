"""Practice 7 reference runs: a chain prior over the K = 16 codes counted separately for each digit
label (pseudo-count 1), 100 samples per label, five generator seeds (7 to 11), judged by the label of the nearest training image
and by the off-data yardstick of code_priors.py. Run from public/learn-code/vq-vae."""
import json, sys
import numpy as np
sys.path.insert(0, '.')
from vq_common import HERE, decode, load_digit_splits

pixels, labels, tr, va, te = load_digit_splits()
saved = json.loads((HERE / "vq-models.json").read_text()); m = saved["main"]; K = 16
p = {k: np.array(v) for part in ("encoder", "decoder") for k, v in m[part].items()}; E = np.array(m["codebook"])
codes = np.array(m["codes"]["train"]); lab = labels[tr]
thr = json.loads((HERE / "code-priors.json").read_text())["threshold"]
def nearest(images, refs):
    d2 = (images ** 2).sum(1)[:, None] + (refs ** 2).sum(1)[None, :] - 2 * images @ refs.T
    i = d2.argmin(1); return np.sqrt(np.maximum(d2[np.arange(len(images)), i], 0) / 64), i
def run(seed, verbose):
    rng = np.random.default_rng(seed); named = []; offs = []
    if verbose: print("label  training images  samples named as that label  off the data")
    for d in range(10):
        c = codes[lab == d]
        first = np.bincount(c[:, 0], minlength=K) + 1.0
        pairs = np.ones((3, K, K))
        for j in range(1, 4): np.add.at(pairs[j - 1], (c[:, j - 1], c[:, j]), 1)
        out = np.zeros((100, 4), int)
        out[:, 0] = [rng.choice(K, p=first / first.sum()) for _ in range(100)]
        for j in range(1, 4):
            out[:, j] = [rng.choice(K, p=pairs[j - 1, a] / pairs[j - 1, a].sum()) for a in out[:, j - 1]]
        dist, idx = nearest(decode(p, E[out]), pixels[tr])
        named.append((lab[idx] == d).mean()); offs.append((dist > thr).mean())
        if verbose: print(f"{d:5d}  {len(c):10d}       {named[-1]:6.2f}                        {offs[-1]:6.2f}")
    return np.mean(named), np.mean(offs)
for seed in range(7, 12):
    n, o = run(seed, seed == 7)
    print(f"seed {seed}: share named as the requested label {n:.3f}, off the data {o:.3f}")
