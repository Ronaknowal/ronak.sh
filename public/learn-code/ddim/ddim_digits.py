"""DDIM on the 8 x 8 handwritten digits. The noise predictor is trained exactly as in
the DDPM lesson's ddpm_digits.py (same data split, seeds and settings, so the same
training losses are printed); then only the sampler changes. Four uses of the
deterministic sampler: fewer steps, the same start at different step counts,
encoding a real digit into noise and back, and walking between two starts.
Writes ddim-digits.json."""
import json

import numpy as np
import torch
from sklearn.datasets import load_digits
from sklearn.linear_model import LogisticRegression

from ddim_core import ddim_invert, ddim_sample, slerp, timesteps
from ddpm_core import EpsNet, Schedule, linear_betas, train

torch.manual_seed(0)
digits = load_digits()
pixels = digits.data / 8.0 - 1.0  # 0..16 becomes -1..1
order = np.random.default_rng(0).permutation(len(pixels))
train_idx, test_idx = order[:1500], order[1500:]
sched = Schedule(linear_betas(1000))
model = EpsNet(dim=64, T=sched.T, hidden=256, depth=3)
train(model, sched, torch.tensor(pixels[train_idx], dtype=torch.float32), steps=40000, batch=256, lr=1e-3, seed=1,
      report=(10000, 20000, 30000, 40000))
model.eval()
classifier = LogisticRegression(max_iter=5000).fit(pixels[train_idx], digits.target[train_idx])


def report(name, images, calls):
    prob = classifier.predict_proba(np.clip(images, -1, 1))
    counts = np.bincount(prob.argmax(1), minlength=10)
    d = np.sqrt(((images[:, None, :] - pixels[train_idx][None, :, :]) ** 2).mean(-1)).min(1)
    print(f"{name:<25} {calls:7d}   {np.mean(prob.max(1) > 0.9):10.3f}   {counts.min():3d} to {counts.max():3d}"
          f"   {np.median(d):12.3f}   {np.mean(np.abs(images) > 1):13.3f}")
    return prob


x_T = torch.randn(500, 64, generator=torch.Generator().manual_seed(2))
print(f"\n{'500 samples, same start':<25} {'network':>7}   {'classifier':>10}   images per   nearest training   pixels outside")
print(f"{'':<25} {'calls':>7}   {'sure > 0.9':>10}   digit          image (median)          [-1, 1]")
report("test images", pixels[test_idx], 0)
runs = {}
for S, eta in ((1000, 1.0), (1000, 0.0), (100, 0.0), (50, 0.0), (20, 0.0), (10, 0.0), (10, 1.0)):
    x = ddim_sample(model, sched, x_T, timesteps(1000, S), eta, generator=torch.Generator().manual_seed(3)).numpy()
    runs[(S, eta)] = x
    report(f"S = {S}, eta = {eta:.0f}" + (" (DDPM)" if eta == 1 and S == 1000 else ""), x, S)


# Same start, different numbers of steps: the deterministic sampler lands in nearly the same place.
starts = x_T[:6]
consistency = {str(S): ddim_sample(model, sched, starts, timesteps(1000, S), 0.0).numpy() for S in (10, 20, 50, 1000)}
again = ddim_sample(model, sched, starts, timesteps(1000, 1000), 1.0, generator=torch.Generator().manual_seed(4)).numpy()
print("\nsix starts, mean pixel distance (RMS) to the same start's S = 1000 deterministic image:")
for S in ("10", "20", "50"):
    print(f"  S = {S:<3} {np.sqrt(((consistency[S] - consistency['1000']) ** 2).mean(1)).mean():.3f}")
print(f"  DDPM, two runs from these starts: {np.sqrt(((again - runs[(1000, 1.0)][:6]) ** 2).mean(1)).mean():.3f} apart")

# Encode real test digits into noise by running the deterministic step upwards, then decode.
real = torch.tensor(pixels[test_idx], dtype=torch.float32)
print("\nencode the 297 test digits and decode them again with S steps each way")
print("   S   mean squared error per pixel (on the 0-to-1 scale)")
for S in (10, 20, 50, 100, 200, 500, 1000):
    steps = timesteps(1000, S)
    back = ddim_sample(model, sched, ddim_invert(model, sched, real, steps), steps, 0.0)
    err = ((back - real) / 2) ** 2
    print(f"{S:4d}   {err.mean():48.5f}")
encoded = ddim_invert(model, sched, real[:2], timesteps(1000, 100))
print(f"two encoded digits: noise mean {encoded.mean():.3f}, standard deviation {encoded.std():.3f}")

# Walk between two starting noises. Linear mixing shrinks the noise; slerp keeps its length.
a, b = x_T[6:7], x_T[7:8]
us = torch.linspace(0, 1, 9)[:, None]
lerp = (1 - us) * a + us * b
round_trip = slerp(a.expand(9, -1), b.expand(9, -1), us)
print(f"\nlength of the two starts: {a.norm():.2f} and {b.norm():.2f}; a standard normal in 64 dimensions has length about 8")
print(f"halfway, linear mixing gives length {lerp[4].norm():.2f}; slerp gives {round_trip[4].norm():.2f}")
walk = {"slerp": ddim_sample(model, sched, round_trip, timesteps(1000, 50), 0.0).numpy(),
        "linear": ddim_sample(model, sched, lerp, timesteps(1000, 50), 0.0).numpy()}
for name, images in walk.items():
    labels = classifier.predict(np.clip(images, -1, 1))
    print(f"  {name:<6} walk, classifier labels: {labels.tolist()}, pixel spread (sd) halfway {images[4].std():.3f}")

r = lambda arr: [[round(float(v), 3) for v in row] for row in arr]
out = {
    "runs": {f"{S}-{eta:.0f}": {"samples": r(x[:24]), "labels": classifier.predict(np.clip(x[:24], -1, 1)).tolist(),
                                "sure": [round(float(p), 3) for p in classifier.predict_proba(np.clip(x[:24], -1, 1)).max(1)]}
             for (S, eta), x in runs.items()},
    "consistency": {S: r(v) for S, v in consistency.items()} | {"ddpm": r(runs[(1000, 1.0)][:6]), "ddpm-again": r(again)},
    "walk": {k: r(v) for k, v in walk.items()},
}
with open("ddim-digits.json", "w") as f:
    json.dump(out, f, separators=(",", ":"))
print("saved ddim-digits.json")
