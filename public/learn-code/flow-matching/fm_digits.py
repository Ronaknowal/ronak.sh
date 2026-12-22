"""Flow matching and one round of reflow on real data: scikit-learn's 8 x 8 handwritten digits.

Train a velocity network on 1,500 images with straight-line pairs (1-rectified flow), then
pair 20,000 noise images with the images that flow carries them to and train a second network
on those pairs (2-rectified flow). Both sample 500 images from the same noise with 1 to 100
Euler steps; a classifier and the distance to the nearest training image judge them, as in the
DDPM and score-based lessons. Time runs from t = 0 (noise) to t = 1 (data).
Writes digits-fm-samples.json.
"""
import json

import numpy as np
import torch
from sklearn.datasets import load_digits
from sklearn.linear_model import LogisticRegression

from fm_core import VelocityNet, euler, rk45, straightness, train

torch.manual_seed(0)
torch.set_num_threads(4)
digits = load_digits()
levels = digits.data.astype(int)                     # grey levels 0..16
order = np.random.default_rng(0).permutation(len(levels))
train_idx, test_idx = order[:1500], order[1500:]
print(f'images: {len(levels)}, train {len(train_idx)}, test {len(test_idx)}; 64 pixels with 17 grey levels')

# each level spread over its bin and scaled to [-1, 1), as in the score-based lesson
u = torch.rand(len(train_idx), 64, generator=torch.Generator().manual_seed(1))
data = ((torch.tensor(levels[train_idx], dtype=torch.float32) + u) / 17 * 2 - 1)

pixels = levels / 8.0 - 1.0
classifier = LogisticRegression(max_iter=5000).fit(pixels[train_idx], digits.target[train_idx])
print(f'classifier trained on the training images: test accuracy {classifier.score(pixels[test_idx], digits.target[test_idx]):.3f}')


def judge(images):
    prob = classifier.predict_proba(np.clip(images, -1, 1))
    d = np.sqrt(((images[:, None, :] - pixels[train_idx][None, :, :]) ** 2).mean(-1)).min(1)
    return prob, np.mean(prob.max(1) > 0.9), np.median(d), np.bincount(prob.argmax(1), minlength=10)


_, sure, near, counts = judge(pixels[test_idx])
print(f'test images: sure (p > 0.9) for {sure:.3f}; nearest training image median {near:.3f}; counts {counts.tolist()}')

models = {}
torch.manual_seed(2)
models['1-rectified'] = VelocityNet(64, hidden=256)
log = train(models['1-rectified'], data, 40000, seed=3, report=(10000, 20000, 30000, 40000))
print('1-rectified flow, mean loss over the last 1,000 steps: ' + ', '.join(f'{l:.4f} at {s}' for s, l in log))

z_pairs = torch.randn(20000, 64, generator=torch.Generator().manual_seed(4))
x_pairs = euler(models['1-rectified'], z_pairs, 100)
torch.manual_seed(5)
models['2-rectified'] = VelocityNet(64, hidden=256)
log = train(models['2-rectified'], x_pairs, 40000, seed=6, noise=z_pairs, report=(10000, 20000, 30000, 40000))
print('2-rectified flow, mean loss over the last 1,000 steps: ' + ', '.join(f'{l:.4f} at {s}' for s, l in log))

x_indep = data[torch.randint(len(data), (20000,), generator=torch.Generator().manual_seed(7))]
print(f'mean squared length |x - z|^2 per pixel: independent pairs {((x_indep - z_pairs) ** 2).mean():.3f}, '
      f'reflow pairs {((x_pairs - z_pairs) ** 2).mean():.3f}')

z = torch.randn(500, 64, generator=torch.Generator().manual_seed(8))   # the same starts for every row
steps, out = [1, 2, 4, 10, 100], {}
print('\n500 samples from the same noise   sure (p > 0.9)   nearest training image (median)   digits seen')
for name, model in models.items():
    out[name] = {}
    for n in steps:
        x = euler(model, z, n).numpy()
        prob, sure, near, counts = judge(x)
        print(f'{name}, Euler, N = {n:<3d} {sure:15.3f} {near:22.3f} {int((counts > 0).sum()):24d}')
        if n in (1, 2, 4, 100):
            out[name][str(n)] = {'samples': [[round(float(p), 3) for p in x[i]] for i in range(24)],
                                 'labels': [int(prob[i].argmax()) for i in range(24)],
                                 'sure': [round(float(prob[i].max()), 3) for i in range(24)]}
    x, nfe = rk45(model, z)
    prob, sure, near, counts = judge(x.numpy())
    print(f'{name}, RK45, {nfe} calls {sure:12.3f} {near:22.3f} {int((counts > 0).sum()):24d}')
    print(f'{name}: straightness S = {straightness(model, z):.3f}')

with open('digits-fm-samples.json', 'w') as f:
    json.dump(out, f, separators=(',', ':'))
print('saved digits-fm-samples.json')
