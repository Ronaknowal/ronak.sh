"""Generated sounds and the table (short-time Fourier transform) used by the other programs."""
import numpy as np

FS = 16000
WIDTHS = (60, 90, 150)                       # widths of the three resonances of a vowel, Hz
VOWELS = np.array([(270, 2290, 3010), (300, 870, 2240), (730, 1090, 2440),
                   (530, 1840, 2480), (570, 840, 2410), (660, 1720, 2410)])


def fade(x, seconds=0.01):
    """Raise the start and lower the end smoothly."""
    n = int(seconds * FS)
    ramp = 0.5 - 0.5 * np.cos(np.pi * np.arange(n) / n)
    x = x.copy()
    x[:n] *= ramp
    x[-n:] *= ramp[::-1]
    return x


def vowel(pitch, resonances):
    """Harmonics of a moving pitch, made strong near three resonances. Mean power 1."""
    turns = 2 * np.pi * np.cumsum(pitch) / FS
    x = np.zeros(len(pitch))
    for h in range(1, int(7600 / pitch.max()) + 1):
        f, gain = h * pitch, 1
        for centre, width in zip(resonances, WIDTHS):
            gain = gain * centre**2 / (centre**2 - f**2 + 1j * f * width)
        x += gain.real * np.cos(h * turns) - gain.imag * np.sin(h * turns)
    return x / np.sqrt((x**2).mean())


def hiss(n, low, high, rng, slope=0):
    """Random noise between two frequencies. Mean power 1. slope -1: strong at low frequencies."""
    Z = np.fft.rfft(rng.normal(size=n))
    f = np.fft.rfftfreq(n, 1 / FS)
    x = np.fft.irfft(np.where((f < low) | (f > high), 0, Z * np.maximum(f, 50.0)**slope), n)
    return x / x.std()


def voice(rng, seconds=2.0, pitch=None, quiet=0.3, hiss_scale=0.2, with_hisses=False):
    """Vowels, hisses and pauses in random order after `quiet` seconds of silence."""
    pitch = pitch or rng.uniform(90, 230)
    x, i, hisses = np.zeros(int(seconds * FS)), int(quiet * FS), []
    while i < len(x) - int(0.12 * FS):
        n = min(int(rng.uniform(0.10, 0.28) * FS), len(x) - i)
        kind = rng.choice(3, p=[0.65, 0.2, 0.15])
        if kind == 0:
            glide = rng.normal(0, 1.5) + rng.normal(0, 1.5) * np.linspace(0, 1, n)       # semitones
            shape = VOWELS[rng.integers(6)] * rng.uniform(0.92, 1.1)
            x[i:i + n] = fade(vowel(pitch * 2**(glide / 12), shape)) * rng.uniform(0.6, 1)
        elif kind == 1:
            x[i:i + n] = fade(hiss(n, rng.uniform(3000, 4500), 7600, rng)) * hiss_scale
            hisses.append((i, i + n))
        i += n
    return (x, hisses) if with_hisses else x


def noise(rng, kind, n):
    """Steady noise with mean power 1."""
    if kind == "white":
        return hiss(n, 0, 8000, rng)
    if kind == "low":                                        # strong at low frequencies
        return hiss(n, 30, 8000, rng, slope=-1)
    if kind == "hum":                                        # 39 harmonics of about 55 Hz, with hiss
        t, f = np.arange(n) / FS, rng.uniform(45, 65)
        x = sum(np.sin(2 * np.pi * f * h * t + rng.uniform(0, 6.3)) / h for h in range(1, 40))
        x = x + 0.2 * hiss(n, 0, 8000, rng)
    elif kind == "band":                                     # one octave, with a little hiss
        centre = rng.uniform(500, 3000)
        x = hiss(n, 0.7 * centre, 1.4 * centre, rng) + 0.1 * hiss(n, 0, 8000, rng)
    else:
        raise ValueError(f"unknown noise {kind!r}")
    return x / x.std()


def mix(part, other, db):
    """Scale `other` so that `part` stands `db` decibels above it. Returns the sum and the scaled other."""
    other = other * np.sqrt((part**2).sum() / (other**2).sum() / 10**(db / 10))
    return part + other, other


def hann(N):
    return 0.5 - 0.5 * np.cos(2 * np.pi * np.arange(N) / N)


def table(x, N=400, H=None):
    """Complex table Z[k, m]. Every frame is tapered with a Hann window; zeros surround the sound."""
    H = H or N // 4
    padded = np.pad(x, (N, N + H))
    starts = H * np.arange(1 + (len(padded) - N) // H)
    return np.fft.rfft(padded[starts[:, None] + np.arange(N)] * hann(N), axis=1).T


def back(Z, length, N=400, H=None):
    """Weighted overlap-add: the exact way back from an unchanged table."""
    H, w = H or N // 4, hann(N)
    frames = np.fft.irfft(Z.T, N) * w
    total, weight = np.zeros(len(frames) * H + N), np.zeros(len(frames) * H + N)
    for m, frame in enumerate(frames):
        total[m * H:m * H + N] += frame
        weight[m * H:m * H + N] += w * w
    return total[N:N + length] / weight[N:N + length]
