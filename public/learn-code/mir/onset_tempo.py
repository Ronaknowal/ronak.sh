"""From sound to an onset curve, and from the curve to a tempo."""
import numpy as np
from make_music import FS, lesson_song

HOP = 160                                             # 10 ms: 100 frames per second
RATE = FS / HOP


def power(x, size, hop):
    """Centred frames, Hann window. Rows are frequencies, columns are frames."""
    x = np.asarray(x, float)
    if x.ndim != 1 or len(x) < size or not np.isfinite(x).all():
        raise ValueError(f"one channel of at least {size} finite samples is needed")
    window = 0.5 - 0.5 * np.cos(2 * np.pi * np.arange(size) / size)
    x = np.pad(x, size // 2)
    frames = x[np.arange(size) + hop * np.arange(1 + (len(x) - size) // hop)[:, None]]
    return np.abs(np.fft.rfft(frames * window, axis=1)).T ** 2


def mel_bands(size, bands=40, low=30, high=8000):
    mel = lambda f: 2595 * np.log10(1 + f / 700)
    edges = 700 * (10 ** (np.linspace(mel(low), mel(high), bands + 2) / 2595) - 1)
    f = np.arange(size // 2 + 1) * FS / size
    return np.array([np.clip(np.minimum((f - a) / (b - a), (c - f) / (c - b)), 0, None)
                     for a, b, c in zip(edges, edges[1:], edges[2:])])


def rises(table):
    """What is new in each frame: positive changes from the frame before, added over the rows."""
    change = np.diff(table, axis=1, prepend=table[:, :1])
    return np.maximum(0, change).sum(axis=0)


def onset_curve(x, size=1024):
    level = 10 * np.log10(np.maximum(mel_bands(size) @ power(x, size, HOP), 1e-6))
    o = rises(np.maximum(level, level.max() - 60))
    o = np.maximum(0, o - np.convolve(o, np.ones(51) / 51, "same"))      # only what stands out nearby
    if o.max() == 0:
        raise ValueError("nothing starts in this sound: no beat can be found")
    return o / o.std()


def match(o, lag):
    """The average product of the curve with itself, slid by `lag` frames."""
    return float(np.mean(o[lag:] * o[:-lag]))


def find_period(o, prefer=120.0, width=1.0, slowest=40, fastest=240):
    """Frames between beats. `prefer` pulls towards a middling tempo; None switches that off."""
    lags = np.arange(int(np.ceil(60 * RATE / fastest)), int(60 * RATE / slowest) + 1)
    score = np.array([match(o, lag) for lag in lags])
    if prefer:
        score = score * np.exp(-0.5 * (np.log2(60 * RATE / lags / prefer) / width) ** 2)
    return int(lags[score.argmax()])


if __name__ == "__main__":
    table = np.array([[10, 10, 40, 34, 28, 22], [12, 30, 30, 30, 30, 12], [8, 8, 8, 26, 20, 14]])
    print("small table, rises only :", rises(table))
    print("small table, all changes:", np.diff(table, axis=1, prepend=table[:, :1]).sum(axis=0))

    o = np.tile([4, 0, 1, 0, 2, 0, 1, 0], 4)
    print("strong and weak hits, lag 2, 4, 6, 8, 16:", [round(match(o, k), 2) for k in (2, 4, 6, 8, 16)])
    o = np.tile([3, 0, 0, 0], 8)
    print("equal hits,           lag 4, 8, 12, 16  :", [round(match(o, k), 2) for k in (4, 8, 12, 16)])

    song = lesson_song()
    o = onset_curve(song["x"])
    print(f"\nthe song: {len(o)} frames, true beat every {60 * RATE / song['bpm']:.1f} frames")
    for bpm in (48, 96, 192):
        lag = round(60 * RATE / bpm)
        print(f"  {bpm:3d} per minute, lag {lag:3d}: match {match(o, lag):.2f}")
    print("best lag without a preference:", find_period(o, None), "  with one:", find_period(o))
