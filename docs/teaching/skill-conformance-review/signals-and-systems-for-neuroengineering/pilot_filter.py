"""Pilot 1: what a spike band does to a spike's timing and depth, causal against zero-phase.
Waveform: the template of the signalling lesson (public/learn-code/signalling/stairwell.py), copied.
The time grid is fine (200 kHz) so that the grid itself does not matter (sampling is N8's)."""
import numpy as np
from scipy import signal

FS = 200000.0


def template(width_ms):
    t = np.arange(-0.8e-3, 1.4e-3 - 1e-12, 1.0 / FS)
    w = width_ms * 1e-3
    y = -np.exp(-((t / (0.45 * w)) ** 2)) + 0.45 * np.exp(-(((t - 0.75 * w) / (0.9 * w)) ** 2))
    return t, y / np.abs(y).max()


def sections(lo, hi, order):
    hp = signal.butter(order, lo, 'highpass', fs=FS, output='sos')
    lp = signal.butter(order, hi, 'lowpass', fs=FS, output='sos')
    return np.vstack([hp, lp])


def run(width, lo=300.0, hi=6000.0, order=2):
    t, y = template(width)
    pad = int(0.05 * FS)
    x = np.concatenate([np.zeros(pad), y, np.zeros(pad)])
    tt = (np.arange(x.size) - pad) / FS + t[0]
    sos = sections(lo, hi, order)
    causal = signal.sosfilt(sos, x)
    zero = signal.sosfiltfilt(sos, x)
    i0 = np.argmin(x)
    out = {}
    for name, z in (('raw', x), ('causal', causal), ('zero', zero)):
        i = np.argmin(z)
        onset = np.argmax(np.abs(x) > 1e-3)  # first sample where the raw spike is above 0.1 % of depth
        pre = np.abs(z[:onset]).max() if onset > 0 else 0.0
        out[name] = dict(shift_us=(tt[i] - tt[i0]) * 1e6, depth=-z[i], pre=pre)
    # group delay of the causal filter at the waveform's spectral peak
    f = np.fft.rfftfreq(x.size, 1 / FS)
    X = np.abs(np.fft.rfft(x))
    fpk = f[np.argmax(X[1:]) + 1]
    w, gd = signal.group_delay(signal.sos2tf(sos), w=[fpk], fs=FS)
    out['fpk'] = fpk
    out['gd_us'] = gd[0] / FS * 1e6
    return out


for order in (1, 2, 4):
    for lo in (150.0, 300.0, 500.0):
        for width in (0.35, 0.6, 0.9):
            r = run(width, lo=lo, order=order)
            print(f"order {order} lo {lo:5.0f} width {width:.2f}: causal shift {r['causal']['shift_us']:7.1f} us depth {r['causal']['depth']:.3f} | "
                  f"zero shift {r['zero']['shift_us']:6.1f} us depth {r['zero']['depth']:.3f} pre {r['zero']['pre']:.3f} | "
                  f"fpk {r['fpk']:.0f} Hz gd {r['gd_us']:.1f} us")
