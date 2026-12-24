"""What a window of a given length can separate: two neighbouring harmonics, or two clicks."""
import numpy as np
from spectrogram_from_scratch import stft

fs = 16000
t = np.arange(fs) / fs
voice = sum(np.cos(2 * np.pi * 120 * h * t) for h in range(1, 20))     # harmonics 120 Hz apart
clicks = np.zeros(fs)
clicks[[8000, 8320]] = 1                                              # 20 ms apart


def dip(v, i, j):
    """How far the values between two peaks fall below the lower peak, in dB."""
    return max(0, 10 * np.log10(min(v[i], v[j]) / max(v[i:j + 1].min(), 1e-12)))


print("window ms   dip between harmonics 1200 and 1320 Hz   dip between two clicks 20 ms apart")
for ms in (5, 10, 15, 20, 25, 40, 64):
    W = ms * fs // 1000
    column = np.abs(stft(voice, 8000, 800, W)[:, 10]) ** 2             # one long transform: a value every 2 Hz
    energy = (np.abs(stft(clicks[7000:9400], W, 1)) ** 2).sum(axis=0)
    a, b = dip(column, 600, 660), dip(energy, 1000, 1320)
    print(f"{ms:6d}   {a:18.1f} dB   {'over 60' if b > 60 else format(b, '.1f'):>36s} dB")

print("\nhop 10 ms or 2 ms, window 64 ms: dip between the clicks")
for H in (160, 32):
    energy = (np.abs(stft(clicks[8000 - 4800:8320 + 4800], 1024, H)) ** 2).sum(axis=0)
    print(f"  H = {H:3d}: {dip(energy, 4800 // H, 5120 // H):.1f} dB")
