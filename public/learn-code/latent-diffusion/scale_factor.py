"""Why the latents are rescaled before diffusion.

The forward process z_t = sqrt(abar_t) z_0 + sqrt(1 - abar_t) eps assumes data of about unit size.
If the latents have standard deviation s, the signal-to-noise ratio at step t is

    SNR_s(t) = s^2 abar_t / (1 - abar_t),

so the whole noise schedule slides. Part 1 prints where it slides to for the raw f = 4 latents,
for unit latents and for latents five times too small. Part 2 trains the same noise predictor on
the three versions for 6,000 steps and compares samples. Reads autoencoders.pt.
"""
import math

import numpy as np
import torch

from ldm_core import (Autoencoder, Denoiser, Judge, Schedule, as_images, as_pixels, ddim_sample, linear_betas,
                      load_digit_splits, train_denoiser)

torch.set_num_threads(4)
pixels, labels, train, val, test = load_digit_splits()
held = np.concatenate([val, test])
judge = Judge(pixels, labels, train)
sched = Schedule(linear_betas(1000))
ae = Autoencoder(4, 4)
ae.load_state_dict(torch.load("autoencoders.pt")[4])
ae.eval()
with torch.no_grad():
    raw, _ = ae.encode(as_images(pixels[train]))
first = raw[torch.randperm(len(train), generator=torch.Generator().manual_seed(0))[:128]]
unit = 1 / float(first.std())
versions = {"raw": 1.0, "unit": unit, "fifth": 0.2 * unit}

ab = sched.alpha_bar[1:].numpy()
print("part 1: the schedule as the latents see it (linear betas, T = 1000)")
print("  latents        sd      step where SNR = 1   steps with 0.1 < SNR < 10   signal left at T (sd x sqrt(abar_T))")
for name, mult in versions.items():
    s = float(raw.std()) * mult
    snr = s * s * ab / (1 - ab)
    cross = int(np.argmax(snr < 1)) + 1
    band = int(((snr > 0.1) & (snr < 10)).sum())
    print(f"  {name:<10} {s:7.3f}   {cross:18d}   {band:25d}   {s * math.sqrt(ab[-1]):.4f}")

print("\npart 2: the same noise predictor, 6,000 training steps on each version, 100 DDIM steps, three samplings")
print("  latents        sd      Frechet (three samplings)        mean     sure > 0.9")
for name, mult in versions.items():
    data = raw * mult
    torch.manual_seed(1)                     # the same initial weights for all three versions
    net = Denoiser(4, sched.T)
    net.load_state_dict(train_denoiser(net, sched, data, steps=6000, seed=1))
    net.eval()
    fds, sure = [], []
    for s in (10, 11, 12):
        z, _ = ddim_sample(net, sched, len(held), (4, 2, 2), S=100, generator=torch.Generator().manual_seed(s))
        with torch.no_grad():
            images = as_pixels(ae.decoder(z / mult))
        fds.append(judge.frechet(images, pixels[held]))
        sure.append(judge.sure(images))
    print(f"  {name:<10} {float(data.std()):7.3f}   {', '.join(f'{v:6.2f}' for v in fds)}   {np.mean(fds):10.2f}   {np.mean(sure):8.3f}")
