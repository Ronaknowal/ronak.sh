"""How much noise hides a digit, when its latent has 16 numbers and when it has 256?

First an exact case: one bit, written as +1 or -1 into every one of m numbers. Then the three
latents of encoders.py: a reader that knows each class's mean and the spread around it names the
digit of noisy held-out latents. Needs latents.pt; writes noise-and-width.json."""
import json
import math

import torch

from rae_core import shift

torch.set_num_threads(1)
normal = torch.distributions.Normal(0.0, 1.0)
levels = [round(0.05 * k, 2) for k in range(20)]


def right_bit(t, m):
    """Average the m noisy copies: signal 1 - t, noise t / sqrt(m)."""
    return float(normal.cdf(torch.tensor((1 - t) * math.sqrt(m) / t))) if t else 1.0


print("chance of reading the bit correctly at noise level t")
print("      t    " + "".join(f"{t:7.2f}" for t in (0.5, 0.7, 0.8, 0.9, 0.95)))
for m in (1, 16, 256):
    print(f"m = {m:4d}   " + "".join(f"{right_bit(t, m):7.3f}" for t in (0.5, 0.7, 0.8, 0.9, 0.95)))
alpha = math.sqrt(256 / 16)
print(f"\nshift for 256 numbers against 16: alpha = sqrt(256 / 16) = {alpha:g}")
for t in (0.7, 0.8, 0.9):
    u = float(shift(torch.tensor(t), alpha))
    print(f"  t = {t} -> {u:.4f}:  16 numbers at t {right_bit(t, 16):.4f}   256 numbers at the shifted level {right_bit(u, 256):.4f}")

saved = torch.load("latents.pt")


def reader(z, y):
    """Class means and the pooled covariance around them, on clean training latents."""
    means = torch.stack([z[y == c].mean(0) for c in range(10)])
    rest = z - means[y]
    return means, rest.T @ rest / (len(z) - 10)


def accuracy(name, t, draws=20):
    z, y = saved[name]["train"].flatten(1).double(), saved["y_train"]
    held, y_held = saved[name]["held"].flatten(1).double(), saved["y_held"]
    means, spread = reader(z, y)
    mix = (1 - t) ** 2 * spread + (t ** 2 + 1e-3) * torch.eye(z.shape[1], dtype=torch.double)
    rows = torch.linalg.solve(mix, (1 - t) * means.T).T                       # one linear score per class
    offset = -0.5 * (rows * (1 - t) * means).sum(1)
    g, right = torch.Generator().manual_seed(3), 0.0
    for _ in range(draws):
        noisy = (1 - t) * held + t * torch.randn(held.shape, generator=g, dtype=torch.double)
        right += float(((noisy @ rows.T + offset).argmax(1) == y_held).double().mean())
    return right / draws


curves = {name: [round(accuracy(name, t), 4) for t in levels] for name in ("narrow", "wide", "features")}
print("\nshare of the 540 held-out digits named correctly from their noisy latent (mean of 20 noise draws)")
print("latent      numbers" + "".join(f"  t={t:.2f}" for t in levels[10::2]) + f"  t={levels[-1]:.2f}")
for name, values in curves.items():
    print(f"{name:<12}{saved[name]['train'][0].numel():6d} " + "".join(f"{v:8.3f}" for v in values[10::2]) + f"{values[-1]:8.3f}")
print("\nthe 256-number latents at the shifted level (alpha = 4) against the 16-number latent at t")
print("      t   shifted   narrow at t   wide, shifted   features, shifted")
for t in (0.3, 0.5, 0.7):
    u = float(shift(torch.tensor(t), 4.0))
    print(f"   {t:.2f}    {u:.3f}         {accuracy('narrow', t):.3f}           {accuracy('wide', u):.3f}               {accuracy('features', u):.3f}")
with open("noise-and-width.json", "w") as f:
    json.dump({"levels": levels, "curves": curves}, f, separators=(",", ":"))
print("saved noise-and-width.json")
