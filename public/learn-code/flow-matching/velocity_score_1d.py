"""The velocity field of the straight-line path, rewritten through the score and through
a denoiser's two guesses, and one Euler step beside one deterministic DDIM step.

Time runs from t = 0 (noise) to t = 1 (data): x_t = (1 - t) z + t x.
Seen as a diffusion, x_t is the data scaled by alpha = t plus noise of size sigma = 1 - t.
"""
import numpy as np

from fm_1d import MEANS, SDS, path_parts, responsibilities, score, velocity

grid = np.linspace(-2.5, 2.5, 501)
print('velocity three ways on 501 points from -2.5 to 2.5: largest difference from E[x - z | x_t]')
print('     t   (x_t + (1 - t) score) / t   E[x | x_t] - E[z | x_t]')
for t in [0.1, 0.3, 0.5, 0.7, 0.9]:
    direct = velocity(grid, t)
    from_score = (grid + (1 - t) * score(grid, t)) / t
    m, v, _ = path_parts(t)
    x_hat = (responsibilities(grid, t) * (MEANS + t * SDS ** 2 / v * (grid[:, None] - m))).sum(-1)   # E[x | x_t]
    z_hat = (grid - t * x_hat) / (1 - t)                                                          # E[z | x_t]
    print(f'{t:6.1f} {np.abs(from_score - direct).max():29.1e} {np.abs(x_hat - z_hat - direct).max():25.1e}')

print('\none step from t to s, from the point x_t = 0.3:')
print('     t      s   Euler on the velocity   DDIM (eta = 0) with alpha = t, sigma = 1 - t   difference')
for t, s in [(0.2, 0.5), (0.5, 0.6), (0.8, 0.95)]:
    x = np.array([0.3])
    euler = x + (s - t) * velocity(x, t)
    m, v, _ = path_parts(t)
    x_hat = (responsibilities(x, t) * (MEANS + t * SDS ** 2 / v * (x[:, None] - m))).sum(-1)
    eps_hat = (x - t * x_hat) / (1 - t)
    ddim = s * x_hat + (1 - s) * eps_hat            # keep the guessed noise, move the guessed data
    print(f'{t:6.1f} {s:6.2f} {euler[0]:23.6f} {ddim[0]:46.6f} {abs(euler - ddim)[0]:12.1e}')
