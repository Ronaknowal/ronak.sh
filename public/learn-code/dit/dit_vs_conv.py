"""The small DiT, at patch sides 4, 2 and 1, against the latent diffusion lesson's convolutional
network, all told the class and trained on the same digits with the same batches. At patch side 2
the two kinds of network cost nearly the same per call. Three training seeds, three samplings
each. Needs runs/ from train_runs.py. Writes dit-vs-conv.json."""
import json

import numpy as np
import torch

from dit_core import build, cost_per_step
from measure import held, judge, labels, nearest, network, pixels, sched, score, test, train, x_test, y_test

rng = np.random.default_rng(0)
real = [judge.frechet(pixels[rng.choice(train, len(held), replace=False)], pixels[held]) for _ in range(3)]
print("real images: Frechet distance of 540 training images to the 540 held-out ones "
      + ", ".join(f"{v:.2f}" for v in real) + f"; right digit for {(judge.digits(pixels[held]) == labels[held]).mean():.3f} of the held-out images")

plan = {"conv": ("convolutional", (500, 1000, 2000, 4000)), "patch4": ("DiT, p = 4", (1000, 2000, 4000)),
        "adaln_zero": ("DiT, p = 2", (500, 1000, 2000, 4000)), "patch1": ("DiT, p = 1", (500, 1000))}
out = {"real": [round(v, 2) for v in real], "curves": {}, "samples": {}}
first = [int(np.where(labels[held] == d)[0][0]) for d in range(10)]
print("\nnetwork         million   parameters   steps   training      noise error on the test      Frechet distance, three seeds    right")
print("                per call                       compute (T)   images, three seeds          (each the mean of 3 samplings)   digit")
gaps = []
for name, (title, checkpoints) in plan.items():
    size, cost = sum(q.numel() for q in build(name).parameters()), cost_per_step(name)
    out["curves"][name] = []
    for step in checkpoints:
        rows = [score(name, seed, step) for seed in (1, 2, 3)]
        errors, fds = [r["error"] for r in rows], [float(np.mean(r["frechet"])) for r in rows]
        right, compute = float(np.mean([r["right"] for r in rows])), step * cost / 1e12
        gaps += [max(r["frechet"]) - min(r["frechet"]) for r in rows]
        print(f"{title:<14}{cost / 384 / 1e6:9.2f}{size:13,}{step:8d}{compute:11.2f}      {'  '.join(f'{e:.4f}' for e in errors)}     "
              f"{'  '.join(f'{v:6.2f}' for v in fds)}  mean {np.mean(fds):6.2f}   {right:.3f}", flush=True)
        out["curves"][name].append({"steps": step, "compute": round(compute, 3), "error": [round(e, 4) for e in errors],
                                    "frechet": [round(v, 2) for v in fds], "right": round(right, 3)})
    out["samples"][name] = np.round(rows[0]["images"][first], 2).tolist()
    near = ", ".join(f"{nearest(r['images']):.3f}" for r in rows)
    print(f"{'':<14}  after {step} steps, median distance from a sample to its nearest training image: {near}")
print(f"\nthe same distance for the held-out real images: {nearest(pixels[held]):.3f}")
print(f"largest gap between two samplings of one trained network: {max(gaps):.2f}")

# one noisy test digit and the noise the p = 2 transformer sees in it, for the lesson's first drawing
k, t = 1, 300
g = torch.Generator().manual_seed(5)
noisy = sched.q_sample(x_test[k:k + 1], torch.tensor([t]), torch.randn((1, 1, 8, 8), generator=g))
with torch.no_grad():
    guess = network("adaln_zero", 1, 4000)(noisy, torch.tensor([t]), y_test[k:k + 1])
flat = lambda v: [round(float(a), 2) for a in v.reshape(-1)]
out["example"] = {"noisy": flat(noisy), "predicted": flat(guess), "step": t, "label": int(y_test[k]), "index": int(test[k])}
with open("dit-vs-conv.json", "w") as f:
    json.dump(out, f, separators=(",", ":"))
print("saved dit-vs-conv.json")
