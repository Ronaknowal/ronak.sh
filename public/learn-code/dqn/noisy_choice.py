"""Where does a noisy network explore? Ten fresh runs on Catch, read after 2,500 steps."""
from compare_arms import train
import numpy as np
import torch

from catch_env import all_pictures

SEEDS = range(3000, 3010)
_, net, weights = train(SEEDS, noisy=True, step_size=3e-3, steps=2500)
w = net.view(weights)
obs = torch.from_numpy(all_pictures().reshape(1, -1, 50)).expand(len(SEEDS), -1, -1)
rngs = [np.random.default_rng(seed + 50_000) for seed in SEEDS]
with torch.no_grad():
    q = net(w, obs)                                    # noise off
    usual = q.argmax(-1)
    best = q.sort(-1).values
    gap = (best[..., -1] - best[..., -2]).numpy()
    other = np.mean([(net(w, obs, net.draw_noise(rngs)).argmax(-1) != usual).numpy() for _ in range(400)], 0)

print("share of noisy choices that differ from the choice without noise")
print(f"all 225 pictures: {100 * other.mean():.0f}%   (runs: {100 * other.mean(1).min():.0f}% to {100 * other.mean(1).max():.0f}%)")
print("pictures grouped by the gap between the best and the second-best value:")
edges = np.quantile(gap, [0, 0.25, 0.5, 0.75, 1])
for i, name in enumerate(("smallest quarter", "second", "third", "largest quarter")):
    inside = (gap >= edges[i]) & (gap <= edges[i + 1])
    print(f"  {name:17s} gap {edges[i]:.3f} to {edges[i + 1]:.3f}   {100 * other[inside].mean():5.1f}%")
print("average size of sigma, in units of 1/sqrt(inputs); start 0.50")
for name in ("second", "output"):
    sigma = w[name + ".sigma.W"].abs().mean((1, 2)) * w[name + ".W"].shape[1] ** 0.5
    print(f"  {name:7s} {sigma.mean():.2f}   (runs: {sigma.min():.2f} to {sigma.max():.2f})")
