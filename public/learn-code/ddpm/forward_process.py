"""Two noising steps by hand, then the shortcut q(x_t | x_0) checked against
1,000 steps simulated one at a time."""
import numpy as np

import mixture_1d as data
from ddpm_core import Schedule, linear_betas

# Part 1: two large steps on one point, by hand.
x0, betas, draws = 0.8, [0.1, 0.2], [0.5, -1.0]
x = x0
for t, (b, e) in enumerate(zip(betas, draws), start=1):
    x = np.sqrt(1 - b) * x + np.sqrt(b) * e
    print(f"step {t}: beta {b}, noise {e:+.1f} -> x_{t} = {x:.4f}")
alpha_bar = (1 - betas[0]) * (1 - betas[1])
merged = np.sqrt(1 - betas[1]) * np.sqrt(betas[0]) * draws[0] + np.sqrt(betas[1]) * draws[1]
print(f"alpha_bar_2 = {alpha_bar:.2f}; the two noise terms add to {merged:.4f}, "
      f"variance {(1 - betas[1]) * betas[0] + betas[1]:.2f} = 1 - alpha_bar_2")
eps = merged / np.sqrt(1 - alpha_bar)
print(f"shortcut: sqrt(0.72)*0.8 + sqrt(0.28)*({eps:.4f}) = {np.sqrt(alpha_bar) * x0 + np.sqrt(1 - alpha_bar) * eps:.4f}")

# Part 2: 200,000 data points pushed through the linear schedule one step at a time.
sched = Schedule(linear_betas(1000))
rng = np.random.default_rng(0)
x = data.draw(200_000, rng)
mean0, var0 = x.mean(), x.var()
print(f"\ndata: mean {mean0:.4f}, variance {var0:.4f}")
print("   t  alpha_bar   simulated mean / variance   shortcut mean / variance")
for t in range(1, 1001):
    b = float(sched.beta[t])
    x = np.sqrt(1 - b) * x + np.sqrt(b) * rng.standard_normal(x.size)
    if t in (10, 100, 250, 500, 1000):
        ab = float(sched.alpha_bar[t])
        print(f"{t:4d}  {ab:9.5f}   {x.mean():8.4f} / {x.var():.4f}         "
              f"{np.sqrt(ab) * mean0:8.4f} / {ab * var0 + 1 - ab:.4f}")
left = (x < 0).mean()
print(f"at t = 1000 the share below zero is {left:.4f}; for N(0, 1) it is 0.5")
