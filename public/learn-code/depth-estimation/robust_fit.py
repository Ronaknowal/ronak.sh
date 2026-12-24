"""Align a relative output to depth labels when some of the labels are wrong."""
import numpy as np

rng = np.random.default_rng(12)
Z = np.exp(rng.uniform(np.log(1.5), np.log(12), 2000))               # true depths in a room and through its window
o = 4 / Z + 0.6 + rng.normal(0, 0.05, Z.size)                        # a relative output with a little noise
labels = Z.copy()
glass = rng.random(Z.size) < 0.15                                    # the sensor looked through glass here
labels[glass] = Z[glass] + 6

def least_squares(o, target):
    return np.linalg.lstsq(np.c_[o, np.ones(o.size)], target, rcond=None)[0]

def trimmed(o, target, keep=0.8, rounds=10):
    """Fit, drop the pixels that fit worst, fit again. Start from medians, not from the spoiled fit."""
    shift = np.median(o)
    scale = np.median(np.abs(target - np.median(target))) / np.median(np.abs(o - shift))
    alpha, beta = scale, np.median(target) - scale * shift
    for _ in range(rounds):
        misfit = np.abs(alpha * o + beta - target)
        good = misfit <= np.quantile(misfit, keep)
        alpha, beta = least_squares(o[good], target[good])
    return alpha, beta

def error(fit, where):
    depth = 1 / np.maximum(fit[0] * o + fit[1], 1 / 80)
    return np.mean(np.abs(depth - Z)[where] / Z[where])

print('exact alpha 0.25, beta -0.15')
for name, fit in [('all labels', least_squares(o, 1 / labels)), ('trimmed', trimmed(o, 1 / labels)), ('good labels only', least_squares(o[~glass], 1 / Z[~glass]))]:
    print(f'{name:17s} alpha {fit[0]:.3f}, beta {fit[1]:+.3f}, AbsRel against the truth {error(fit, slice(None)):.3f}, beyond 5 m {error(fit, Z > 5):.3f}')
raw = 1 / np.maximum(least_squares(o, 1 / labels)[0] * o + least_squares(o, 1 / labels)[1], 1 / 80)
print(f'the first fit scored on the spoiled labels: {np.mean(np.abs(raw - labels) / labels):.3f}')
