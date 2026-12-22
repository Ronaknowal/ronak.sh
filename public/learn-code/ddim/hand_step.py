"""One reverse step by hand, on the DDPM lesson's two-step example: x_0 = 0.8,
beta_1 = 0.1, beta_2 = 0.2, so alpha_bar_1 = 0.9 and alpha_bar_2 = 0.72, and the
noise that turned x_0 into x_2 = 0.373 was eps = -0.5779.

The generalised step puts x_1 at
    sqrt(ab_1) * x_0 + sqrt(1 - ab_1 - sigma^2) * eps + sigma * z.
"""
import math

import numpy as np

from ddim_core import sigma

x0, ab1, ab2 = 0.8, 0.9, 0.72
eps = -0.5779
x2 = math.sqrt(ab2) * x0 + math.sqrt(1 - ab2) * eps
print(f"x_2 = sqrt(0.72) * 0.8 + sqrt(0.28) * ({eps}) = {x2:.4f}")
print(f"the noise read back from x_2 and x_0: (x_2 - sqrt(0.72) * 0.8) / sqrt(0.28) = {(x2 - math.sqrt(ab2) * x0) / math.sqrt(1 - ab2):.4f}")

print("\n eta   sigma^2   signal part   old-noise part   centre of x_1   variance budget")
for eta in (0.0, 0.5, 1.0):
    sd = sigma(ab2, ab1, eta)
    keep = math.sqrt(1 - ab1 - sd**2)
    centre = math.sqrt(ab1) * x0 + keep * eps
    print(f" {eta:3.1f}   {sd**2:7.4f}   {math.sqrt(ab1) * x0:11.4f}   {keep * eps:14.4f}   {centre:13.4f}"
          f"   {ab1:.2f} + {keep**2:.4f} + {sd**2:.4f} = {ab1 + keep**2 + sd**2:.4f}")

# The forward family keeps every marginal: draw x_2 from q(x_2 | x_0), then x_1 from the step above.
rng = np.random.default_rng(0)
n = 1_000_000
e = rng.standard_normal(n)
x2s = math.sqrt(ab2) * x0 + math.sqrt(1 - ab2) * e
print(f"\n{n:,} draws of x_2, then x_1 from the step; q(x_1 | x_0) has mean {math.sqrt(ab1) * x0:.4f}, variance {1 - ab1:.4f}")
for eta in (0.0, 0.5, 1.0):
    sd = sigma(ab2, ab1, eta)
    x1s = math.sqrt(ab1) * x0 + math.sqrt(1 - ab1 - sd**2) * (x2s - math.sqrt(ab2) * x0) / math.sqrt(1 - ab2) \
        + sd * rng.standard_normal(n)
    print(f" eta {eta:3.1f}: mean {x1s.mean():.4f}, variance {x1s.var():.4f}, correlation of x_1 with x_2 {np.corrcoef(x1s, x2s)[0, 1]:.4f}")

# With a guessed noise the step uses the guessed x_0: the network of the DDPM lesson guessed -0.3.
eps_hat = -0.3
x0_hat = (x2 - math.sqrt(1 - ab2) * eps_hat) / math.sqrt(ab2)
print(f"\nguess eps_hat = {eps_hat}: x_0 guess {x0_hat:.4f}")
for eta in (0.0, 1.0):
    sd = sigma(ab2, ab1, eta)
    print(f" eta {eta:3.1f}: centre of x_1 = sqrt(0.9) * {x0_hat:.4f} + {math.sqrt(1 - ab1 - sd**2):.4f} * ({eps_hat})"
          f" = {math.sqrt(ab1) * x0_hat + math.sqrt(1 - ab1 - sd**2) * eps_hat:.4f}")

# Every member of the family turns the gap between true and model centres into a multiple of eps - eps_hat.
print("\n eta   centre gap / (eps - eps_hat)   weight gamma = coefficient^2 / (2 sigma^2)")
for eta in (0.25, 0.5, 1.0):
    sd = sigma(ab2, ab1, eta)
    coef = math.sqrt(1 - ab1 - sd**2) - math.sqrt(ab1) * math.sqrt(1 - ab2) / math.sqrt(ab2)
    print(f" {eta:4.2f}   {coef:28.4f}   {coef**2 / (2 * sd**2):12.4f}")
