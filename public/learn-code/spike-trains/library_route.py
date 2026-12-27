"""The ordinary library route for a rate estimate, checked against world.py.

numpy.histogram makes the bar histogram; scipy.ndimage.gaussian_filter1d smooths 1 ms counts with
a Gaussian. Both should agree with the page's own estimators. Elephant and PyNWB are described on
the page from their documentation only; they are not installed here and nothing from them is run.
"""
import numpy as np
from scipy.ndimage import gaussian_filter1d
from world import *

R = rate_shape(np.random.default_rng(1000 + 1801))
rng = np.random.default_rng([1801, 0, 20, 0])
trials = [sample_trial(rng, R, 'poisson') for _ in range(20)]
C = counts_1ms(trials)

# bars of 50 ms over [0, 1.2) s
width = 0.050
edges = np.arange(W0, W1 + 1e-9, width)
counts, _ = np.histogram(np.concatenate(trials), bins=edges)
lib_bars = counts / (len(trials) * width)
_, own_bars = bin_estimate(C, width)
print(f'bars of 50 ms: numpy.histogram vs bin_estimate, largest difference {np.max(np.abs(lib_bars - own_bars)):.2e} Hz')

# Gaussian of SD 20 ms on 1 ms counts; gaussian_filter1d's kernel sums to 1 over samples, so divide by DT
lib = gaussian_filter1d(C.sum(0), sigma=0.020 / DT, mode='constant', truncate=5.0) / (len(trials) * DT)
own = kernel_estimate(C, 0.020)
print(f'Gaussian 20 ms: gaussian_filter1d vs kernel_estimate, largest difference inside the window {np.max(np.abs(lib - own)[WIN]):.2e} Hz')
print(f'mean rate in the window {own[WIN].mean():.2f} Hz; true {R[WIN].mean():.2f} Hz')
