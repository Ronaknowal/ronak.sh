"""Three questions after learn_mask.py. First run: python learn_mask.py weights.npz

1. Is the error noise left in, or voice changed?
2. One-band noise: does its faint hiss make the network throw away the voice's high power?
3. Low-heavy noise: how large is the network's lead if subtraction gets the alpha that this noise prefers?
"""
import sys

import numpy as np

from learn_mask import LENGTH, forward, inputs, make
from score import si_sdr
from sounds import FS, back, table
from subtract_noise import kept, subtraction_mask

CLIPS = range(6200, 6220)


def error_parts(M, s, Z1, Z2):
    """Power of the noise that passes the mask, and of the change it makes to the voice, both over the voice's power."""
    P = (s**2).sum()
    return (back(M * Z2, LENGTH)**2).sum() / P, ((s - back(M * Z1, LENGTH))**2).sum() / P


def without_highs(x, limit=3000):
    """The sound without everything above `limit` Hz."""
    X = np.fft.rfft(x)
    X[np.fft.rfftfreq(len(x), 1 / FS) > limit] = 0
    return np.fft.irfft(X, len(x))


if __name__ == "__main__":
    w = np.load(sys.argv[1] if len(sys.argv) > 1 else "weights.npz")

    def mask(seed, x, Z):
        p = [[w[f"network_{seed}_{layer}_{q}"] for q in (0, 1)] for layer in range(3)]
        return forward(p, (inputs(Z, x) - w["mean"]) / w["spread"])[1].T

    tests = {kind: [make(clip, kind, 0) for clip in CLIPS] for kind in ("low", "band")}
    masks = {kind: [[mask(seed, x, Z) for seed in range(5)] for s, x, Z, *_ in clips] for kind, clips in tests.items()}

    print("1. 20 test mixtures at 0 dB; share of the voice's power")
    for title, kind in (("low-heavy noise", "low"), ("one band, new", "band")):
        network = [error_parts(M, s, Z1, Z2) for (s, x, Z, Z1, Z2), five in zip(tests[kind], masks[kind]) for M in five]
        plain = [error_parts(subtraction_mask(Z, 4), s, Z1, Z2) for s, x, Z, Z1, Z2 in tests[kind]]
        for name, parts in (("network", network), ("subtraction", plain)):
            left, changed = np.mean(parts, 0)
            print(f"{title:16s} {name:12s} noise left {left:4.0%}   voice changed {changed:4.0%}")

    print("\n2. one-band noise: voice power above 3 kHz that the networks keep")
    as_is, cut, low_band = [], [], 0
    for (s, x, Z, Z1, Z2), five in zip(tests["band"], masks["band"]):
        y = s + without_highs(x - s)
        P = np.abs(Z2)**2
        low_band += P[75:].sum() < 0.02 * P.sum()
        as_is += [kept(M, Z1) for M in five]
        cut += [kept(mask(seed, y, table(y)), Z1) for seed in range(5)]
    for name, parts in (("noise as tested", as_is), ("its part above 3 kHz removed", cut)):
        a, b = np.sum(parts, 0)
        print(f"{name:29s} {a / b:4.0%}")
    print("clips with less than 2% of the noise power above 3 kHz:", low_band, "of 20")

    print("\n3. low-heavy noise: network minus subtraction, mean SI-SDR in dB, clips won of 20")
    net = np.array([[si_sdr(s, back(M * Z, LENGTH)) for M in five] for (s, x, Z, *_), five in zip(tests["low"], masks["low"])]).T
    for alpha in (4, 5):
        base = np.array([si_sdr(s, back(subtraction_mask(Z, alpha) * Z, LENGTH)) for s, x, Z, *_ in tests["low"]])
        print(f"alpha {alpha}  ", "  ".join(f"{d.mean():+.2f} ({(d > 0).sum()})" for d in net - base))
