"""Two comparisons every reward fine-tuning report should hold.

1. Best of n: draw n images from the untouched reference, keep the one the reward model likes most.
2. A second reward model, fitted to 4,000 other pairs judged by the same person: does it notice
   when the first one is being exploited?
"""
import torch

import digits_core as d
import finetune_digits as f
from align_core import clone, ddpo_epoch, rollout

f.prepare()
print(f"540 images per row\n{'':<26} {'reward':>7} {'person':>7} {'coverage':>9} {'KL':>6}")
for n in (1, 4, 16, 64):
    g = torch.Generator().manual_seed(300 + n)
    x = torch.stack([rollout(f.base, f.base, d.steps, 540, 64, g)[-1] for _ in range(n)], 1)
    best = f.reward(x.reshape(-1, 64)).view(540, n).argmax(1)
    row = f.measure(x[torch.arange(540), best])
    cost = torch.log(torch.tensor(float(n))) - (n - 1) / n          # exact when no two rewards tie
    print(f"{f'best of {n}':<26} {row['reward']:7.2f} {row['judge']:7.2f} {row['coverage']:9.3f} {float(cost):6.2f}", flush=True)

second, _ = d.fit_reward(*d.pairs(f.base, 4000, 3), seed=1)
start = rollout(f.base, f.base, d.steps, 2000, 64, torch.Generator().manual_seed(5))[-1]
scale = {name: (score(start).mean(), score(start).std()) for name, score in
         (("first", f.reward), ("second", second), ("judge", d.judge))}
z = lambda name, score, x: float((score(x).mean() - scale[name][0]) / scale[name][1])
print("\nDDPO without a price on the first reward model; averages in spreads of the reference's own images")
print("  update   first model   second model   person")
model, g = clone(f.base), torch.Generator().manual_seed(0)
opt = torch.optim.Adam(model.parameters(), lr=3e-5)
for k in range(41):
    if k % 5 == 0:
        x = rollout(model, f.base, d.steps, 540, 64, torch.Generator().manual_seed(77))[-1]
        print(f"{k:8d} {z('first', f.reward, x):13.2f} {z('second', second, x):14.2f} {z('judge', d.judge, x):8.2f}", flush=True)
    xs = rollout(model, f.base, d.steps, 256, 64, g)
    ddpo_epoch(model, clone(model), f.base, d.steps, xs, f.reward(xs[-1]), opt, generator=g)
