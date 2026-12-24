"""Make simple generated voices with two settings, usual and raised, and measure them. Nobody was recorded.

    python voices.py 1001        writes world-1001.csv (about half a minute)
"""
import csv
import sys

import numpy as np

FS = 16000                      # samples per second
W, H = 640, 320                 # frame of 40 ms, a step of 20 ms
MEASURES = ["pitch", "pitch_spread", "level", "balance", "pauses", "length", "background"]


def new_speaker(rng, habit=0.0):
    """habit: how many dB louder this person's usual voice is; slope and pitch go with it."""
    return {"pitch": 100 * 2 ** (rng.uniform(0, 1.2) + habit / 6 * 3 / 12),   # own usual pitch, Hz
            "step": rng.uniform(2, 5),                                        # semitones added when raised
            "slope": rng.uniform(0.8, 1.6) - 0.35 * habit / 6,                # how fast high harmonics fade
            "level": rng.normal(0, 2) + habit, "pace": rng.uniform(0.85, 1.2)}


def new_sentence(rng):
    """Four to six syllables: length in s, tune in semitones, pause after it in s."""
    return [(rng.uniform(0.12, 0.3), rng.normal(0, 2), rng.uniform(0, 0.12)) for _ in range(rng.integers(4, 7))]


def new_room(rng):
    return {"gain": rng.uniform(-12, 0), "colour": rng.uniform(-0.5, 0.5), "noise": 10 ** rng.uniform(-4, -3)}


def speak(rng, speaker, sentence, room, raised):
    """One clip and the middle pitch it was made with."""
    base = speaker["pitch"] * 2 ** (speaker["step"] * raised / 12)
    slope = speaker["slope"] - 0.35 * raised + rng.normal(0, 0.08)
    parts, used = [], []
    for length, tune, pause in sentence:
        n = int(length * speaker["pace"] * FS * rng.uniform(0.93, 1.07))
        pitch = base * 2 ** ((tune + rng.normal(0, 0.5) + np.linspace(0.5, -0.5, n)) / 12)
        phase = 2 * np.pi * np.cumsum(pitch) / FS
        x = sum(k ** -slope * np.sin(k * phase) for k in range(1, min(16, int(3800 / pitch.max()) + 1)))
        x /= np.sqrt((x ** 2).mean())
        edge = min(320, n // 4)
        x[:edge] *= np.linspace(0, 1, edge)
        x[-edge:] *= np.linspace(1, 0, edge)
        parts += [x, np.zeros(int(pause * FS))]
        used.append(pitch)
    gain = speaker["level"] + 6 * raised + room["gain"] + rng.normal(0, 2)
    x = 0.02 * 10 ** (gain / 20) * np.concatenate(parts)
    y = x.copy()
    y[1:] += room["colour"] * x[:-1]
    return y + rng.normal(size=len(y)) * room["noise"], np.median(np.concatenate(used))


def frame_pitch(frames):
    """Pitch of each frame in Hz, and how well the frame matches its shifted copy (1 is perfectly)."""
    x = frames - frames.mean(axis=1, keepdims=True)
    power = np.abs(np.fft.rfft(x, 2 * W)) ** 2                    # zeros after the frame: no wrap-around
    sums = np.fft.irfft(power)[:, :W]                             # sum of products at every lag
    match = sums / (W - np.arange(W))                             # mean: divide by the number of pairs
    match /= np.maximum(match[:, :1], 1e-12)
    first, last = FS // 400, FS // 70                             # search from 400 Hz down to 70 Hz
    window = match[:, first:last]
    best = window.max(axis=1)
    lag = first + (window >= 0.9 * best[:, None]).argmax(axis=1)  # near ties: the shortest lag wins
    rows = np.arange(len(x))
    for _ in range(12):                                           # climb to the top of that peak
        lag = np.where(match[rows, lag + 1] > match[rows, lag], lag + 1, lag)
    return FS / lag, best


def measure(x):
    """Seven numbers for one clip, in the order of MEASURES."""
    frames = np.lib.stride_tricks.sliding_window_view(x, W)[::H]
    power = (frames ** 2).mean(axis=1)
    level = 10 * np.log10(power + 1e-10)
    pitch, match = frame_pitch(frames)
    voiced = (match > 0.35) & (level > level.max() - 20)
    if voiced.sum() < 3:
        voiced = level > level.max() - 10
    semitones = 12 * np.log2(pitch[voiced] / 100)                 # above 100 Hz
    spectrum = (np.abs(np.fft.rfft(frames[voiced] * np.hanning(W))) ** 2).sum(axis=0)
    f = np.fft.rfftfreq(W, 1 / FS)
    high, low = spectrum[(f > 1000) & (f < 4000)].sum(), spectrum[(f > 50) & (f <= 1000)].sum()
    return [np.median(semitones), semitones.std(), 10 * np.log10(power[voiced].mean()),
            10 * np.log10(high / low), 1 - voiced.mean(), len(x) / FS, np.percentile(level, 5)]


def world(seed, clips=600, speakers=24, sentences=12, rooms=12):
    """Every clip in both settings. Rows: clip, speaker, sentence, room, raised, pitch used, seven measurements."""
    rng = np.random.default_rng(seed)
    people = [new_speaker(rng) for _ in range(speakers)]
    texts = [new_sentence(rng) for _ in range(sentences)]
    places = [new_room(rng) for _ in range(rooms)]
    for i in range(clips):
        s, t, r = i % speakers, rng.integers(sentences), rng.integers(rooms)
        for raised in (0, 1):
            x, used = speak(rng, people[s], texts[t], places[r], raised)
            yield [i, s, t, r, raised, round(12 * np.log2(used / 100), 3)] + [round(float(v), 3) for v in measure(x)]


if __name__ == "__main__":
    for seed in map(int, sys.argv[1:]):
        with open(f"world-{seed}.csv", "w", newline="") as f:
            out = csv.writer(f)
            out.writerow(["clip", "speaker", "sentence", "room", "raised", "pitch_used"] + MEASURES)
            out.writerows(world(seed))
        print("wrote", f"world-{seed}.csv", flush=True)
