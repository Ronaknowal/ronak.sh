"""Multistep consistency sampling with Hugging Face diffusers' CMStochasticIterativeScheduler.

The model handed to the scheduler is the exact consistency function of the two bumps, so
nothing is downloaded and any difference from the scratch loop comes from the sampler
code. The scheduler expects the raw network output F, not the consistency function f, so
the wrapper converts: F = (f - c_skip x) / c_out.
"""
import diffusers
import numpy as np
import torch
from diffusers import CMStochasticIterativeScheduler

import two_bumps as tb


def make_model(scheduler):
    """Wrap the exact consistency function as the scheduler's model: (scaled input, t) -> F."""
    sd, smin = scheduler.config.sigma_data, scheduler.config.sigma_min

    def model(scaled, t):
        sigma = float(np.exp(float(t) / 250.0))  # undo sigma_to_t: t = 1000 * 0.25 * log(sigma)
        x = scaled.double() * np.sqrt(sigma**2 + sd**2)  # undo scale_model_input
        c_skip = sd**2 / ((sigma - smin) ** 2 + sd**2)
        c_out = (sigma - smin) * sd / np.sqrt(sigma**2 + sd**2)
        f = torch.tensor(tb.exact_map(x.numpy(), sigma), dtype=torch.float64)
        return ((f - c_skip * x) / c_out).float()
    return model


def run_scheduler(timesteps, n, seed, clip):
    scheduler = CMStochasticIterativeScheduler(clip_denoised=clip)
    scheduler.set_timesteps(timesteps=timesteps)
    model, g = make_model(scheduler), torch.Generator().manual_seed(seed)
    x = torch.randn(n, 1, generator=g) * scheduler.init_noise_sigma
    for t in scheduler.timesteps:
        x = scheduler.step(model(scheduler.scale_model_input(x, t), t), t, x, generator=g).prev_sample
    return x.numpy()[:, 0], scheduler


def run_scratch(sigmas, n, seed):
    """Algorithm 1 of the paper with the same random draws: jump, then re-noise and jump."""
    g = torch.Generator().manual_seed(seed)
    x = (torch.randn(n, 1, generator=g) * float(sigmas[0])).double().numpy()[:, 0]
    x = tb.exact_map(x, float(sigmas[0]))
    for tau in sigmas[1:]:
        z = torch.randn(n, 1, generator=g).double().numpy()[:, 0]
        x = tb.exact_map(x + np.sqrt(tau**2 - tb.SIGMA_MIN**2) * z, tau)
    return x


print(f"diffusers {diffusers.__version__}, torch {torch.__version__}")
s = CMStochasticIterativeScheduler()
c = s.config
print(f"defaults: num_train_timesteps {c.num_train_timesteps}, sigma_min {c.sigma_min}, sigma_max {c.sigma_max}, "
      f"sigma_data {c.sigma_data}, rho {c.rho}, clip_denoised {c.clip_denoised}")
print(f"grid index 0 is sigma {float(s.sigmas[0]):.1f}; index {c.num_train_timesteps - 1} is sigma {float(s.sigmas[-1]):.3f}")

n = 20000
print(f"\n{n} samples; {1 - tb.cdf(1.0, 0.0):.3f} of the data lie above 1; W1 is measured to the data;\nclipping in float32 can leave values a few millionths above 1, so values above 1.001 are counted")
print("timesteps     sigmas visited            clip   largest difference   moved by more than 0.5   above 1.001      W1")
for timesteps in ([0], [22, 0]):
    for clip in (False, True):
        x, sched = run_scheduler(timesteps, n, 0, clip)
        visited = [float(v) for v in sched.sigmas[:-1]]
        scratch = run_scratch(visited, n, 0)
        print(f"{str(timesteps):<12}  {', '.join(f'{v:.3f}' for v in visited):<24}  {str(clip):<5}  "
              f"{np.abs(x - scratch).max():18.1e}   {np.mean(np.abs(x - scratch) > 0.5):22.3f}   {np.mean(x > 1.001):11.3f}   {tb.w1(x):7.4f}")
