"""Join frames of a tone that all start again at their own centre, and measure the level of the result."""
import csv

import numpy as np

from sounds import FS, H, N, WINDOW


def joined(f, reset, seconds=1):
    """Windowed frames of a tone, added up on a circle of whole seconds, divided by the summed squared windows."""
    L = FS * seconds
    total, weight = np.zeros(L), np.zeros(L)
    for m in range(L // H):
        n = m * H + np.arange(N) - N // 2          # sample numbers under frame m
        clock = n - m * H if reset else n          # reset: every frame counts from its own centre
        np.add.at(total, n % L, WINDOW**2 * np.cos(2 * np.pi * f * clock / FS))
        np.add.at(weight, n % L, WINDOW**2)
    return total / weight


def level(x):
    """The slowly changing height of a tone: the length of its analytic signal."""
    Z = np.fft.fft(x)
    Z[len(x) // 2 + 1:] = 0
    Z[1:len(x) // 2] *= 2
    return np.abs(np.fft.ifft(Z))


if __name__ == "__main__":
    print(" tone  turns  midway   rule  lowest  highest   strongest lines (height)")
    with open("join_frames.csv", "w", newline="") as file:
        out = csv.writer(file)
        out.writerow(["tone_hz", "midway", "rule", "lowest", "highest", "lowest_carried_on"])
        for f in range(1000, 1101, 5):
            x = joined(f, reset=True)
            envelope, rule = level(x), abs(np.cos(np.pi * f * H / FS))
            lines = np.abs(np.fft.rfft(x)) * 2 / FS
            top = [k for k in np.argsort(-lines)[:3] if lines[k] > 0.05]
            out.writerow([f, envelope[H // 2], rule, envelope.min(), envelope.max(), level(joined(f, reset=False)).min()])
            if f % 25 == 0 or f == 1010:
                print(f"{f:5} {f * H / FS:6.2f} {envelope[H // 2]:7.3f} {rule:6.3f} {envelope.min():7.3f} "
                      f"{envelope.max():8.3f}   " + "  ".join(f"{k} ({lines[k]:.2f})" for k in top))
