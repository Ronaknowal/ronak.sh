"""A score-based model of real data: scikit-learn's 8 x 8 handwritten digits under the
VP SDE. Train a time-conditional score network with denoising score matching, sample
500 images three ways (reverse SDE, predictor-corrector, probability-flow ODE), check
them with a classifier and nearest-image distances, and compute the likelihood of the
held-out images through the ODE. Writes digits-sde-samples.json."""
import json
import math

import numpy as np
import torch
from sklearn.datasets import load_digits
from sklearn.linear_model import LogisticRegression

from score_sde_core import VP, ScoreNet, dsm_loss, flow_ode, log_likelihood, reverse_sde

torch.manual_seed(0)
digits = load_digits()
levels = digits.data.astype(int)                     # grey levels 0..16
order = np.random.default_rng(0).permutation(len(levels))
train_idx, test_idx = order[:1500], order[1500:]
print(f'images: {len(levels)}, train {len(train_idx)}, test {len(test_idx)}; 64 pixels with 17 grey levels')


def to_unit(v, u):
    """Uniform dequantisation: level v plus u in [0, 1), scaled from [0, 17) to [-1, 1)."""
    return (v + u) / 17 * 2 - 1


train_levels = torch.tensor(levels[train_idx], dtype=torch.float64)
model = ScoreNet(VP(), dim=64, hidden=256, depth=3)
optimiser = torch.optim.Adam(model.parameters(), lr=1e-3)
generator = torch.Generator().manual_seed(1)
running = 0.0
for step in range(1, 40001):
    batch = train_levels[torch.randint(0, 1500, (256,), generator=generator)]
    x0 = to_unit(batch, torch.rand(batch.shape, generator=generator, dtype=torch.float64))
    loss = dsm_loss(model, x0, generator=generator)
    optimiser.zero_grad()
    loss.backward()
    optimiser.step()
    running += loss.item()
    if step % 10000 == 0:
        print(f'step {step}: mean loss over the last 10000 steps {running / 10000:.4f}')
        running = 0.0
model.eval()

pixels = levels / 8.0 - 1.0                          # the classifier sees levels scaled as in the DDPM lesson
classifier = LogisticRegression(max_iter=5000).fit(pixels[train_idx], digits.target[train_idx])
print(f'\nclassifier trained on the training images: test accuracy {classifier.score(pixels[test_idx], digits.target[test_idx]):.3f}')


def report(name, images, extra=''):
    prob = classifier.predict_proba(np.clip(images, -1, 1))
    counts = np.bincount(prob.argmax(1), minlength=10)
    d = np.sqrt(((images[:, None, :] - pixels[train_idx][None, :, :]) ** 2).mean(-1)).min(1)
    print(f'{name:<22} sure (p > 0.9) for {np.mean(prob.max(1) > 0.9):.3f}; nearest training image: '
          f'median {np.median(d):.3f}, smallest {d.min():.3f}{extra}')
    print(f'{"":<22} counts by digit 0-9: {counts.tolist()}')
    return prob


report('test images', pixels[test_idx])
runs = {}
start = VP().prior((500, 64), torch.Generator().manual_seed(2))
x = reverse_sde(model, start.clone(), 1000, torch.Generator().manual_seed(3))
runs['sde'] = (x.numpy(), report('reverse SDE, N = 1000', x.numpy(), '; 1000 evaluations'))  # one per step
x = reverse_sde(model, start.clone(), 500, torch.Generator().manual_seed(3), corrector_steps=1)
runs['pc'] = (x.numpy(), report('PC, N = 500, 1 corr.', x.numpy(), '; 999 evaluations'))  # 500 steps, 499 corrections
x, ode_nfe = flow_ode(model, start.clone())
runs['ode'] = (x.numpy(), report('flow ODE (RK45)', x.numpy(), f'; {ode_nfe} evaluations'))

# ---------------------------------------------------------------- likelihood through the ODE

def bits_per_pixel(index, seed):
    """Bits per pixel from the ODE's density at one dequantised point per image. Averaged over the
    uniform noise, log density + 64 log(2/17) is a lower bound on the log-probability of the grey
    levels (Jensen's inequality), so these numbers estimate an upper bound on the true cost."""
    v = torch.tensor(levels[index], dtype=torch.float64)
    x0 = to_unit(v, torch.rand(v.shape, generator=torch.Generator().manual_seed(seed), dtype=torch.float64))
    log_p, nfe = log_likelihood(model, x0, t_start=1e-5)
    return (-(log_p + 64 * math.log(2 / 17)) / (64 * math.log(2))).numpy(), nfe


print('\nbits per pixel through the ODE    mean   median   largest   share above 4.087')
for name, index, seed in [('297 held-out images', test_idx, 4), ('297 training images', train_idx[:297], 5)]:
    bits, nfe = bits_per_pixel(index, seed)
    print(f'{name:30s} {bits.mean():8.3f} {np.median(bits):8.3f} {bits.max():9.2f} {np.mean(bits > math.log2(17)):12.3f}'
          f'   ({nfe} evaluations)')
counts = np.stack([np.bincount(levels[train_idx][:, j], minlength=17) for j in range(64)]) + 1.0
freq = counts / counts.sum(1, keepdims=True)
independent = -np.log2(freq[np.arange(64), levels[test_idx]]).mean()
print(f'each pixel on its own, counted from the training images: {independent:.3f} bits per pixel on the held-out images')
print(f'storing every level with no model at all: {math.log2(17):.3f} bits per pixel')

show = range(24)
out = {name: {'samples': [[round(float(p), 3) for p in images[i]] for i in show],
              'labels': [int(prob[i].argmax()) for i in show],
              'sure': [round(float(prob[i].max()), 3) for i in show]}
       for name, (images, prob) in runs.items()}
out['ode']['evaluations'] = int(ode_nfe)
with open('digits-sde-samples.json', 'w') as f:
    json.dump(out, f, separators=(',', ':'))
print('saved digits-sde-samples.json')
