"""DDPM on real data: scikit-learn's 8 x 8 handwritten digits, 64 numbers per
image, scaled to [-1, 1]. Train the noise predictor, sample 500 new images and
check them three ways: which digit a classifier sees, how sure it is, and how
close each sample is to its nearest training image. A second run of the sampler
clips its guess of x_0 to [-1, 1] at every step. Writes digits-samples.json."""
import json

import numpy as np
import torch
from sklearn.datasets import load_digits
from sklearn.linear_model import LogisticRegression

from ddpm_core import EpsNet, Schedule, linear_betas, sample, train

torch.manual_seed(0)
digits = load_digits()
pixels = digits.data / 8.0 - 1.0  # 0..16 becomes -1..1
order = np.random.default_rng(0).permutation(len(pixels))
train_idx, test_idx = order[:1500], order[1500:]
print(f"images: {len(pixels)} ({len(np.unique(pixels, axis=0))} distinct), train {len(train_idx)}, test {len(test_idx)}")

sched = Schedule(linear_betas(1000))
model = EpsNet(dim=64, T=sched.T, hidden=256, depth=3)
train_x = torch.tensor(pixels[train_idx], dtype=torch.float32)
train(model, sched, train_x, steps=40000, batch=256, lr=1e-3, seed=1, report=(10000, 20000, 30000, 40000))
model.eval()

keep = (1000, 750, 500, 250, 100, 0)
samples, chain = sample(model, sched, 500, 64, variance="beta", generator=torch.Generator().manual_seed(2), keep=keep)
samples = samples.numpy()


def predicted_x0(x_t, t):
    """x_0 as the network sees it from step t: (x_t - sqrt(1 - ab) eps_hat) / sqrt(ab)."""
    ab = float(sched.alpha_bar[t])
    with torch.no_grad():
        eps_hat = model(x_t, torch.full((x_t.shape[0],), t))
    return ((x_t - np.sqrt(1 - ab) * eps_hat) / np.sqrt(ab)).numpy()


classifier = LogisticRegression(max_iter=5000).fit(pixels[train_idx], digits.target[train_idx])
test_acc = classifier.score(pixels[test_idx], digits.target[test_idx])
print(f"\nclassifier trained on the training images: test accuracy {test_acc:.3f}")


def report(name, images):
    prob = classifier.predict_proba(np.clip(images, -1, 1))
    counts = np.bincount(prob.argmax(1), minlength=10)
    d = np.sqrt(((images[:, None, :] - pixels[train_idx][None, :, :]) ** 2).mean(-1)).min(1)
    print(f"{name:<16} classifier sure (p > 0.9) for {np.mean(prob.max(1) > 0.9):.3f}; "
          f"nearest training image: median {np.median(d):.3f}, smallest {d.min():.3f}")
    print(f"{'':<16} counts by digit 0-9: {counts.tolist()}")
    return prob, d


@torch.no_grad()
def sample_clipped(n, generator):
    """Algorithm 2 with one change, as in Ho et al.'s released code: the guessed x_0 is clipped
    to [-1, 1] and the step's mean is the posterior mean built from that guess."""
    x = torch.randn(n, 64, generator=generator)
    for t in range(sched.T, 0, -1):
        b, a, ab = float(sched.beta[t]), float(sched.alpha[t]), float(sched.alpha_bar[t])
        ab_prev = float(sched.alpha_bar[t - 1])
        eps_hat = model(x, torch.full((n,), t))
        x0_hat = ((x - np.sqrt(1 - ab) * eps_hat) / np.sqrt(ab)).clamp(-1, 1)
        x = np.sqrt(ab_prev) * b / (1 - ab) * x0_hat + np.sqrt(a) * (1 - ab_prev) / (1 - ab) * x
        if t > 1:
            x = x + np.sqrt(b) * torch.randn(n, 64, generator=generator)
    return x.numpy()


clipped = sample_clipped(500, torch.Generator().manual_seed(2))
report("test images", pixels[test_idx])
prob, dist = report("500 samples", samples)
print(f"{'':<16} pixel range {samples.min():.2f} to {samples.max():.2f}")
prob_c, dist_c = report("x_0 clipped", clipped)
print(f"{'':<16} pixel range {clipped.min():.2f} to {clipped.max():.2f}")

show = np.arange(24)
picked = [int(i) for i in show[:2]]
out = {
    "plain": {"samples": [[round(float(v), 3) for v in samples[i]] for i in show],
              "labels": [int(prob[i].argmax()) for i in show], "sure": [round(float(prob[i].max()), 3) for i in show]},
    "clipped": {"samples": [[round(float(v), 3) for v in clipped[i]] for i in show],
                "labels": [int(prob_c[i].argmax()) for i in show], "sure": [round(float(prob_c[i].max()), 3) for i in show]},
    "chain": {str(t): [[round(float(v), 3) for v in chain[t][i]] for i in picked] for t in keep},
    "predicted": {str(t): [[round(float(v), 3) for v in predicted_x0(chain[t][picked], t)[k]] for k in range(2)]
                  for t in keep if t > 0},
}
with open("digits-samples.json", "w") as f:
    json.dump(out, f, separators=(",", ":"))
print("saved digits-samples.json")
