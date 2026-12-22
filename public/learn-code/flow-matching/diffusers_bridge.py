"""The lesson's Euler sampler beside FlowMatchEulerDiscreteScheduler from Hugging Face diffusers.

The model is the exact velocity field of the two-bump data, so nothing is downloaded and
every difference comes from the sampler. diffusers counts the other way: its sigma is 1 at
the noise and 0 at the data, x_sigma = (1 - sigma) x + sigma z, and the model output is the
derivative along sigma, z - x. With the lesson's t (0 noise, 1 data):
    sigma = 1 - t,   model_output = -velocity,   timestep passed to the model = 1000 * sigma.
"""
import numpy as np
import torch
import diffusers
from diffusers import FlowMatchEulerDiscreteScheduler

from fm_1d import euler, share_below_zero, velocity, w1_to_data

print(f'diffusers {diffusers.__version__}, torch {torch.__version__}')
s = FlowMatchEulerDiscreteScheduler()
print(f'defaults: num_train_timesteps {s.config.num_train_timesteps}, shift {s.config.shift}, '
      f'use_dynamic_shifting {s.config.use_dynamic_shifting}')

z = torch.randn(20000, generator=torch.Generator().manual_seed(0), dtype=torch.float64)
x_data = torch.tensor([-1.0, 0.8], dtype=torch.float64)
noisy = s.scale_noise(x_data, torch.tensor([s.timesteps[300].item()] * 2), noise=torch.tensor([0.5, 0.5], dtype=torch.float64))
sig = s.sigmas[300].item()
print(f'scale_noise at sigma {sig:.3f}: {noisy.tolist()} ; lesson x_t at t = {1 - sig:.3f}: '
      f'{((sig) * 0.5 + (1 - sig) * x_data).tolist()}')


def run(scheduler, x):
    """The pipeline's loop with the exact field as the model."""
    for t in scheduler.timesteps:
        sigma = t.item() / 1000
        out = -torch.from_numpy(velocity(x.numpy(), 1 - sigma))
        x = scheduler.step(out, t, x).prev_sample.to(torch.float64)
    return x


def summary(x):
    x = np.asarray(x)
    return f'below 0 {share_below_zero(x):.3f}, W1 {w1_to_data(x):.4f}'


print('\nset_timesteps(10), the default way:')
s = FlowMatchEulerDiscreteScheduler()
s.set_timesteps(10)
print('  sigmas ' + ' '.join(f'{v:.3f}' for v in s.sigmas.tolist()))
x = run(s, z.clone())
print(f'  scheduler loop: {summary(x)}')
nine, ten = euler(velocity, z.numpy(), 9), euler(velocity, z.numpy(), 10)
print(f'  lesson Euler, 10 equal steps: {summary(ten)}; 9 equal steps: {summary(nine)}')
print(f'  largest difference per sample from the scheduler loop: 9 equal steps {np.abs(x.numpy() - nine).max():.3f}, '
      f'10 equal steps {np.abs(x.numpy() - ten).max():.2f}')

print('\nequal steps passed explicitly, sigmas = 1, 0.9, ..., 0.1:')
s = FlowMatchEulerDiscreteScheduler()
s.set_timesteps(sigmas=np.linspace(1, 0, 11)[:-1].tolist())
x = run(s, z.clone())
mine = euler(velocity, z.numpy(), 10)
print(f'  scheduler loop: {summary(x)}; largest difference from the lesson loop {np.abs(x.numpy() - mine).max():.1e}')

print('\nshift = 3 (the Stable Diffusion 3 setting), 10 steps:')
s = FlowMatchEulerDiscreteScheduler(shift=3.0)
s.set_timesteps(10)
print('  sigmas ' + ' '.join(f'{v:.3f}' for v in s.sigmas.tolist()))
print(f'  scheduler loop: {summary(run(s, z.clone()))}')
