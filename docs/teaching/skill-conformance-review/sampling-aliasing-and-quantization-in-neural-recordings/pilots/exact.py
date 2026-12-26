"""Exact answers for N8's design (no randomness)."""
import sys
import numpy as np
from scipy import signal
sys.stdout.reconfigure(encoding="utf-8")

def alias(f, fs):
    r = f % fs
    return min(r, fs - r)

print("== tide staff (all [choice]) ==")
P = 12 + 25 / 60            # tide period, h
f = 24 / P                  # cycles per day
for every_h in (24, 12, 8, 6, 3, 1):
    fs = 24 / every_h
    fa = alias(f, fs)
    print(f"read every {every_h:2d} h: fs {fs:5.2f}/day, Nyquist {fs/2:5.2f}, tide {f:.4f}/day -> seen {fa:.4f}/day, period {('%.2f days' % (1/fa)) if fa>0 else 'inf'}")
print(f"longest safe interval: {P/2:.4f} h = {P/2*60:.1f} min")
print("staff marks 10 cm: error rms", 10 / np.sqrt(12), "cm; max 5 cm")

print("\n== aliases in recordings ==")
for f, fs in ((31_000, 30_000), (25_000, 30_000), (22_500, 30_000), (50, 30_000), (5000, 8000), (10_000, 12_000), (7_000, 10_000)):
    print(f"  {f} Hz sampled at {fs}: appears at {alias(f, fs)} Hz")

print("\n== a Gaussian trough's spectrum: frequency where amplitude falls to 1 % / 0.1 % ==")
for tw in (0.04, 0.06, 0.08, 0.12, 0.15):
    s = tw * 1e-3
    f1 = np.sqrt(2 * np.log(100)) / (2 * np.pi * s); f01 = np.sqrt(2 * np.log(1000)) / (2 * np.pi * s)
    print(f"  tw {tw:.2f} ms (FWHM {2.3548*tw:.3f} ms): 1 % at {f1/1000:5.2f} kHz, 0.1 % at {f01/1000:5.2f} kHz; rule rate 2.5 x f1 = {2.5*f1/1000:5.1f} kHz")

print("\n== 3rd-order Butterworth (Intan's upper filter) gain |H| = 1/sqrt(1+(f/fH)^6) ==")
for r in (0.5, 0.8, 1.0, 1.2, 2.0, 3.0, 10.0):
    print(f"  {r:4.1f} fH: {1/np.sqrt(1+r**6):.4f}  ({20*np.log10(1/np.sqrt(1+r**6)):6.1f} dB)")
print("  fH 7.5 kHz, fs 30 kHz: gain at 22.5 kHz (folds onto 7.5 kHz):", round(1/np.sqrt(1+3**6), 4))

print("\n== quantizer steps ==")
for name, span_mV, b in (("Intan 16 bit (0.195 uV x 2^16)", 0.195e-3 * 2**16, 16), ("16 bit over +-5 mV", 10, 16),
                         ("Neuropixels 10 bit, '+-5 mVpp' read as +-5 mV", 10, 10), ("Neuropixels 10 bit, read as 5 mV p-p", 5, 10)):
    q = span_mV * 1000 / 2 ** b
    print(f"  {name}: span {span_mV:.3f} mV, step {q:.4f} uV, step/sqrt12 {q/np.sqrt(12):.4f} uV")
for q, s in ((9.7656, 5.9), (4.8828, 5.9), (0.195, 10.0), (12.5, 10.0)):
    print(f"  floor {s} uV rms + step {q}: total {np.sqrt(s**2 + q**2/12):.3f} (+{100*(np.sqrt(1+q**2/12/s**2)-1):.2f} %)")
print("  step = floor: +%.2f %%" % (100 * (np.sqrt(1 + 1 / 12) - 1)))
print("  6.02 b + 1.76 dB at 16 bits:", 6.02 * 16 + 1.76, " at 10:", 6.02 * 10 + 1.76)

print("\n== data rates ==")
print("  Neuropixels 384 x (30000 + 2500) x 10 bits =", 384 * 32500 * 10 / 1e6, "Mb/s (datasheet DATA RATE 163.8 Mb/s includes more)")
print("  one channel 30 kS/s x 16 bits =", 30_000 * 16 / 1e3, "kb/s")
