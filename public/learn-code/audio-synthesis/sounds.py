"""Shared by the programs in this folder: the clip, more generated clips, the spectrogram and the way back."""
import wave

import numpy as np

from make_clip import FS, fade, hiss, vowel

N, H = 400, 160                                    # window and transform length, hop: 25 ms and 10 ms
WINDOW = 0.5 - 0.5 * np.cos(2 * np.pi * np.arange(N) / N)


def read(path="see-two.wav"):
    with wave.open(path) as f:
        return np.frombuffer(f.readframes(f.getnframes()), "<i2") / 32768


def random_clip(rng, seconds=2.0):
    """Invented vowels and hisses, one after the other. No voice was recorded."""
    parts, n = [], round(seconds * FS)
    while sum(map(len, parts)) < n:
        kind, size = rng.integers(3), int(rng.uniform(0.08, 0.30) * FS)
        if kind < 2:
            pitch = rng.uniform(90, 220) * (1 + rng.uniform(-0.15, 0.15) * np.linspace(0, 1, size))
            resonances = rng.uniform(270, 750), rng.uniform(850, 2300), rng.uniform(2300, 3100)
            parts.append(fade(vowel(pitch, resonances)) * rng.uniform(0.4, 1))
        else:
            parts.append(fade(hiss(size, rng.uniform(2000, 4500), 7600, rng.uniform(0.04, 0.12), rng)))
    return np.concatenate(parts)[:n] + rng.normal(size=n) * 0.003


def stft(x):
    """Z[k, m], centred frames, zeros beyond both ends."""
    x = np.pad(x, N // 2)
    starts = np.arange(1 + (len(x) - N) // H) * H
    return np.fft.rfft(x[starts[:, None] + np.arange(N)] * WINDOW, axis=1).T


def inverse(Z, length):
    """Window again, add the frames up, divide by the sum of the squared windows."""
    total, weight = np.zeros(length + N), np.zeros(length + N)
    for m, frame in enumerate(np.fft.irfft(Z.T, N)):
        total[m * H:m * H + N] += frame * WINDOW
        weight[m * H:m * H + N] += WINDOW**2
    return total[N // 2:N // 2 + length] / weight[N // 2:N // 2 + length]


def gap_db(x, target):
    """Magnitude gap of a wave against a table of target magnitudes, over all N rows, in dB."""
    rows = np.full((N // 2 + 1, 1), 2.0)
    rows[[0, -1]] = 1                              # the other rows stand for themselves and their mirror row
    return 10 * np.log10((rows * (np.abs(stft(x)) - target) ** 2).sum() / (rows * target**2).sum())


def mel_filters(bands=80):
    """HTK formula, 0 to 8,000 Hz, every triangle with peak 1."""
    top = 2595 * np.log10(1 + FS / 2 / 700)
    edge = 700 * (10 ** (np.linspace(0, top, bands + 2) / 2595) - 1)
    f = np.arange(N // 2 + 1) * FS / N
    return np.stack([np.maximum(0, np.minimum((f - a) / (b - a), (c - f) / (c - b)))
                     for a, b, c in zip(edge, edge[1:], edge[2:])])


def snr_db(x, y):
    return 10 * np.log10((x @ x) / max((y - x) @ (y - x), 1e-300))


def si_sdr_db(x, y):
    """Signal over error after the best single change of level (and sign)."""
    part = (y @ x) / (x @ x) * x
    return 10 * np.log10((part @ part) / max((y - part) @ (y - part), 1e-300))
