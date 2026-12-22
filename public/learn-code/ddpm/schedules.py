"""Linear and cosine noise schedules for T = 1000 steps, compared on the numbers
that matter: how much signal is left at each step, and how many steps are
spent on (almost) pure noise. Writes schedules.json for the drawings."""
import json

import numpy as np
from sklearn.datasets import load_digits

from ddpm_core import Schedule, cosine_betas, linear_betas

T = 1000
schedules = {"linear": Schedule(linear_betas(T)), "cosine": Schedule(cosine_betas(T))}

print("alpha_bar_t, the share of the original signal's variance left at step t")
print("          t =    100      250      500      750     1000")
for name, s in schedules.items():
    ab = s.alpha_bar.numpy()
    print(f"{name:>8}     " + "  ".join(f"{ab[t]:.5f}" for t in (100, 250, 500, 750, 1000)))

print("\nsignal-to-noise ratio alpha_bar / (1 - alpha_bar) falls below 0.01 at")
for name, s in schedules.items():
    ab = s.alpha_bar.numpy()
    snr = ab / (1 - np.where(ab < 1, ab, np.nan))
    first = int(np.argmax(snr[1:] < 0.01)) + 1
    print(f"{name:>8}: step {first}, so {T - first + 1} of {T} steps ({(T - first + 1) / T:.1%}) are spent below it")

print("\nthe end of the chain: how far q(x_T | x_0) is from N(0, 1), for one value x_0 = 1")
for name, s in schedules.items():
    ab = float(s.alpha_bar[T])
    kl = 0.5 * ((1 - ab) + ab * 1.0**2 - 1 - np.log(1 - ab))
    print(f"{name:>8}: alpha_bar_T = {ab:.3g}, KL = {kl:.3g} nats = {kl / np.log(2):.3g} bits")

cos_b = cosine_betas(T).numpy()
print(f"\ncosine: largest beta {cos_b.max():.3f} (capped at 0.999 in {(cos_b >= 0.999).sum()} step); "
      f"smallest beta {cos_b.min():.2e} at step 1")
lin_b = linear_betas(T).numpy()
print(f"linear: beta runs from {lin_b[0]:.0e} to {lin_b[-1]:.2f}")

# One test digit (in the test split of ddpm_digits.py), scaled to [-1, 1] like the image data in Ho et al., and one fixed noise draw.
digits = load_digits()
image = digits.images[1089].reshape(-1) / 8.0 - 1.0
noise = np.random.default_rng(7).standard_normal(64)
out = {
    "T": T,
    "alpha_bar": {name: [round(float(v), 7) for v in s.alpha_bar] for name, s in schedules.items()},
    "digit": {"label": int(digits.target[1089]), "pixels": [round(float(v), 4) for v in image]},
    "noise": [round(float(v), 4) for v in noise],
}
with open("schedules.json", "w") as f:
    json.dump(out, f, separators=(",", ":"))
print(f"saved schedules.json (digit {out['digit']['label']})")
