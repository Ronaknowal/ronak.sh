"""Works out every practice answer of the page (run from the repository root with python -B).
Kept out of public/: the programs a learner downloads do not hold these answers."""
import math
import types
import sys
sys.path.insert(0, "public/learn-code/neuro-sampling")
sys.stdout.reconfigure(encoding="utf-8")
import numpy as np
from scipy import signal
from fold import clock, seen, butter3
from spike_sampling import filtered
from quantize import Phi
import world as W

print("1. clock, a still every 40 s:", clock(40))
print("2. 230 kHz at 100,000 per s: seen at", seen(230000, 100000) / 1000, "kHz; gain of third order at 25 kHz:", f"{butter3(230000, 25000):.5f}")
step = 100e-3 / 4096 * 1e6
print(f"3. 12 bits over +-50 mV: step {step:.2f} uV against a floor of 8 uV; width rule for 0.25 ms: {4.3 / 0.25:.1f} kHz;"
      f" 12 bits over +-5 mV: {10e-3 / 4096 * 1e6:.2f} uV; 16 bits over +-5 mV: {10e-3 / 65536 * 1e6:.3f} uV")
for gain in (400, 100):
    print(f"4. 10 bits over +-1 V after a gain of {gain}: step at the electrode {2 / 1024 / gain * 1e6:.2f} uV")
for floor in (0.5, 4.0):
    s, x = floor / 5, 2 / 5
    k = np.arange(-20, 21)
    P = Phi((k + 0.5 - x) / s) - Phi((k - 0.5 - x) / s)
    m = float((k * P).sum()); sd = math.sqrt(float((k * k * P).sum()) - m * m)
    print(f"5. floor {floor} uV: expected average {m * 5:.3f} uV (true 2), standard error over 400 trials {sd * 5 / 20:.3f} uV")
spikes = 96 * 20000 * 12 / 1e6; fields = 96 * 2500 * 16 / 1e6
print(f"6. 96 x 20,000 x 12 bits = {spikes:.2f} Mb/s; 96 x 2,500 x 16 bits = {fields:.2f} Mb/s; together {spikes + fields:.2f}")


def band300(y, fs):
    f = np.fft.rfftfreq(len(y), 1 / fs)
    return float(np.std(np.fft.irfft(np.fft.rfft(y) * ((f >= 300) & (f <= 2000)), n=len(y))))


src = open("public/learn-code/neuro-sampling/world.py", encoding="utf-8").read()
assert src.count("x += a * np.float32(2.4 / np.std(a))") == 1
W6 = types.ModuleType("world6")                     # the edit practice 7 asks for: 2.4 -> 6 in world.py
exec(compile(src.replace("x += a * np.float32(2.4 / np.std(a))", "x += a * np.float32(6.0 / np.std(a))"), "world6", "exec"), W6.__dict__)
r = []
for M in (W, W6):
    x, _, _ = M.world(801, near=False)
    r.append((band300(M.record(x, 10000)[0], 10000), band300(M.record(x, 10000, filtered=False)[0], 10000)))
print(f"7. world 801, 10 kHz, amplifier noise 2.4 uV: with filter {r[0][0]:.3f}, without {r[0][1]:.3f} uV ({100 * (r[0][1] / r[0][0] - 1):+.1f} %)")
print(f"7. world 801, 10 kHz, amplifier noise 6 uV:   with filter {r[1][0]:.3f}, without {r[1][1]:.3f} uV ({100 * (r[1][1] / r[1][0] - 1):+.1f} %)")
y0 = filtered(0.3, 10000, None).min()
lo, hi = 0.25, 0.5
for _ in range(40):
    c = (lo + hi) / 2
    if filtered(0.3, 10000, c).min() / y0 >= 0.95: hi = c
    else: lo = c
print(f"8. width 0.3 at 10,000 per s: corner {hi:.4f} of the rate = {hi * 10:.3f} kHz keeps 95 %; gain at 10 kHz minus the corner: {butter3(10000 * (1 - hi), 10000 * hi):.3f}")
