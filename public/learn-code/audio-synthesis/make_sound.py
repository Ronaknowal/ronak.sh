"""Two recipes for a sound: add sines, or send pulses through a filter."""
import numpy as np

from sounds import FS

np.set_printoptions(suppress=True)
n = np.arange(FS)                                  # one second

added = sum(np.sin(2 * np.pi * 200 * h * n / FS) / h for h in (1, 2, 3))
rows = np.abs(np.fft.rfft(added)) * 2 / FS
print("sum of sines: lines at", np.flatnonzero(rows > 0.01), "Hz\n  heights", rows[rows > 0.01].round(3))


def ring(pulses, a=1.273, b=-0.81):
    """y[n] = x[n] + a y[n-1] + b y[n-2]"""
    y = np.zeros(len(pulses))
    for i, x in enumerate(pulses):
        y[i] = x + a * (y[i - 1] if i > 0 else 0) + b * (y[i - 2] if i > 1 else 0)
    return y


print("\npulse every 8 samples:\n", ring((n[:10] % 8 == 0).astype(float)).round(3))
f = np.arange(0, 8000)
answer = 1 / np.abs(1 - 1.273 * np.exp(-2j * np.pi * f / FS) + 0.81 * np.exp(-4j * np.pi * f / FS))
print("the filter is strongest at", f[answer.argmax()], "Hz")
for every in (160, 80):                            # 100 and 200 pulses per second
    voiced = ring((n % every == 0).astype(float))
    rows = np.abs(np.fft.rfft(voiced[FS // 2:]))   # steps of 2 Hz
    lines = 2 * np.flatnonzero(rows > 0.2 * rows.max())
    print(f"pulse every {every} samples: lines {np.diff(lines)[0]} Hz apart, strongest {2 * rows.argmax()} Hz")
