"""The same steps with ordinary SciPy calls, checked against the scratch functions of world.py.

  scipy.signal.periodogram   one Hann periodogram (density scaling, no detrending)
  scipy.signal.welch         Welch's average of half-overlapping Hann segments
  scipy.signal.windows.dpss  Slepian tapers; their average is the multitaper density
  scipy.signal.spectrogram   short-time spectra (fixed window), the frame-by-frame route
  scipy.signal.coherence     magnitude-squared coherence by Welch's segments

MNE's psd_array_multitaper and tfr_array_morlet do the multitaper and wavelet steps for many
channels at once; MNE is not installed here, so they are named, not run.
"""
import sys

import numpy as np
from scipy import signal

import world as W

sys.stdout.reconfigure(encoding="utf-8")
FS = 1000
rng = np.random.default_rng(3)
x = W.ar_world(rng, 4 * FS)

f1, p1 = signal.periodogram(x, fs=FS, window="hann", detrend=False, scaling="density")
f2, p2 = W.periodogram(x, FS, "hann")
print("periodogram: largest relative difference to the scratch function %.1e" % np.max(np.abs(p1[1:-1] / p2[1:-1] - 1)))

f3, p3 = signal.welch(x, fs=FS, window="hann", nperseg=1000, noverlap=500, detrend=False)
print("welch, 1 s segments: %d frequencies, spacing %.2f Hz; density at 18 Hz %.4g" % (len(f3), f3[1], p3[18]))

tapers = signal.windows.dpss(len(x), 4, 7, sym=False)
pm = np.mean([np.abs(np.fft.rfft(x * t)) ** 2 for t in tapers], axis=0) / FS
pm[1:-1] *= 2
f4, p4 = W.multitaper(x, FS, 4)
print("multitaper NW 4, 7 tapers: largest relative difference to the scratch function %.1e" % np.max(np.abs(pm / p4 - 1)))

f5, t5, s5 = signal.spectrogram(x, fs=FS, window="hann", nperseg=500, noverlap=250, detrend=False, scaling="density")
print("spectrogram, 0.5 s windows: %d frequencies x %d times" % s5.shape)

y = x + rng.standard_normal(len(x)) * x.std()
f6, c6 = signal.coherence(x, y, fs=FS, nperseg=500)
# The noise is white with the same total variance as x, so it swamps x where x is weak and not where x is
# strong: the coherence changes with frequency, and one summary number would mix very different values.
print("coherence of x with x plus white noise of the same variance, 0.5 s segments (about 15 segments, so even"
      " unrelated signals give about 1/15 = 0.07 on average, with a wide scatter):")
for fq in (2, 10, 18, 60, 100, 300):
    print("  %3d Hz: %.3f" % (fq, c6[np.argmin(np.abs(f6 - fq))]))
