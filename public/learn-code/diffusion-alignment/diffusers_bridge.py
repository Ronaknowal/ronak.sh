"""The same decision in the diffusers library: DDIMScheduler with eta = 1 makes the jump of
align_core.Steps, so its mean and spread give the log-probability DDPO needs."""
import torch
from diffusers import DDIMScheduler

from align_core import Steps, log_prob
from ddpm_core import Schedule, linear_betas
from two_bumps import load_reference

torch.set_num_threads(1)
steps, model = Steps(Schedule(linear_betas(1000)), 25), load_reference()
library = DDIMScheduler(num_train_timesteps=1000, beta_start=1e-4, beta_end=0.02, beta_schedule="linear",
                        clip_sample=False, set_alpha_to_one=True, timestep_spacing="trailing")
library.set_timesteps(25)
print("library step numbers", library.timesteps[:3].tolist(), "...", library.timesteps[-2:].tolist(),
      "(ours are one higher)")

g = torch.Generator().manual_seed(0)
x, gap_mean, gap_logp, total = torch.randn(1000, 1, generator=g), 0.0, 0.0, 0.0
with torch.no_grad():
    for i, step in enumerate(library.timesteps):
        eps = model(x, torch.full((1000,), int(step) + 1))
        z = torch.randn(x.shape, generator=g)
        theirs = library.step(eps, step, x, eta=1.0, variance_noise=z).prev_sample
        mean = steps.mean(model, x, torch.full((1000,), i))
        gap_mean = max(gap_mean, float((mean + steps.sigma[i] * z - theirs).abs().max()))
        if steps.sigma[i] > 0:
            spread = library._get_variance(int(step), int(step) - 40) ** 0.5
            their_mean = library.step(eps, step, x, eta=1.0, variance_noise=torch.zeros_like(x)).prev_sample
            a, b = log_prob(theirs, mean, steps.sigma[i]), log_prob(theirs, their_mean, spread)
            gap_logp = max(gap_logp, float((a - b).abs().max()))
        x = theirs
print(f"largest difference between the two samplers over 25 jumps {gap_mean:.1e}")
print(f"largest difference in log-probability {gap_logp:.1e}")
print(f"mean of the 1,000 samples {float(x.mean()):.3f}, share left of zero {float((x < 0).float().mean()):.3f}")
