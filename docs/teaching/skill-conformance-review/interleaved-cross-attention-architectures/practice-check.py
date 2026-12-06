"""Recomputes every number in the ten practice solutions. Needs NumPy and PyTorch."""
import numpy as np
import torch
from torch.nn.functional import scaled_dot_product_attention as sdpa

p = np.array([4, 3, 2, 1]); v = np.array([[10, 0], [0, 5], [5, 5], [0, 20]])
print(1, p / 10 @ v, np.array([4, 0, 2, 1]) / 7 @ v)
print(2, 'joined', 6 * 20, 'keys joined', 6 * 10, 'shares', 6 * 90 * 250)
print(3, 'allowed', 15, 'mixed', 3 * 2)
X, T = np.array([1., 2.]), 0.
for F in ([2., -1.], [2., 1.]):
    F = np.array(F); g = X @ F; a = -.1 * g; Y = X + np.tanh(a) * F
    print(4, 'loss', X @ X / 2, 'gradient', g, 'alpha', a, 'Y', Y, 'loss', Y @ Y / 2)
print(5, 'rows', 300 * 4 * 3, 'per product', 12, 'test rows', 60 * 12, 'share of photos', 55)
per = 2 * 3 * 768 * 4
print(6, 'prefix', per * 40 * 500, 'separate', per * 10 * 500, 'per row', per * 10, 'rows', 20_000_000 // (per * 10), per * 10 * 108)
for m in ((9, 6, 4, 1), (9, 5, 5, 1)): print(7, sum(m), max(m), sum(x > 5.5 for x in m))
print(8, .07 * 500, 4 * 576, 8 * 64, 4 * 576 / (8 * 64))
s = np.array([.6, .2, .2])
for last in (3., 5.):
    V = np.array([4., 0., last]); o = s @ V; G = o - 1; print(9, 'answer', o, 'G', G, 'value', s * G, 'score', s * (G * V - G * o))
q = torch.zeros(1, 1, 2); k = torch.zeros(1, 3, 2); V = torch.eye(3)[None]
allowed = torch.tensor([[True, True, False]])
print(10, 'float mask', sdpa(q, k, V, attn_mask=allowed.float()), 'Boolean mask', sdpa(q, k, V, attn_mask=allowed))
