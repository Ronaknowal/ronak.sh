"""Figure 2 (hidden setting): the eighteen drawn outcomes Y - X = Z + e must have
variance 1.25 given X alone and 0.25 within each Z group, as the labels state.
Mirrors the rescaling in BiasVarianceFigures.jsx. Run: python -B figure2-variance-check.py"""
from statistics import NormalDist, pvariance

raw = [-1.5932, -0.9674, -0.5895, -0.2822, 0, 0.2822, 0.5895, 0.9674, 1.5932]
assert all(abs(NormalDist().inv_cdf((i - 0.5) / 9) - z) < 1e-4 for i, z in enumerate(raw, 1))
scale = 0.5 / (sum(z * z for z in raw) / len(raw)) ** 0.5
noise = [z * scale for z in raw]
low, high = [-1 + e for e in noise], [1 + e for e in noise]
print('scale', round(scale, 6), 'given X', round(pvariance(low + high), 12),
      'Z=-1', round(pvariance(low), 12), 'Z=+1', round(pvariance(high), 12))
