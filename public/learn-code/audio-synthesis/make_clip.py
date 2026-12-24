"""Make the lesson's clip: 1.2 s of generated sound, "see two", with exact labels. No voice was recorded."""
import csv
import wave

import numpy as np

FS = 16000                                         # samples per second
PARTS = [("quiet", 0.20), ("s", 0.17), ("ee", 0.25), ("quiet", 0.08), ("t", 0.05), ("oo", 0.27), ("quiet", 0.18)]
WIDTHS = (60, 90, 150)                             # width of each resonance, Hz


def hiss(n, low, high, level, rng):
    """Random noise that keeps only the frequencies from low to high."""
    Z = np.fft.rfft(rng.normal(size=n))
    f = np.fft.rfftfreq(n, 1 / FS)
    Z[(f < low) | (f > high)] = 0
    x = np.fft.irfft(Z, n)
    return x * level / x.std()


def vowel(pitch, resonances):
    """Pulses at the voice's pitch, every harmonic made louder or quieter by three resonances."""
    phase = 2 * np.pi * np.cumsum(pitch) / FS
    x = np.zeros(len(pitch))
    for h in range(1, int(7600 / pitch.max()) + 1):
        f = h * pitch
        gain = 1
        for F, width in zip(resonances, WIDTHS):
            gain = gain * F**2 / (F**2 - f**2 + 1j * f * width)
        x += (gain * np.exp(1j * h * phase)).real
    return 0.45 * x / np.abs(x).max()


def fade(x, seconds=0.008):
    n = round(seconds * FS)
    x[:n] *= np.linspace(0, 1, n)
    x[-n:] *= np.linspace(1, 0, n)
    return x


def make(name, n, rng):
    ramp = np.linspace(0, 1, n)
    if name == "s":
        return fade(hiss(n, 4500, 7600, 0.10, rng))
    if name == "t":
        return hiss(n, 2500, 7000, 0.16, rng) * np.exp(-np.arange(n) / (0.012 * FS))
    if name == "ee":
        return fade(vowel(128 - 16 * ramp, (270, 2290, 3010)))
    if name == "oo":                               # the second resonance glides down after the t
        second = 870 + 900 * np.exp(-ramp * n / FS / 0.06)
        return fade(vowel(118 - 26 * ramp, (300, second, 2240)))
    return np.zeros(n)


if __name__ == "__main__":
    rng = np.random.default_rng(7)
    counts = [round(seconds * FS) for _, seconds in PARTS]
    x = np.concatenate([make(name, n, rng) for (name, _), n in zip(PARTS, counts)])
    x += rng.normal(size=len(x)) * 0.003           # the quiet background of a recording
    codes = np.round(x * 32768).astype("<i2")

    with wave.open("see-two.wav", "wb") as f:
        f.setparams((1, 2, FS, len(codes), "NONE", ""))   # channels, bytes per sample, rate
        f.writeframes(codes.tobytes())
    ends = np.cumsum(counts)
    with open("labels.csv", "w", newline="") as f:
        rows = csv.writer(f)
        rows.writerow(["start_s", "end_s", "label"])
        for (name, _), start, end in zip(PARTS, ends - counts, ends):
            rows.writerow([start / FS, end / FS, name])

    print("samples", len(codes), " rate", FS, " duration", len(codes) / FS, "s")
    print("largest code", np.abs(codes).max(), "of 32767,  as a fraction", (np.abs(codes).max() / 32768).round(3))
    print("samples 6000 to 6007:", codes[6000:6008], " time of the first:", 6000 / FS, "s")
    print(open("labels.csv").read().strip())
