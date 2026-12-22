"""One straight path by hand, then the many paths that pass through one point.

Time runs from t = 0 (noise z) to t = 1 (data x); the path of a pair is
x_t = (1 - t) z + t x and its velocity is x - z.
"""
import numpy as np

from fm_1d import pair_velocities, velocity

# one pair
z, x = -0.6, 0.9
print(f'one pair: z = {z}, x = {x}, velocity x - z = {x - z}')
for t in [0, 0.25, 0.5, 0.75, 1]:
    print(f'  t = {t:<4}  x_t = {(1 - t) * z + t * x:+.3f}')

# six data points; which pairs pass through x_t = -0.2 at t = 0.5?
t, point = 0.5, -0.2
xs = np.array([-1.15, -1.0, -0.85, 0.6, 0.8, 1.0])
zs = (point - t * xs) / (1 - t)                  # the noise each data point needs
w = np.exp(-zs ** 2 / 2)                           # how likely that noise is
w = w / w.sum()
print(f'\nsix data points, paths through x_t = {point} at t = {t}')
print('   data x   noise z needed   velocity x - z   share of the pairs')
for a, b, c in zip(xs, zs, w):
    print(f'{a:9.2f} {b:14.2f} {a - b:16.2f} {c:16.3f}')
print(f'best single velocity (weighted average): {w @ (xs - zs):.4f}')

# the whole two-bump data
r, mu, s2 = pair_velocities(point, t)
print(f'\nall of the data, paths through x_t = {point} at t = {t}')
for k, name in enumerate(['left bump', 'right bump']):
    print(f'  {name}: share {r[k]:.3f}, velocities around {mu[k]:+.3f} (sd {np.sqrt(s2[k]):.3f})')
print(f'  average velocity u_t(x_t) = {velocity(np.array([point]), t)[0]:.4f}')
