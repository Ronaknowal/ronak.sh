"""The solvers of samplers.py against the schedulers of Hugging Face diffusers.

The schedulers are handed the lesson's own frozen denoiser. The EDM schedulers use sigma directly;
the others use a discrete variance-preserving schedule, whose x is ours divided by sqrt(1 + sigma^2)
in DPMSolverMultistepScheduler.
"""
import numpy as np
import torch
from diffusers import (DPMSolverMultistepScheduler, EDMDPMSolverMultistepScheduler, EDMEulerScheduler,
                       HeunDiscreteScheduler)
from scipy.special import ndtri
from net import SIGMA_DATA, load
from samplers import dpmpp_2m, euler, grid, heun

D = load("silu-0")
u = (np.arange(1000) + 0.5) / 1000
z = ndtri(u)
gap = lambda a, b: f"largest difference {np.max(np.abs(a - b)):.1e}"


def edm(scheduler, steps):
    scheduler.set_timesteps(steps)
    x = torch.tensor(80.0 * z)
    for i, t in enumerate(scheduler.timesteps):
        s = float(scheduler.sigmas[i])
        skip, out = SIGMA_DATA**2 / (s**2 + SIGMA_DATA**2), s * SIGMA_DATA / np.sqrt(s**2 + SIGMA_DATA**2)
        F = (torch.tensor(D(x.numpy(), s)) - skip * x) / out  # the raw network output the scheduler expects
        scheduler.scale_model_input(x, t)
        x = scheduler.step(F, t, x).prev_sample
    return x.numpy()


common = dict(sigma_min=0.002, sigma_max=80.0, sigma_data=SIGMA_DATA)
print("EDM schedulers, 16 steps, Karras grid from 80 to 0.002, then 0")
ours = grid("karras 7", 16)
print("  EDMEulerScheduler              ", gap(edm(EDMEulerScheduler(**common), 16), euler(D, 80 * z, ours)[0]))
print("  EDMDPMSolverMultistepScheduler ", gap(edm(EDMDPMSolverMultistepScheduler(**common), 16), dpmpp_2m(D, 80 * z, ours)[0]))

kw = dict(beta_start=1e-4, beta_end=0.02, prediction_type="sample", use_karras_sigmas=True)
sch = HeunDiscreteScheduler(clip_sample=False, **kw)
sch.set_timesteps(16)
x = torch.tensor(float(sch.sigmas[0]) * z)
for i, t in enumerate(sch.timesteps):
    s = float(sch.sigmas[i])
    x = sch.step(torch.tensor(D(x.numpy(), s)), t, x).prev_sample
levels = np.append(sch.sigmas.numpy()[:-1][[0] + list(range(1, len(sch.sigmas) - 1, 2))], 0.0).astype(float)
print(f"\nHeunDiscreteScheduler, 16 steps: {len(sch.timesteps)} model calls, first level {levels[0]:.1f}")
print("  against heun()                 ", gap(x.numpy(), heun(D, levels[0] * z, levels)[0]))

print("\nDPMSolverMultistepScheduler with use_karras_sigmas=True")
print("steps   told the exact level   told the level of the rounded timestep")
for steps in (16, 32, 64, 128, 256):
    row, end = f"{steps:<8d}", []
    for rounded in (False, True):
        sch = DPMSolverMultistepScheduler(**kw)
        sch.set_timesteps(steps)
        table = np.sqrt((1 - sch.alphas_cumprod.numpy()) / sch.alphas_cumprod.numpy())
        first = float(sch.sigmas[0])
        x = torch.tensor(first * z / np.sqrt(1 + first**2))
        for i, t in enumerate(sch.timesteps):
            s = float(sch.sigmas[i])
            told = float(table[int(t)]) if rounded else s
            x = sch.step(torch.tensor(D(x.numpy() * np.sqrt(1 + s**2), told)), t, x).prev_sample
        end.append(x.numpy())
    levels = sch.sigmas.numpy().astype(float)
    fine = heun(D, first * z, np.append(grid("karras 7", 1024, smin=levels[-2], smax=first, zero=False), 0.0))[0]
    mine = dpmpp_2m(D, first * z, levels)[0]
    print(row + f"{np.mean(np.abs(end[0] - fine)):<23.4f}{np.mean(np.abs(end[1] - fine)):<23.4f}{gap(end[0], mine)} from dpmpp_2m()")
