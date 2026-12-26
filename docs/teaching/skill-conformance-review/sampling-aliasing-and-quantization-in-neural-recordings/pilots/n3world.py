"""N3's spike template and detector, copied from public/learn-code/signalling/stairwell.py.
template() is copied unchanged (it reads the module-level FS); mask() and detect() follow N3's code
with the rate passed in. test_copy() checks the copy against N3's own function at N3's rate."""
import ast, os
import numpy as np

FS = 240000                   # this lesson's stand-in for the continuous voltage
BAND = (300.0, 6000.0)        # N3's band
LAMBDA = 6.0                  # N3's multiple of MAD (MAD scaled by 0.6745, as N3's program does)
DEAD_S = 1e-3                 # N3's dead time: 20 samples at 20 kHz = 1 ms


def template(width_ms):
    """A waveform with its trough at sample TROUGH, depth 1.  The shape is a [choice]:
    a fast downward stroke and a slower, smaller rebound."""
    t = np.arange(-0.8e-3, 1.4e-3 - 1e-9, 1.0 / FS)
    w = np.atleast_1d(width_ms)[:, None] * 1e-3
    y = -np.exp(-((t / (0.45 * w)) ** 2)) + 0.45 * np.exp(-(((t - 0.75 * w) / (0.9 * w)) ** 2))
    y = y / np.abs(y).max(1, keepdims=True)
    return y if np.ndim(width_ms) else y[0]


def mask(n, fs, lo=BAND[0], hi=BAND[1], order=4):
    """N3's band: a smooth weight on each frequency, no phase shift
    (the same as a second-order Butterworth run forward and backward, per edge)."""
    f = np.fft.rfftfreq(n, 1.0 / fs)
    return (1.0 / (1.0 + (lo / np.maximum(f, 1e-9)) ** order)) * (1.0 / (1.0 + (f / hi) ** order))


def band(x, fs, lo=BAND[0], hi=BAND[1]):
    return np.fft.irfft(np.fft.rfft(x) * mask(len(x), fs, lo, hi), n=len(x))


def threshold(bp):
    return LAMBDA * np.median(np.abs(bp)) / 0.6745


def detect(bp, level, fs):
    """Downward crossings of -level with N3's greedy dead time; sample indices."""
    below = bp < -level
    x = np.flatnonzero(below[1:] & ~below[:-1]) + 1
    keep, last = [], -10 ** 9
    dead = DEAD_S * fs
    for i in x:
        if i - last >= dead:
            keep.append(i); last = i
    return np.array(keep, int)


def trough_to_peak_ms(width_ms):
    y = template(width_ms)
    i = int(np.argmin(y)); j = i + int(np.argmax(y[i:]))
    return (j - i) / FS * 1e3


def trough_sd_ms(width_ms):
    return 0.45 * width_ms / np.sqrt(2)


def test_copy(path):
    src = open(path, encoding="utf-8").read()
    tree = ast.parse(src)
    fn = next(n for n in tree.body if isinstance(n, ast.FunctionDef) and n.name == "template")
    ns = {"np": np, "FS": 20000}
    exec(compile(ast.Module([fn], []), path, "exec"), ns)
    global FS
    keep = FS; FS = 20000
    try:
        for w in (0.35, 0.6, 0.9, np.array([0.35, 0.9])):
            assert np.array_equal(ns["template"](w), template(w))
    finally:
        FS = keep
    return True


if __name__ == "__main__":
    import sys
    sys.stdout.reconfigure(encoding="utf-8")
    p = sys.argv[1]
    print("copy equals N3's template at 20 kHz:", test_copy(p))
    for w in (0.2, 0.25, 0.3, 0.35, 0.5, 0.6, 0.9):
        print(f"  width {w:.2f}: trough-to-peak {trough_to_peak_ms(w):.3f} ms, trough SD {trough_sd_ms(w):.3f} ms")
