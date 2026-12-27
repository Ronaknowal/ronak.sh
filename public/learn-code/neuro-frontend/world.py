"""The simulated recording behind the lesson "Sampling, Aliasing and Quantization in Neural Recordings".

A voltage at an electrode is made at 240,000 samples per second, a stand-in for the continuous
voltage. A recording set-up then filters it (an analog low-pass filter before the converter),
takes every k-th value (the sample rate), rounds it to the converter's steps and clips it at the
ends of its span. A detector finds spikes in the result.

Spike shape and detector are those of the lesson "Neurons, Synapses & Neural Signaling":
template() is copied from its program exactly (it reads the module-level FS), the band is the
same smooth weight on each frequency, the threshold is 6 times the median absolute deviation
scaled to a standard deviation (MAD / 0.6745), and a detection is followed by 1 ms of dead time.
Every other number below is a choice of this lesson.
"""
import numpy as np
from scipy import signal

FS = 240000                   # the stand-in for the continuous voltage, samples per second
BAND = (300.0, 6000.0)        # the detector's band, Hz
LAMBDA = 6.0                  # threshold in multiples of the MAD scaled to a standard deviation
DEAD_S = 1e-3                 # dead time after a detection, s
DUR = 10.0                    # one world is 10 s of one electrode
N = int(DUR * FS)
TOL = 0.8e-3                  # a detection within 0.8 ms of a planted trough is a hit


def template(width_ms):
    """A waveform with its trough at sample TROUGH, depth 1.  The shape is a [choice]:
    a fast downward stroke and a slower, smaller rebound."""
    t = np.arange(-0.8e-3, 1.4e-3 - 1e-9, 1.0 / FS)
    w = np.atleast_1d(width_ms)[:, None] * 1e-3
    y = -np.exp(-((t / (0.45 * w)) ** 2)) + 0.45 * np.exp(-(((t - 0.75 * w) / (0.9 * w)) ** 2))
    y = y / np.abs(y).max(1, keepdims=True)
    return y if np.ndim(width_ms) else y[0]


TROUGH = int(np.argmin(template(0.6)))      # the trough sits at the same sample for every width


def trough_to_peak_ms(width_ms):
    """Time from the trough to the following maximum, in ms (measured at FS)."""
    y = template(width_ms)
    i = int(np.argmin(y))
    return (int(np.argmax(y[i:]))) / FS * 1e3


def trough_sd_ms(width_ms):
    """The trough is exp(-(t / 0.45 w)^2): a Gaussian of standard deviation 0.45 w / sqrt(2)."""
    return 0.45 * width_ms / np.sqrt(2)


# ---------------------------------------------------------------- the detector
def mask(n, fs, lo=BAND[0], hi=BAND[1], order=4):
    """The band as a smooth weight on each frequency, no phase shift
    (the same as a second-order Butterworth filter run forward and backward, per edge)."""
    f = np.fft.rfftfreq(n, 1.0 / fs)
    return (1.0 / (1.0 + (lo / np.maximum(f, 1e-9)) ** order)) * (1.0 / (1.0 + (f / hi) ** order))


def band(x, fs, lo=BAND[0], hi=BAND[1]):
    return np.fft.irfft(np.fft.rfft(x) * mask(len(x), fs, lo, hi), n=len(x))


def threshold(bp):
    return LAMBDA * np.median(np.abs(bp)) / 0.6745


def detect(bp, level, fs):
    """Downward crossings of -level, each followed by the dead time; sample numbers at rate fs."""
    below = bp < -level
    x = np.flatnonzero(below[1:] & ~below[:-1]) + 1
    keep, last, dead = [], -10 ** 9, DEAD_S * fs
    for i in x:
        if i - last >= dead:
            keep.append(i)
            last = i
    return np.array(keep, int)


# ---------------------------------------------------------------- one world
def world(seed, near=True, hash_widths=(0.35, 0.6, 0.9), saline=False):
    """Returns the voltage (uV, float32, at FS), the slow artifacts (uV) and the near cells.
    Each cell: (width parameter, trough-to-peak ms, amplitude uV, trough sample numbers)."""
    rng = np.random.default_rng(seed)

    def add(x, idx, amps, w):
        imp = np.zeros(N, np.float32)
        np.add.at(imp, idx, amps)
        x += signal.oaconvolve(imp, w)[:N]

    x = np.zeros(N, np.float32)
    if not saline:   # the hash: far cells, Poisson, exponential sizes, 10 uV r.m.s. in the band
        for w in hash_widths:
            tp = template(w).astype(np.float32)
            k = rng.poisson(6000.0 / len(hash_widths) * DUR)
            add(x, rng.integers(0, N - len(tp), k), rng.exponential(1.0, k).astype(np.float32), tp)
        x *= np.float32(10.0 / np.std(band(x[: 4 * FS].astype(np.float64), FS)))
    # The amplifier's own noise: 2.4 uV r.m.s. is the datasheet's typical figure (its band is not
    # stated); the white spectrum to 20 kHz with a third-order roll-off is our assumption.
    a = signal.sosfilt(signal.butter(3, 20_000, "low", fs=FS, output="sos"), rng.standard_normal(N)).astype(np.float32)
    x += a * np.float32(2.4 / np.std(a))
    cells = []
    art = np.zeros(N, np.float32)
    if near:
        widths = np.r_[rng.uniform(0.35, 0.9, 16), rng.uniform(0.2, 0.35, 16)]
        for w in widths:
            amp = rng.uniform(60, 200)
            tt = np.cumsum(rng.exponential(1 / 6.0, 200) + 0.003)
            tt = tt[tt < DUR - 0.01]
            idx = (tt * FS).astype(int)
            add(x, idx, np.full(len(idx), amp, np.float32), template(w).astype(np.float32))
            cells.append((float(w), trough_to_peak_ms(w), float(amp), idx + TROUGH))
        tg = np.arange(-0.1, 0.1, 1 / FS)
        for _ in range(4):   # slow artifacts, 1 to 4 mV, Gaussian of SD 15 ms
            c0 = rng.uniform(0.2, DUR - 0.2)
            size = rng.uniform(1000, 4000) * rng.choice([-1, 1])
            i = int(c0 * FS) - len(tg) // 2
            art[i:i + len(tg)] += (size * np.exp(-0.5 * (tg / 0.015) ** 2)).astype(np.float32)
    return x, art, cells


# ---------------------------------------------------------------- the recording set-up
def record(x, fs, bits=None, span_mV=6.4, corner=0.25, filtered=True):
    """Analog third-order Butterworth low-pass at corner * fs (causal), every k-th value,
    rounding to steps of 2 * span / 2**bits and clipping at +-span. Returns samples and clipped share."""
    k = FS // fs
    y = signal.sosfilt(signal.butter(3, corner * fs, "low", fs=FS, output="sos"), x) if filtered else x
    y = np.asarray(y[::k], np.float64)
    if bits is None:
        return y, 0.0
    step = 2 * span_mV * 1000 / 2 ** bits
    top = span_mV * 1000
    clipped = float(np.mean((y >= top - step) | (y <= -top)))
    return np.clip(np.round(y / step) * step, -top, top - step), clipped


def near(a, b, tol):
    """For each element of a: is some element of the sorted array b within tol?"""
    if len(b) == 0:
        return np.zeros(len(a), bool)
    j = np.clip(np.searchsorted(b, a), 1, max(len(b) - 1, 1))
    return np.minimum(np.abs(b[j] - a), np.abs(b[j - 1] - a)) <= tol


def score(y, fs, hi, cells, level=None):
    """Detect in the band 300 Hz to hi. Returns hits per cell, other detections per s, threshold."""
    bp = band(y, fs, BAND[0], hi)
    T = threshold(bp) if level is None else level
    det = np.sort(detect(bp, T, fs) * (FS / fs))
    tol = TOL * FS
    hits = np.array([near(tr, det, tol).mean() for _, _, _, tr in cells])
    every = np.sort(np.concatenate([tr for _, _, _, tr in cells]))
    other = float((~near(det, every, tol)).sum() / DUR)
    return hits, other, float(T)
