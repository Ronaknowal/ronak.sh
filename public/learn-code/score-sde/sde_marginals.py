"""The forward SDEs of the lesson: the VP SDE as the limit of DDPM's noising steps,
and the closed-form kernels of the VE and VP SDEs checked against simulation."""
import numpy as np

from sde_1d import VE, VP, draw

# ---------------------------------------------------------------- DDPM's steps and the VP SDE
N = 1000
betas = np.linspace(1e-4, 0.02, N)           # Ho et al.'s linear schedule
alpha_bar = np.cumprod(1 - betas)
vp = VP(beta_min=0.1, beta_max=20.0)        # beta(t) = N * beta_i at t = i / N
print('DDPM step i and VP time t = i / N')
print('     i      t   N * beta_i   beta(t)   DDPM alpha_bar_i   exp(-integral of beta)')
for i in [1, 100, 250, 500, 750, 1000]:
    t = i / N
    print(f'{i:6d} {t:6.3f} {N * betas[i - 1]:12.3f} {vp.beta(t):9.3f} {alpha_bar[i - 1]:18.5f} {np.exp(-vp.integral(t)):23.5f}')

# ---------------------------------------------------------------- the kernels against simulation
rng = np.random.default_rng(0)
x0 = draw(100_000, rng)
spread = x0.max() - x0.min()
print(f'\n100,000 data points: largest distance between two of them {spread:.2f}; the VE SDE uses sigma_max = {VE().sigma_max:g}')
print('\nEuler-Maruyama with 2,000 steps from t = 0 against the closed-form kernel')
print('SDE    t     simulated mean / variance     closed form mean / variance')
for name, sde in [('VE', VE()), ('VP', vp)]:
    x, steps, h = x0.copy(), 2000, 1 / 2000
    keep = {500: 0.25, 1000: 0.5, 2000: 1.0}
    for k in range(1, steps + 1):
        t = (k - 1) * h
        x = x + sde.f(x, t) * h + sde.g(t) * np.sqrt(h) * rng.standard_normal(x.shape)
        if k in keep:
            t = keep[k]
            scale, var = sde.kernel(t)
            mean = scale * x0.mean()
            total = scale ** 2 * x0.var() + var
            print(f'{name}  {t:5.2f}   {x.mean():10.4f} / {x.var():9.4f}   {mean:14.4f} / {total:9.4f}')
