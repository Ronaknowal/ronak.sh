"""The predictor-corrector sampler for the VE SDE, written out and run through the
ScoreSdeVeScheduler of Hugging Face diffusers with the same noise draws.
The "network" is the exact score of the two-bump data, so any difference comes from
the sampler code. No weights are downloaded."""
import diffusers
import numpy as np
import torch
from diffusers import ScoreSdeVeScheduler

from sde_1d import MEANS, SDS, WEIGHTS, share_below_zero, w1_to_data

SIGMA_MIN, SIGMA_MAX, N, R = 0.01, 4.0, 1000, 0.16


def score(x, sigma):
    """Exact score of the data plus N(0, sigma^2 - sigma_min^2) noise, as the VE SDE makes it."""
    var = torch.tensor(SDS ** 2, dtype=x.dtype) + sigma ** 2 - SIGMA_MIN ** 2
    m, w = torch.tensor(MEANS, dtype=x.dtype), torch.tensor(WEIGHTS, dtype=x.dtype)
    log_own = torch.log(w) - 0.5 * (x[..., None] - m) ** 2 / var - 0.5 * torch.log(var)
    own = torch.softmax(log_own, -1)
    return (own * (m - x[..., None]) / var).sum(-1)


print(f'diffusers {diffusers.__version__}, torch {torch.__version__}')
default = ScoreSdeVeScheduler()
print('defaults: ' + ', '.join(f'{k} {default.config[k]}' for k in
                                ['num_train_timesteps', 'snr', 'sigma_min', 'sigma_max', 'sampling_eps', 'correct_steps']))

scheduler = ScoreSdeVeScheduler(num_train_timesteps=N, snr=R, sigma_min=SIGMA_MIN, sigma_max=SIGMA_MAX)
scheduler.set_timesteps(N)
scheduler.set_sigmas(N)
index = (scheduler.timesteps * (N - 1)).long()
print(f'time grid: {N} values from {scheduler.timesteps[0]:.0f} to {scheduler.timesteps[-1]:.0e}; '
      f'step_pred turns t into index (t * {N - 1}) rounded down: '
      f'{int((index == torch.arange(N - 1, -1, -1)).sum())} of {N} land on the intended noise level')


def library(x, generator):
    """The loop of diffusers' ScoreSdeVePipeline, with the exact score as the model."""
    for i, t in enumerate(scheduler.timesteps):
        sigma = scheduler.sigmas[i]
        for _ in range(scheduler.config.correct_steps):
            x = scheduler.step_correct(score(x, sigma), x, generator=generator).prev_sample
        out = scheduler.step_pred(score(x, sigma), t, x, generator=generator)
        x, mean = out.prev_sample, out.prev_sample_mean
    return mean


def scratch(x, generator, corrector_first=True):
    """The same sampler written out. Predictor: x <- x + (s_i^2 - s_{i-1}^2) score + sqrt(s_i^2 - s_{i-1}^2) z,
    Song et al.'s reverse-diffusion step. Corrector: one Langevin step of size 2 (r |z| / |score|)^2."""
    sig = torch.exp(torch.linspace(np.log(SIGMA_MIN), np.log(SIGMA_MAX), N))      # discrete levels, smallest first
    level = lambda i: sig[N - 1 - i]
    below = lambda i: sig[N - 2 - i] if i < N - 1 else torch.tensor(0.0)

    def correct(x, s_cont):
        z = torch.randn(x.shape, generator=generator)
        s = score(x, s_cont)
        eps = 2 * (R * z.norm(dim=-1).mean() / s.norm(dim=-1).mean()) ** 2
        return x + eps * s + (2 * eps).sqrt() * z

    for i in range(N):
        s_cont = scheduler.sigmas[i]
        if corrector_first:
            x = correct(x, s_cont)
        step = level(i) ** 2 - below(i) ** 2
        mean = x + step * score(x, s_cont)
        x = mean + step.sqrt() * torch.randn(x.shape, generator=generator)
        if not corrector_first and i < N - 1:
            x = correct(x, scheduler.sigmas[i + 1])
    return mean


start = SIGMA_MAX * torch.randn(20000, 1, generator=torch.Generator().manual_seed(0))
a = library(start.clone(), torch.Generator().manual_seed(1))
b = scratch(start.clone(), torch.Generator().manual_seed(1))
print(f'20,000 samples, scheduler loop against the scratch loop, same noise: largest difference {(a - b).abs().max():.1e}')
c = scratch(start.clone(), torch.Generator().manual_seed(1), corrector_first=False)
print('\n                                         below 0      W1')
for name, x in [('diffusers (corrector, then predictor)', a), ('paper order (predictor, then corrector)', c)]:
    x = x.double().numpy().ravel()
    print(f'{name:40s} {share_below_zero(x):7.3f} {w1_to_data(x):8.4f}')
