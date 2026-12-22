"""The paper's sizes, its shift and its width floors, and the same shift in Hugging Face diffusers."""
import math

import torch
from diffusers import FlowMatchEulerDiscreteScheduler

from rae_core import shift

print("latents of a 256 x 256 image (the image itself has 256 x 256 x 3 = 196,608 numbers)")
for name, tokens, n in (("SD-VAE", 32 * 32, 4), ("DINOv2-S", 256, 384), ("DINOv2-B", 256, 768), ("DINOv2-L", 256, 1024)):
    print(f"  {name:<9} {tokens:5d} x {n:4d} = {tokens * n:7,}   shift against 4,096 numbers: sqrt({tokens * n / 4096:g}) = {math.sqrt(tokens * n / 4096):.2f}")

print("\nfloor of the loss for one image, 1 - width / n (0 when the width is at least n)")
print("  width      n = 384   n = 768   n = 1024")
for name, width in (("DiT-S", 384), ("DiT-B", 768), ("DiT-L", 1024), ("DiT-XL", 1152)):
    print(f"  {name:<7}{width:5d}" + "".join(f"{max(0, 1 - width / n):8.3f}  " for n in (384, 768, 1024)))

scheduler = FlowMatchEulerDiscreteScheduler(num_train_timesteps=1000, shift=4.0)
scheduler.set_timesteps(sigmas=torch.linspace(1, 0.1, 10).numpy())
ours = torch.cat([shift(torch.linspace(1, 0.1, 10), 4.0), torch.zeros(1)])
print("\nnoise levels of 10 Euler steps, shift 4")
print("  ours      ", " ".join(f"{float(v):.3f}" for v in ours))
print("  diffusers ", " ".join(f"{float(v):.3f}" for v in scheduler.sigmas))
velocity, x = torch.ones(1, 4, 64), torch.zeros(1, 4, 64)
stepped = scheduler.step(velocity, scheduler.timesteps[0], x).prev_sample
print(f"  one step with velocity 1 moves x by {float(stepped[0, 0, 0]):.4f}; ours {float(ours[1] - ours[0]):.4f}")
