"""Six ways to guess the table of a voice (6 vowels x 40 heights) from a short sample."""
import numpy as np
from voices import HISS, POINTS, RATE

WINDOW, HOP, SIZE = 800, 320, 2048


# ---- reading a sample ----

def read_frames(x):
    """For every 20 ms: pitch, how regular the sound is, and 40 heights in dB read off the harmonics."""
    x = np.pad(x, WINDOW // 2)
    cut = np.lib.stride_tricks.sliding_window_view(x, WINDOW)[::HOP] * np.hanning(WINDOW)
    power = abs(np.fft.rfft(cut, SIZE)) ** 2
    shape = np.fft.irfft(abs(np.fft.rfft(np.hanning(WINDOW), SIZE)) ** 2)[:240]
    auto = np.fft.irfft(power)[:, :240] / shape
    auto = auto / (auto[:, :1] + 1e-12)
    look = auto[:, 50:229]                                        # 70 to 320 Hz
    best = look.max(1)
    first = (look >= .92 * best[:, None]).argmax(1)               # the shortest lag that is nearly as good
    lag = np.array([50 + f + look[i, f:f + 12].argmax() for i, f in enumerate(first)])
    a, b, c = (auto[np.arange(len(lag)), np.minimum(lag + k, 239)] for k in (-1, 0, 1))
    pitch = RATE / (lag + np.clip((a - c) / (2 * (a - 2 * b + c) - 1e-9), -.5, .5))
    level = 10 * np.log10(power + 1e-10)
    level = np.maximum(level, np.maximum(np.roll(level, 1, 1), np.roll(level, -1, 1)))
    heights = np.empty((len(cut), len(POINTS)))
    for i, f0 in enumerate(pitch):
        hertz = np.arange(1, int(7900 / f0) + 1) * f0
        heights[i] = np.interp(POINTS, hertz, level[i, np.round(hertz * SIZE / RATE).astype(int)])
    loud = power.sum(1)
    voiced = (best > .5) & (loud > 1e-3 * loud.max())
    return pitch, voiced, heights - heights.mean(1, keepdims=True)


class Sample:
    """What a way of copying may use: unlabelled frames, and pieces with the vowel's name."""
    def __init__(self, x, marks):
        pitch, voiced, heights = read_frames(x)
        self.frames = heights[voiced] if voiced.any() else heights
        self.pitch = float(np.median(pitch[voiced] if voiced.any() else pitch))
        self.labels, pieces = [], []
        for s, a, b in marks:
            inside = np.arange(-(-(a + 400) // HOP), (b - 400) // HOP + 1)
            if len(inside) == 0:                                  # a short sound: its middle frame
                inside = np.array([round((a + b) / 2 / HOP)])
            if s < HISS and b - a >= 960:
                pieces.append(heights[np.minimum(inside, len(heights) - 1)].mean(0))
                self.labels.append(s)
        self.labels = np.array(self.labels, int)
        self.pieces = np.array(pieces).reshape(-1, len(POINTS))

    def counts(self):
        return np.bincount(self.labels, minlength=6)

    def table(self):
        """Mean piece of every vowel; vowels that were not heard are NaN."""
        with np.errstate(invalid="ignore"):
            total = np.zeros((6, len(POINTS)))
            np.add.at(total, self.labels, self.pieces)
            return total / self.counts()[:, None].astype(float)


# ---- the system: what 160 other voices taught it ----

class System:
    def __init__(self, tables, pitches, frames_mean, noise):
        self.tables = tables                                      # voices, 6, 40
        self.average = tables.mean(0)
        self.pitch = float(np.exp(np.log(pitches).mean()))
        self.long_term = frames_mean
        self.noise = noise                                        # 40 x 40: how one voice's pieces scatter
        flat = tables.reshape(len(tables), -1)
        self.cov = np.cov(flat.T, bias=True)


# ---- not told which vowel is where ----

def shift(system, sample, reach, slope, keep):
    """One stretch along frequency and one tilt, fitted to the sample's long-term average."""
    want, octave = sample.frames.mean(0), np.log2(POINTS / 1000)
    tilt = octave - octave.mean()
    best = None
    for factor in np.exp(np.linspace(-1, 1, 41) * np.log(1 + reach)):
        curve = np.interp(POINTS / factor, POINTS, system.long_term)
        gap = want - curve
        gap = gap - gap.mean()
        t = gap @ tilt / (tilt @ tilt) if slope else 0.
        miss = ((gap - t * tilt) ** 2).sum()
        if best is None or miss < best[0]:
            best = miss, factor, t
    factor, t = best[1] ** (1 - keep), best[2] * (1 - keep)       # keep: share of the average voice
    table = np.array([np.interp(POINTS / factor, POINTS, row) for row in system.average]) + t * tilt
    return table - table.mean(1, keepdims=True)


def squeeze(sample):
    return np.concatenate([sample.frames.mean(0), sample.frames.std(0)])


class Vector:
    """80 means and spreads -> d numbers -> table. Fitted on samples of the system's own voices."""
    def __init__(self, system, numbers, owners, d, ridge):
        x = np.array(numbers)
        self.mean, self.sd = x.mean(0), x.std(0)
        x = (x - self.mean) / self.sd
        self.average = system.average
        flat = (system.tables - system.average).reshape(len(system.tables), -1)
        self.directions = np.linalg.svd(flat, full_matrices=False)[2][:d]
        y = flat[owners] @ self.directions.T
        self.weights = np.linalg.solve(x.T @ x / len(x) + ridge * np.eye(80), x.T @ y / len(x))

    def numbers(self, sample):
        return (squeeze(sample) - self.mean) / self.sd @ self.weights

    def __call__(self, sample):
        return self.average + (self.numbers(sample) @ self.directions).reshape(6, -1)


# ---- told which vowel is where ----

def conditional_guess(system, sample, shrink, trust):
    """The expected voice, given the vowels heard: one linear solve."""
    n = sample.counts()
    heard = np.nonzero(n)[0]
    if len(heard) == 0:
        return system.average
    cov = (1 - shrink) * system.cov + shrink * np.diag(np.diag(system.cov))
    at = (heard[:, None] * 40 + np.arange(40)).ravel()
    seen = cov[np.ix_(at, at)].copy()
    for k, v in enumerate(heard):                                 # a mean of n pieces scatters n times less
        seen[k * 40:k * 40 + 40, k * 40:k * 40 + 40] += system.noise * trust / n[v]
    gap = (sample.table()[heard] - system.average[heard]).ravel()
    return system.average + (cov[:, at] @ np.linalg.solve(seen, gap)).reshape(6, 40)


def pieces_of_the_sample(system, sample, weight, width):
    """Own pieces, mixed with `weight` pieces from system voices that are like the sample."""
    n, own = sample.counts(), sample.table()
    heard = n > 0
    if not heard.any():
        return system.average
    far = ((system.tables[:, heard] - own[heard]) ** 2).mean((1, 2))
    like = np.exp(-(far - far.min()) / (2 * width ** 2))
    others = np.tensordot(like / like.sum(), system.tables, 1)
    return (np.where(heard[:, None], own, 0) * n[:, None] + weight * others) / (n[:, None] + weight)


def whole_table(system, sample, rate, steps):
    """Fine-tuning in small: gradient steps on all 240 numbers, from the average voice."""
    table, share = system.average.copy(), sample.counts() / max(1, len(sample.labels))
    own = np.nan_to_num(sample.table())
    for _ in range(steps):
        table += rate * 6 * share[:, None] * (own - table)
    return table
