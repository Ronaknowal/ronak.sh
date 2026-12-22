"""Three ways of pairing noise with data, on a two-dimensional toy.

Data: eight round clusters (sd 0.25) on a circle of radius 2.5, equally likely.
Noise: N(0, I). Time runs from t = 0 (noise) to t = 1 (data).

  1-rectified flow  independent pairs (plain flow matching with straight paths)
  minibatch OT      pairs chosen inside each batch of 256 to make the total squared length least
  2-rectified flow  each noise draw paired with the point the 1-rectified flow carries it to (reflow)

Every model is the same network trained for 8,000 Adam steps. They are compared by the
Wasserstein-2 distance between 2,000 samples and 2,000 fresh data points after 1, 2, 4
and 100 Euler steps, and by Liu et al.'s straightness S. Writes fm-2d-runs.json.
"""
import json
import math

import torch

from fm_core import VelocityNet, euler, straightness, train, w2

torch.set_num_threads(4)
RADIUS, SD = 2.5, 0.25


def draw(n, g):
    k = torch.randint(8, (n,), generator=g)
    angle = 2 * math.pi * k / 8
    centres = torch.stack([RADIUS * torch.cos(angle), RADIUS * torch.sin(angle)], 1)
    return centres + SD * torch.randn(n, 2, generator=g)


g = torch.Generator().manual_seed(0)
data, test = draw(20000, g), draw(2000, g)
floor = [w2(test, draw(2000, g)) for _ in range(5)]
print(f'W2 between 2,000 data points and 2,000 more, five draws: {min(floor):.3f} to {max(floor):.3f}')

z = torch.randn(2000, 2, generator=torch.Generator().manual_seed(5))   # the same starts for every model
steps = [1, 2, 4, 100]
models, runs = {}, {}

torch.manual_seed(1)
models['1-rectified'] = VelocityNet(2)
train(models['1-rectified'], data, 8000, seed=1)

torch.manual_seed(2)
models['minibatch OT'] = VelocityNet(2)
train(models['minibatch OT'], data, 8000, seed=2, coupling='ot')

# reflow: 20,000 new noise draws, each carried to its end point by the 1-rectified flow (100 Euler steps)
z_pairs = torch.randn(20000, 2, generator=torch.Generator().manual_seed(7))
x_pairs = euler(models['1-rectified'], z_pairs, 100)
torch.manual_seed(3)
models['2-rectified'] = VelocityNet(2)
train(models['2-rectified'], x_pairs, 8000, seed=3, noise=z_pairs)

x_indep = data[torch.randint(len(data), (20000,), generator=torch.Generator().manual_seed(8))]
print('\nmean squared length of a pair, |x - z|^2')
print(f'  independent pairs                     {((x_indep - z_pairs) ** 2).sum(1).mean():.3f}')
print(f'  noise and its 1-rectified end point   {((x_pairs - z_pairs) ** 2).sum(1).mean():.3f}')

print('\nW2 to fresh data after N Euler steps          N = 1   N = 2   N = 4   N = 100   straightness S')
for name, model in models.items():
    row, runs[name] = [], {}
    for n in steps:
        x, path = euler(model, z, n, keep=True)
        row.append(w2(x, test))
        every = max(1, n // 20)
        runs[name][str(n)] = {
            'samples': [[round(float(a), 2), round(float(b), 2)] for a, b in x[:400]],
            'paths': [[[round(float(a), 2), round(float(b), 2)] for a, b in path[::every, i]] for i in range(12)],
            'w2': round(row[-1], 3),
        }
    s = straightness(model, z[:1000])
    runs[name]['straightness'] = round(s, 3)
    print(f'{name:<44}' + ''.join(f'{v:8.3f}' for v in row[:3]) + f'{row[3]:10.3f}{s:13.3f}')

with open('fm-2d-runs.json', 'w') as f:
    json.dump({'floor': [round(min(floor), 3), round(max(floor), 3)], 'runs': runs}, f, separators=(',', ':'))
print('saved fm-2d-runs.json')
