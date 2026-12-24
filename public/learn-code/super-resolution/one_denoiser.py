"""Restoration with one denoiser: force the input at every step, then continue in three different ways."""
import numpy as np
from PIL import Image

from digit_world import Q, pictures, shrink, spread

P, digit = pictures()
X = (2 * P - 1).reshape(90, -1)                                    # diffusion works on -1 to 1
SMALL = 2 * shrink(P, Q) - 1
T = 1000
SIGNAL = np.cumprod(1 - np.linspace(1e-4, 0.02, T))                # share of the clean picture's variance left at each level
ETA = 0.85


def guess(x, a):
    """The best guess of the clean picture at signal level a. Exact here: a weighted average of all 90."""
    fit = (np.sqrt(a) * x @ X.T - a * (X**2).sum(axis=1) / 2) / (1 - a)
    w = np.exp(fit - fit.max(axis=1, keepdims=True))
    return w / w.sum(axis=1, keepdims=True) @ X


def force(h, J):
    """Replace what the small picture fixes; keep what it leaves open."""
    h = h.reshape(-1, 16, 12)
    return (h + spread(J - shrink(h, Q), Q)).reshape(len(h), -1)


def restore(rule, steps, draws, seed=0):
    rng = np.random.default_rng(seed)
    J = np.repeat(SMALL, draws, axis=0)
    x = rng.normal(size=(len(J), X.shape[1]))
    levels = np.arange(steps)[::-1] * (T // steps)
    for i, level in enumerate(levels):
        a = SIGNAL[level]
        b = SIGNAL[levels[i + 1]] if i + 1 < steps else 1.0        # the next, cleaner level
        own = guess(x, a)
        h = force(own, J)
        z = rng.normal(size=x.shape)
        v = (1 - b) / (1 - a) * (1 - a / b)
        if rule == "printed equation":
            x = np.sqrt(b) * (1 - a / b) / (1 - a) * h + np.sqrt(a / b) * (1 - b) / (1 - a) * x + np.sqrt(v) * z
        else:
            noise = (x - np.sqrt(a) * own) / np.sqrt(1 - a)        # the noise as the denoiser saw it
            if rule == "released code":
                x = np.sqrt(b) * h + np.sqrt(1 - b) * (ETA * z + np.sqrt(1 - ETA**2) * noise)
            else:
                x = np.sqrt(b) * h + np.sqrt(1 - b - ETA**2 * v) * noise + ETA * np.sqrt(v) * z
    return (x + 1) / 2, (own + 1) / 2


if __name__ == "__main__":
    print("90 small pictures without noise; each fits exactly one picture of the world. Several draws for each.\n")
    print("step after forcing the input   steps  draws   right digit   exact picture")
    lines, shown, example = [], [], 3 * 9 + 4
    for rule, steps, draws in (("printed equation", 100, 20), ("printed equation", 1000, 4), ("released code", 100, 20), ("ordinary DDIM step", 100, 20)):
        truth = np.repeat(np.arange(90), draws)
        out, own = restore(rule, steps, draws)
        k = ((out[:, None] - P.reshape(90, -1)[None]) ** 2).mean(axis=-1).argmin(axis=1)
        exact = np.sqrt(((out - P.reshape(90, -1)[truth]) ** 2).mean(axis=1)) < 0.01
        off = lambda z: np.sqrt(((shrink(z.reshape(-1, 16, 12), Q) - shrink(P, Q)[truth]) ** 2).mean(axis=(1, 2)))
        print(f"{rule:28s}{steps:8d}{len(out):7d}{(digit[k] == digit[truth]).mean():12.0%}{exact.mean():15.0%}")
        before, after = off(own), off(out)
        lines.append(f"{rule:28s}{steps:8d}{after.max():12.3f}{before[exact].max():23.3f}{np.median(before[~exact]):19.3f}{(before[~exact] > 0.01).mean():16.1%}")
        if steps == 100:
            shown.append(np.hstack([np.pad(z.reshape(16, 12), 1, constant_values=0.35) for z in out[truth == example][:8]]))
    print("\nRMS difference from the small picture, 0 black to 1 white")
    print("                                      after forcing    the denoiser's last guess, before forcing")
    print("step                           steps  largest of all   exact pictures, largest   others, middle   others above 0.01")
    print("\n".join(lines))
    Image.fromarray(np.uint8(np.round(255 * np.clip(np.vstack(shown), 0, 1)))).save("draws.png")
