"""The library route for the lesson "Biopotential Amplifiers, Analog Front Ends and ADC Design".

1. The coupling high-pass: scipy.signal.lfilter with lfilter_zi (started on the standing offset)
   against an explicit loop over samples, on 0.2 s of a 100 mV offset with a 30 mV jump.
2. One noise integral, the INA128's current noise through the 1.2 Mohm wire over 300-5000 Hz:
   scipy.integrate.quad against the fixed logarithmic grid of circuits.py.

    python library_route.py   -> library_route.stdout.txt
"""
import sys
import time
import numpy as np
from scipy import integrate, signal
import circuits as C

sys.stdout.reconfigure(encoding="utf-8")
FS = 240000
b, a = signal.butter(1, 1.0, "high", fs=FS)                  # f_L = 1 Hz
n = int(0.2 * FS)
e = np.full(n, 100_000.0)                                     # uV: 100 mV standing offset
e[n // 2:] += 30_000.0                                        # a 30 mV jump at 0.1 s

t0 = time.perf_counter()
y_lib, _ = signal.lfilter(b, a, e, zi=signal.lfilter_zi(b, a) * e[0])
t_lib = time.perf_counter() - t0

t0 = time.perf_counter()
y_loop = np.empty(n)
prev_x, prev_y = e[0], 0.0                                    # settled: output 0 on the steady offset
for k in range(n):
    prev_y = b[0] * e[k] + b[1] * prev_x - a[1] * prev_y
    prev_x = e[k]
    y_loop[k] = prev_y
t_loop = time.perf_counter() - t0
print(f"high-pass: largest difference lfilter - loop {np.max(np.abs(y_lib - y_loop)):.2e} uV;"
      f" output just after the jump {y_lib[n // 2 + 1] / 1000:.4f} mV; at the end {y_lib[-1] / 1000:.4f} mV")
print(f"           lfilter {t_lib * 1e3:.1f} ms, loop {t_loop * 1e3:.0f} ms for {n} samples")

zc = C.element_for(1.2e6, 50e3, 0.9, None)


def density(f):
    """(V/rtHz)^2 of the INA128's current noise (fitted, chip site SHE) through the wire in parallel with 9 pF."""
    ze = C.electrode(np.atleast_1d(f), 50e3, zc, 0.9, None)
    zin = C.amplifier_input(np.atleast_1d(f), 9e-12)
    i2 = (0.2876e-12) ** 2 * (1 + 87.9 / np.atleast_1d(f))
    return float((i2 * np.abs(ze * zin / (ze + zin)) ** 2)[0])


val, err = integrate.quad(density, 300.0, 5000.0, limit=200)
f = C.band(300.0, 5000.0)
grid = C.area(np.array([density(x) for x in f]), f)
print(f"noise integral: quad {np.sqrt(val) * 1e6:.4f} uV r.m.s. (error estimate {err:.1e} V^2), grid {np.sqrt(grid) * 1e6:.4f} uV r.m.s.")
