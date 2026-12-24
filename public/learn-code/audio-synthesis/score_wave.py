"""Score changed copies of one clip in three ways."""
import csv

import numpy as np

from griffin_lim_clip import griffin_lim
from sounds import FS, read, si_sdr_db, snr_db, stft


def spectral_difference(x, y, floor=-40):
    """Mean size of the difference between two spectrograms in dB. Everything below the floor counts as the floor."""
    a, b = (20 * np.log10(np.maximum(np.abs(stft(v)), 10 ** (floor / 20))) for v in (x, y))
    return np.abs(a - b).mean()


def later(x, n):
    return np.concatenate([np.zeros(n), x[:len(x) - n]])


def noisy(x, db, seed):
    e = np.random.default_rng(seed).normal(size=len(x))
    return x + e * np.sqrt((x @ x) / (e @ e)) * 10 ** (-db / 20)


def low_part(x, top=4000):
    Z = np.fft.rfft(x)
    Z[np.fft.rfftfreq(len(x), 1 / FS) > top] = 0
    return np.fft.irfft(Z, len(x))


if __name__ == "__main__":
    x, rows = read(), []
    copies = [("the clip itself", "", x), ("1 sample later", "", later(x, 1)), ("8 samples later", "", later(x, 8)), ("upside down", "", -x),
              ("half as loud", "", x / 2), ("nothing above 4 kHz", "", low_part(x))]
    copies += [("noise 20 dB below", s, noisy(x, 20, s)) for s in range(1, 6)]
    copies += [("Griffin-Lim", s, griffin_lim(np.abs(stft(x)), len(x), s)[0]) for s in range(10, 15)]
    for name, seed, y in copies:
        rows.append([name, seed, snr_db(x, y), si_sdr_db(x, y), spectral_difference(x, y), spectral_difference(x, y, -60)])
    with open("score_wave.csv", "w", newline="") as f:
        out = csv.writer(f)
        out.writerow(["copy", "seed", "snr_db", "si_sdr_db", "spectral_floor_-40", "spectral_floor_-60"])
        out.writerows(rows)

    show = lambda v: "no error" if min(v) > 200 else f"{min(v):.1f}" if max(v) - min(v) < 0.05 else f"{min(v):.1f} to {max(v):.1f}"
    print(f"all in dB{'':39}spectral difference\n{'copy':20}{'SNR':>13}{'SI-SDR':>15}{'floor -40':>14}{'floor -60':>14}")
    for name in dict.fromkeys(r[0] for r in rows):
        columns = list(zip(*[r[2:] for r in rows if r[0] == name]))
        print(f"{name:20}{show(columns[0]):>13}{show(columns[1]):>15}"
              + "".join(f"{f'{min(c):.2f}' if max(c) - min(c) < 0.005 else f'{min(c):.2f} to {max(c):.2f}':>{w}}" for c, w in zip(columns[2:], (14, 14))))

    print("\nA tone, moved by one sample (1/16 ms): SNR, rule")
    n = np.arange(FS)
    for f in (200, 1000, 3000):
        tone, moved = np.sin(2 * np.pi * f * n / FS), np.sin(2 * np.pi * f * (n - 1) / FS)
        print(f"  {f} Hz  {snr_db(tone, moved):5.1f}  {-20 * np.log10(2 * np.sin(np.pi * f / FS)):5.1f}")
