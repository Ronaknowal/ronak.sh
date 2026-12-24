"""Generated voices, rows of sounds, microphones, and a program that speaks from a table.

Nobody was recorded. A voice is a handful of settings. A "text" is a row of sounds:
six vowels, a hiss and a pause. These programs make their own voices and have no option
for a sound file. Needs NumPy and SciPy.
"""
import os
for name in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS", "MKL_NUM_THREADS"):
    os.environ.setdefault(name, "1")
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import fftconvolve, freqz, lfilter

RATE = 16_000
VOWELS = np.array([(270, 2290, 3010), (300, 870, 2240), (730, 1090, 2440),
                   (530, 1840, 2480), (570, 840, 2410), (660, 1720, 2410)], float)
NAMES = ["ee", "oo", "ah", "eh", "aw", "ae", "hiss", "pause"]
HISS, PAUSE = 6, 7


def mel_points(low, high, count):
    mel = np.linspace(*(2595 * np.log10(1 + np.array([low, high]) / 700)), count)
    return 700 * (10 ** (mel / 2595) - 1)


POINTS = mel_points(150, 7500, 40)          # a table holds one height in dB at each of these


# ---- a voice and its true table ----

def make_voice(rng):
    """The settings that belong to one voice."""
    throat = np.exp(rng.normal(0, .07))
    habits = np.exp(rng.normal(0, .025, 3)) * np.exp(rng.normal(0, .03, (6, 3)))
    return dict(throat=throat, habits=habits, formants=VOWELS * throat * habits, width=rng.uniform(.7, 1.5), slope=rng.uniform(.80, .96),
                breath=10 ** rng.uniform(-2.2, -1.2), pitch=np.exp(rng.uniform(np.log(90), np.log(230))),
                speed=np.exp(rng.normal(0, .2)))


def pole_pair(hertz, width):
    r = np.exp(-np.pi * width / RATE)
    return np.array([1, -2 * r * np.cos(2 * np.pi * hertz / RATE), r * r])


def true_table(voice):
    """Heights in dB at 40 frequencies for each vowel, worked out from the settings, not from sound."""
    def height(a, b=1.):
        return 20 * np.log10(abs(freqz(b, a, POINTS, fs=RATE)[1]))
    fourth = np.mean([height(pole_pair(f, 250)) for f in np.linspace(3300, 4300, 21)], 0)
    source = height([1, -voice["slope"]], [1, -1])
    table = np.array([source + fourth + sum(height(pole_pair(f, w * voice["width"])) for f, w in zip(row, (60, 90, 150)))
                      for row in voice["formants"]])
    return table - table.mean(1, keepdims=True)


# ---- rows of sounds ----

def random_text(rng, count):
    """No sound twice in a row; no pause at the ends."""
    text = []
    while len(text) < count:
        s = int(rng.choice(8, p=[.12] * 6 + [.18, .10]))
        if (text and s == text[-1]) or (s == PAUSE and len(text) in (0, count - 1)):
            continue
        text.append(s)
    return text


def pulses(pitch, rng):
    """One pulse per cycle at its exact time: a short piece of a sinc, not a jump to the next sample."""
    turns = np.cumsum(pitch) / RATE + rng.random()
    whole = np.floor(turns)
    i = np.nonzero(np.diff(whole))[0] + 1
    late = (turns[i] - whole[i]) / (pitch[i] / RATE)              # how long ago, in samples
    reach = np.arange(-15, 16)
    x = np.zeros(len(pitch) + 32)
    away = reach + late[:, None]
    np.add.at(x, i[:, None] + 16 + reach, np.sinc(away) * np.cos(np.pi * away / 33) ** 2)
    return x[16:-16]


def speak(rng, text, pitch, speed, vowel):
    """Say a row of sounds. `vowel(source, label)` turns a buzz into a vowel. Returns sound and marks."""
    parts, marks, at = [], [], 0
    for s in text:
        m = int(rng.uniform(.10, .26) * speed * RATE)
        if s < HISS:
            semitones = rng.normal(0, 1.5) + rng.normal(0, 1.5) * np.linspace(0, 1, m)
            f0 = pitch * 2 ** (semitones / 12)
            x = vowel(pulses(f0, rng) - f0.mean() / RATE, s)
            x *= rng.uniform(.6, 1) / (x.std() + 1e-9)
        elif s == HISS:                                            # its place belongs to no voice
            a = pole_pair(rng.uniform(3000, 4800), 1500)
            x = lfilter([1], a, np.diff(rng.normal(size=m), prepend=0))
            x *= .25 / x.std()
        else:
            x = np.zeros(m)
        edge = min(160, m // 4)
        rise = .5 - .5 * np.cos(np.pi * np.arange(edge) / edge)
        x[:edge] *= rise
        x[-edge:] *= rise[::-1]
        parts.append(x)
        marks.append((s, at, at + m))
        at += m
    return np.concatenate(parts), marks


def say(rng, voice, text, shift=0.):
    """The voice itself. `shift` (semitones) is how high it speaks this time."""
    def vowel(x, s):
        x = x + voice["breath"] * rng.normal(size=len(x))
        x = np.diff(lfilter([1], [1, -voice["slope"]], x), prepend=0)
        for f, w in zip(voice["formants"][s] * np.exp(rng.normal(0, .02, 3)), (60, 90, 150)):
            x = lfilter([1], pole_pair(f, w * voice["width"]), x)
        return lfilter([1], pole_pair(rng.uniform(3300, 4300), 250), x)
    return speak(rng, text, voice["pitch"] * 2 ** (shift / 12), voice["speed"], vowel)


def talk(rng, voice, seconds):
    """A clip of an exact length with a random row of sounds and a random height of voice."""
    count = int(seconds / .1 / voice["speed"]) + 4
    x, marks = say(rng, voice, random_text(rng, count), rng.normal(0, 3))
    n = round(seconds * RATE)
    return x[:n], [(s, a, min(b, n)) for s, a, b in marks if a < n]


# ---- speak from a table: the same program for every way of copying ----

def filter_from(heights, taps=1024):
    """A filter whose loudness curve passes through the 40 heights (minimum phase)."""
    grid = np.arange(taps + 1) * RATE / 2 / taps
    c = np.fft.irfft(np.interp(grid, POINTS, heights) * np.log(10) / 20)
    c[1:taps] *= 2
    c[taps + 1:] = 0
    fade = np.minimum(1, 2 - 2 * np.arange(taps) / taps)           # a soft end instead of a cut
    return np.fft.irfft(np.exp(np.fft.rfft(c)))[:taps] * fade


def render(rng, table, pitch, text, speed=1.):
    filters = [filter_from(row) for row in table]
    def vowel(x, s):
        return fftconvolve(x + 10 ** -1.7 * rng.normal(size=len(x)), filters[s])[:len(x)]
    return speak(rng, text, pitch, speed, vowel)


# ---- microphones ----

def make_microphone(rng):
    return dict(tilt=rng.uniform(-.5, .5), hertz=rng.uniform(300, 5000), width=rng.uniform(400, 2000),
                gain=rng.uniform(-.5, 1), noise_db=rng.uniform(10, 30))


def microphone_filter(mic):
    a = pole_pair(mic["hertz"], mic["width"])
    return np.convolve([1, mic["tilt"]], a + np.array([mic["gain"] * a.sum(), 0, 0])), a


def record(rng, x, mic):
    y = lfilter(*microphone_filter(mic), x)
    return y / y.std() + 10 ** (-mic["noise_db"] / 20) * rng.normal(size=len(y))


def microphone_curve(mic):
    b, a = microphone_filter(mic)
    y = 20 * np.log10(abs(freqz(b, a, POINTS, fs=RATE)[1]))
    return y - y.mean()


def save(path, x):
    """16-bit file with gentle ends and a peak of 0.25."""
    ramp = np.minimum(1, np.minimum(np.arange(len(x)), np.arange(len(x))[::-1]) / 320)
    wavfile.write(Path(path), RATE, np.round(x * ramp / abs(x).max() * .25 * 32767).astype("i2"))


if __name__ == "__main__":
    voice = make_voice(np.random.default_rng([1, 0]))
    text = random_text(np.random.default_rng([1, 1]), 8)
    x, marks = say(np.random.default_rng([1, 2]), voice, text)
    print("a row of sounds:", " ".join(NAMES[s] for s in text), f"({len(x) / RATE:.2f} s)")
    print("usual pitch", round(voice["pitch"]), "Hz; formants of 'ee':", voice["formants"][0].round())
    print("true table: vowels, heights =", true_table(voice).shape)
