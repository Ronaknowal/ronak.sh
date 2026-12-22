"""Is a narrow set of digits the reward model's fault? Weight 40,000 images of the reference by
exp(value / price), once with the person's own values and once with the reward model's, and count
the digits in the result. This estimates the best model at that price without any fine-tuning."""
import numpy as np
import torch

import digits_core as d
from align_core import rollout
from metrics_core import Reader

torch.set_num_threads(1)
base, reader = d.base_model(), Reader(d.pixels[d.train_rows], d.labels[d.train_rows])
reward, _ = d.fit_reward(*d.pairs(base, 4000, 1))
g = torch.Generator().manual_seed(400)
x = torch.cat([rollout(base, base, d.steps, 4000, 64, g)[-1] for _ in range(10)])
digit = reader.probabilities(d.to_image(x).numpy()).argmax(1)
values = {"person": d.judge(x).numpy(), "model": reward(x).numpy()}

print("average value by digit   " + "".join(f"{k:7d}" for k in range(10)))
for name, v in values.items():
    print(f"  {name:<22} " + "".join(f"{v[digit == k].mean():7.2f}" for k in range(10)))
print("\nshare of each digit in the best model, percent; last column: effective number of samples")
print(f"  {'reference':<22} " + "".join(f"{100 * np.mean(digit == k):7.1f}" for k in range(10)))
for price in (1.0, 0.5, 0.3):
    for name, v in values.items():
        w = np.exp((v - v.max()) / price)
        w = w / w.sum()
        print(f"  {f'{name}, price {price:g}':<22} " + "".join(f"{100 * w[digit == k].sum():7.1f}" for k in range(10))
              + f"{1 / (w ** 2).sum():9.0f}")
