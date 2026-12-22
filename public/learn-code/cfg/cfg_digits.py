"""Classifier-free guidance on the 8 x 8 handwritten digits. One network, the DDPM
lesson's digit network with the label as an extra input, is trained with the label
dropped 20% of the time; it is then both the conditional and the unconditional model.

Then 50 samples of each digit (500 in all, the same starting noise every time) are
drawn with the deterministic DDIM sampler (50 steps) at several guidance scales,
and judged four ways: does a classifier trained on real digits agree with the label
asked for, is it more than 90% sure, how different are the samples of one digit
from each other, and how many pixels leave the data's range [-1, 1]. Last, strong
guidance is combined with three fixes for out-of-range guesses.
Writes cfg-digits.json.
"""
import json

import numpy as np
import torch
from sklearn.datasets import load_digits
from sklearn.linear_model import LogisticRegression

from cfg_core import CondEpsNet, guided_sample, train_cfg
from ddim_core import timesteps
from ddpm_core import Schedule, linear_betas

torch.manual_seed(0)
digits = load_digits()
pixels = digits.data / 8.0 - 1.0  # 0..16 becomes -1..1
order = np.random.default_rng(0).permutation(len(pixels))
train_idx, test_idx = order[:1500], order[1500:]
sched = Schedule(linear_betas(1000))
model = CondEpsNet(dim=64, T=sched.T, n_classes=10, hidden=256, depth=3)
train_cfg(model, sched, torch.tensor(pixels[train_idx], dtype=torch.float32), torch.tensor(digits.target[train_idx]),
          steps=40000, p_uncond=0.2, seed=1, report=(10000, 20000, 30000, 40000))
model.eval()
classifier = LogisticRegression(max_iter=5000).fit(pixels[train_idx], digits.target[train_idx])

n = 50
x_T = torch.randn(10 * n, 64, generator=torch.Generator().manual_seed(2))
asked = torch.arange(10).repeat_interleave(n)
steps = timesteps(1000, 50)


def spread(images, labels):
    """Mean distance (RMS per pixel) between two images of the same digit, averaged over digits."""
    out = []
    for k in range(10):
        a = images[labels == k]
        d = np.sqrt(((a[:, None] - a[None]) ** 2).mean(-1))
        out.append(d[np.triu_indices(len(a), 1)].mean())
    return np.mean(out)


def report(name, images, labels):
    shown = np.clip(images, -1, 1)
    prob = classifier.predict_proba(shown)
    near = np.sqrt(((images[:, None, :] - pixels[train_idx][None, :, :]) ** 2).mean(-1)).min(1)
    print(f"{name:<26}{np.mean(prob.argmax(1) == labels):8.3f}{np.mean(prob.max(1) > 0.9):9.3f}"
          f"{spread(shown, labels):9.3f}{np.median(near):10.3f}{np.mean(np.abs(images) > 1.1):9.3f}{np.mean(np.abs(images) > 2):8.3f}")
    return prob


print(f"\n{'500 images, 50 per digit':<26}{'label':>8}{'sure':>9}{'spread':>9}{'nearest':>10}{'|x|':>9}{'|x|':>8}")
print(f"{'':<26}{'agrees':>8}{'> 0.9':>9}{'in digit':>9}{'training':>10}{'> 1.1':>9}{'> 2':>8}")
report("test images", pixels[test_idx], digits.target[test_idx])
runs = {}
for s in (0, 1, 1.5, 2, 3, 5, 8):
    x = guided_sample(model, sched, x_T, asked, s, steps).numpy()
    runs[str(s)] = (x, report(f"s = {s}", x, asked.numpy()))

print("\nstrong guidance with a fix for out-of-range guesses of x_0")
for s in (3, 8):
    for fix, phi, name in (("clip", 0.0, "clip to [-1, 1]"), ("dynamic", 0.0, "dynamic threshold"), (None, 0.7, "rescale, phi = 0.7")):
        x = guided_sample(model, sched, x_T, asked, s, steps, fix=fix, phi=phi).numpy()
        prob = report(f"s = {s}, {name}", x, asked.numpy())
        if s == 8 and fix is not None:
            runs[f"8-{fix}"] = (x, prob)

show = [k * n + i for k in range(10) for i in range(12)]  # the first 12 samples of each digit
out = {key: {"samples": [[round(float(v), 2) for v in np.clip(x[i], -1, 1)] for i in show],
             "labels": [int(prob[i].argmax()) for i in show],
             "sure": [round(float(prob[i].max()), 3) for i in show],
             "outside": [round(float(np.mean(np.abs(x[i]) > 1.1)), 3) for i in show]}
       for key, (x, prob) in runs.items() if key in ("0", "1", "2", "3", "8", "8-clip", "8-dynamic")}
with open("cfg-digits.json", "w") as f:
    json.dump(out, f, separators=(",", ":"))
print("saved cfg-digits.json")
