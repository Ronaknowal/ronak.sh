"""Two ways to get the gradient of an expected reward through one random step.

The step draws x = mu + sigma * z with z from N(0, 1). The reward is r(x) = -(x - 1)^2, highest
at x = 1. We want d/dmu of the average reward. For this reward it is known: -2 (mu - 1).
"""
import numpy as np

MU, SIGMA = 0.3, 0.5
reward = lambda x: -(x - 1) ** 2
slope = lambda x: -2 * (x - 1)                       # only the second estimator needs this

print(f"exact gradient {-2 * (MU - 1):.3f}\n")

z = np.array([1.2, -0.4, 0.6, -1.0])
x = MU + SIGMA * z
r, push = reward(x), (x - MU) / SIGMA ** 2           # push = d/dmu log N(x; mu, sigma^2)
print("      z       x  reward    push  reward*push  (reward-mean)*push  slope")
for row in zip(z, x, r, push, r * push, (r - r.mean()) * push, slope(x)):
    print("{:7.1f} {:7.2f} {:7.4f} {:7.2f} {:12.4f} {:19.4f} {:6.2f}".format(*row))
print(f"mean reward {r.mean():.4f}")
print(f"estimates: score function {np.mean(r * push):.3f}, with the mean subtracted "
      f"{np.mean((r - r.mean()) * push):.3f}, reward slope {slope(x).mean():.3f}\n")

rng = np.random.default_rng(0)
x = MU + SIGMA * rng.standard_normal((100_000, 16))  # 100,000 batches of 16 draws
r, push = reward(x), (x - MU) / SIGMA ** 2
others = (r.sum(1, keepdims=True) - r) / 15          # mean reward of the other 15 draws
print("100,000 batches of 16 draws           mean    spread")
for name, g in (("score function", r * push), ("score function, others' mean", (r - others) * push),
                ("reward slope", slope(x))):
    print(f"{name:<34} {g.mean():7.3f} {g.mean(1).std():9.3f}")
