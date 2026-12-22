"""Consistency distillation on the 8 x 8 handwritten digits.

The teacher is the DDPM lesson's digit network, trained again here exactly as in
ddpm_digits.py and ddim_digits.py (same data split, seeds and settings, so the same four
training losses are printed). The student is distilled with the DDIM step on the grid of
DDPM steps 1, 20, ..., 1000, as in cd_2d.py; a consistency-training student that never
sees the teacher is trained for comparison. Samples are judged as in the earlier lessons:
a classifier trained on real digits, and the distance to the nearest training image.
Writes cd-digits.json. The whole run takes twenty minutes or more on a laptop CPU.
"""
import json
import math

import numpy as np
import torch
from sklearn.datasets import load_digits
from sklearn.linear_model import LogisticRegression

from cm_core import ConsistencyNet, multistep, train as train_consistency
from ddim_core import ddim_sample, timesteps
from ddpm_core import EpsNet, Schedule, linear_betas, train

torch.manual_seed(0)
digits = load_digits()
pixels = digits.data / 8.0 - 1.0  # 0..16 becomes -1..1
order = np.random.default_rng(0).permutation(len(pixels))
train_idx, test_idx = order[:1500], order[1500:]
sched = Schedule(linear_betas(1000))
teacher_net = EpsNet(dim=64, T=sched.T, hidden=256, depth=3)
print("teacher, trained as in the DDPM lesson")
train(teacher_net, sched, torch.tensor(pixels[train_idx], dtype=torch.float32), steps=40000, batch=256, lr=1e-3, seed=1,
      report=(10000, 20000, 30000, 40000))
teacher_net.eval()
classifier = LogisticRegression(max_iter=5000).fit(pixels[train_idx], digits.target[train_idx])

ab = sched.alpha_bar.float()
sigma_of_step = ((1 - ab) / ab).sqrt()
grid_steps = torch.tensor([1] + list(range(20, 1001, 20)))
sigmas = sigma_of_step[grid_steps]
SIGMA_MIN, SIGMA_MAX = float(sigmas[0]), float(sigmas[-1])


def ddim_teacher(xbar, s, s_next):
    t = grid_steps[torch.searchsorted(sigmas, s.contiguous())]
    with torch.no_grad():
        eps_hat = teacher_net(xbar / torch.sqrt(1 + s**2).view(-1, 1), t)
    return xbar + (s_next - s).view(-1, 1) * eps_hat


train_t = torch.tensor(pixels[train_idx], dtype=torch.float32)


def data(n, g):
    return train_t[torch.randint(0, len(train_t), (n,), generator=g)]


torch.set_num_threads(2)  # the students' tensors are small; few threads are faster on a busy machine
students = {}
for name, teacher in (("CD", ddim_teacher), ("CT", None)):
    # In 64 dimensions the settings of the toy runs (rate 1e-3, decay 0.95) let the loss grow without
    # bound; a smaller rate and a slower target keep training stable.
    print(f"{name} student: 20,000 steps of 256, learning rate 4e-4, target network EMA 0.99")
    students[name] = train_consistency(ConsistencyNet(64, SIGMA_MIN, hidden=256, depth=3, n_freq=6), data, sigmas,
                                       20000, teacher=teacher, batch=256, lr=4e-4, mu=0.99, seed=2, report=(10000, 20000))


def sure(images):
    return np.mean(classifier.predict_proba(np.clip(images, -1, 1)).max(1) > 0.9)


candidates = [float(sigma_of_step[t]) for t in range(20, 1000, 20)]


def choose_taus(model, k):
    """Greedy re-noising levels for k steps, judged by the classifier on separate validation starts."""
    taus, x0 = [], torch.randn(500, 64, generator=torch.Generator().manual_seed(40)) * math.sqrt(1 + SIGMA_MAX**2)
    for _ in range(k - 1):
        options = sorted((c for c in candidates if not taus or c < taus[-1]), reverse=True)
        options = options[:len(options) - (k - 2 - len(taus))]  # leave room for the later steps
        taus.append(max(options, key=lambda c: sure(
            multistep(model, x0, SIGMA_MAX, taus + [c], torch.Generator().manual_seed(41)).numpy())))
    return taus


saved = {}


def report(name, key, images, calls):
    prob = classifier.predict_proba(np.clip(images, -1, 1))
    counts = np.bincount(prob.argmax(1), minlength=10)
    d = np.sqrt(((images[:, None, :] - pixels[train_idx][None, :, :]) ** 2).mean(-1)).min(1)
    print(f"{name:<34} {calls:5d}   {np.mean(prob.max(1) > 0.9):10.3f}   {counts.min():3d} to {counts.max():3d}"
          f"   {np.median(d):12.3f}   {np.mean(np.abs(images) > 1):13.3f}")
    if key:
        saved[key] = {"samples": np.round(images[:24], 3).tolist(), "labels": prob.argmax(1)[:24].tolist(),
                      "sure": np.round(prob.max(1)[:24], 3).tolist()}


x_T = torch.randn(500, 64, generator=torch.Generator().manual_seed(2))  # the start of ddim_digits.py
print(f"\n{'500 samples, same start':<34} {'calls':>5}   {'classifier':>10}   images per   nearest training   pixels outside")
print(f"{'':<34} {'':>5}   {'sure > 0.9':>10}   digit          image (median)          [-1, 1]")
report("test images", None, pixels[test_idx], 0)
for S in (1000, 4, 2, 1):
    x = ddim_sample(teacher_net, sched, x_T, timesteps(1000, S), 0.0).numpy()
    report(f"teacher, DDIM with S = {S}", f"ddim-{S}" if S <= 4 else None, x, S)
for name, model in students.items():
    for k in (1, 2, 4):
        taus = choose_taus(model, k)
        x = multistep(model, x_T * math.sqrt(1 + SIGMA_MAX**2), SIGMA_MAX, taus, torch.Generator().manual_seed(3)).numpy()
        report(f"{name} student, {k} step{'s' if k > 1 else ''}", f"{name.lower()}-{k}", x, k)
        if taus:
            print(f"{'':<34}        re-noised to sigma = {', '.join(f'{t:.2f}' for t in taus)}")

with open("cd-digits.json", "w") as f:
    json.dump(saved, f, separators=(",", ":"))
print("saved cd-digits.json")
