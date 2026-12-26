"""The same steps with ordinary SciPy calls, and what each call assumes.
A 1 kHz spike-band component plus a 31 kHz interference, both 10 uV, made at 240,000 per s."""
import numpy as np
from scipy import signal

FS = 240000
t = np.arange(int(0.2 * FS)) / FS
x = 10 * np.sin(2 * np.pi * 1000 * t) + 10 * np.sin(2 * np.pi * 31000 * t)


def level(y, fs, f):
    """Amplitude (uV) of the component at f, read from one exact bin of the transform."""
    Y = np.fft.rfft(y) / len(y) * 2
    return abs(Y[int(round(f * len(y) / fs))])


# 1. keep every 8th value: sampling at 30,000 per s with nothing in front
kept = x[::8]
print(f"every 8th value:        1 kHz bin holds {level(kept, 30000, 1000):5.2f} uV  (the 31 kHz part folded onto it)")

# 2. scipy.signal.decimate: its own low-pass first (default: order-8 Chebyshev type I, run forward and backward)
dec = signal.decimate(x, 8, zero_phase=True)
print(f"decimate (IIR default): 1 kHz bin holds {level(dec, 30000, 1000):5.2f} uV")

# 3. resample_poly: raise, filter with a windowed FIR, drop; any whole ratio
rp = signal.resample_poly(x, 1, 8)
print(f"resample_poly(1, 8):    1 kHz bin holds {level(rp, 30000, 1000):5.2f} uV")

# 4. the analog filter before the converter, as the lesson's set-up has it (third order, corner f_s/4)
an = signal.sosfilt(signal.butter(3, 7500, "low", fs=FS, output="sos"), x)[::8]
print(f"third order at 7.5 kHz: 1 kHz bin holds {level(an, 30000, 1000):5.2f} uV  (the fold arrives at {10 / np.sqrt(1 + (31000 / 7500) ** 6):.3f} uV, with its own phase)")

# 5. scipy.signal.resample treats the segment as one period of a repeating signal
seg = np.r_[np.zeros(30), np.ones(34)]          # a step, not periodic
up = signal.resample(seg, 64 * 4)
print(f"resample of a step: first value {up[0]:+.3f}, overshoot {up.max() - 1:+.3f} (the jump at the wrap-around rings)")
