"""Generated voices, microphones and conversations. Nobody was recorded.

A voice is a handful of settings. A clip is random vowels, hisses and pauses said with
those settings, then passed through a random microphone. Needs NumPy and SciPy.
"""
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import lfilter

RATE = 16_000
HOP = 160                       # samples from one frame to the next: 10 ms
VOWELS = np.array([(270, 2290, 3010), (300, 870, 2240), (730, 1090, 2440),
                   (530, 1840, 2480), (570, 840, 2410), (660, 1720, 2410)], float)


def make_voice(rng, differ=("throat", "habits", "source", "pitch")):
    """The settings that belong to one voice. Settings not in `differ` get a common value."""
    draw = dict(throat=np.exp(rng.normal(0, .07)),
                habits=np.exp(rng.normal(0, .025, 3)) * np.exp(rng.normal(0, .03, (6, 3))),
                source=(rng.uniform(.7, 1.5), rng.uniform(.80, .96), 10 ** rng.uniform(-2.2, -1.2)),
                pitch=np.exp(rng.uniform(np.log(90), np.log(230))))
    common = dict(throat=1., habits=np.ones((6, 3)), source=(1.1, .88, 10 ** -1.7), pitch=144.)
    v = {k: draw[k] if k in differ else common[k] for k in draw}
    width, slope, breath = v["source"]
    return dict(formants=VOWELS * v["throat"] * v["habits"], width=width, slope=slope,
                breath=breath, pitch=v["pitch"])


def resonance(x, hertz, width):
    r = np.exp(-np.pi * width / RATE)
    a = [1, -2 * r * np.cos(2 * np.pi * hertz / RATE), r * r]
    return lfilter([sum(a)], a, x)


def pulses(pitch, rng):
    """One pulse per cycle, shared between two samples so that the pitch is exact."""
    turns = np.cumsum(pitch) / RATE + rng.random()
    whole = np.floor(turns)
    i = np.nonzero(np.diff(whole))[0] + 1
    late = (turns[i] - whole[i]) / (pitch[i] / RATE)
    x = np.zeros(len(pitch) + 1)
    x[i] += 1 - late
    x[i - 1] += late
    return x[:-1]


def speak(rng, voice, seconds, shift):
    """Random sounds of one voice. `shift` (semitones) is how high it speaks this time."""
    n = round(seconds * RATE)
    out, at = np.zeros(n), 0
    while at < n:
        m = int(rng.uniform(.10, .26) * RATE)
        kind = rng.choice(3, p=[.72, .18, .10])
        if kind == 0:                                              # a vowel
            semitones = shift + rng.normal(0, 1.5) + rng.normal(0, 1.5) * np.linspace(0, 1, m)
            pitch = voice["pitch"] * 2 ** (semitones / 12)
            x = pulses(pitch, rng) - pitch.mean() / RATE + voice["breath"] * rng.normal(size=m)
            x = np.diff(lfilter([1], [1, -voice["slope"]], x), prepend=0)
            places = voice["formants"][rng.integers(6)] * np.exp(rng.normal(0, .02, 3))
            for f, w in zip(places, (60, 90, 150)):
                x = resonance(x, f, w * voice["width"])
            x = resonance(x, rng.uniform(3300, 4300), 250)         # fourth: new for every sound
            x *= rng.uniform(.6, 1) / (x.std() + 1e-9)
        elif kind == 1:                                            # a hiss, its place always new
            x = resonance(np.diff(rng.normal(size=m), prepend=0), rng.uniform(3000, 4800), 1500)
            x *= .25 / x.std()
        else:                                                      # a short silence
            x = np.zeros(m)
        edge = min(160, m // 4)
        rise = .5 - .5 * np.cos(np.pi * np.arange(edge) / edge)
        x[:edge] *= rise
        x[-edge:] *= rise[::-1]
        out[at:at + m] += x[:n - at]
        at += m
    return out


def make_microphone(rng):
    return dict(tilt=rng.uniform(-.5, .5), hertz=rng.uniform(300, 5000), width=rng.uniform(400, 2000),
                gain=rng.uniform(-.5, 1), noise_db=rng.uniform(10, 30), level_db=rng.uniform(-32, -20))


def record(rng, x, mic):
    y = lfilter([1, mic["tilt"]], [1], x)
    y = y + mic["gain"] * resonance(y, mic["hertz"], mic["width"])
    y = y / y.std() + 10 ** (-mic["noise_db"] / 20) * rng.normal(size=len(y))
    return 10 ** (mic["level_db"] / 20) * y


def conversation(seed, number, seconds=60):
    """One recording with 2, 3 or 4 generated voices. Returns sound and [(start, end, voice)]."""
    rng = np.random.default_rng([seed, number])
    voices = [make_voice(rng) for _ in range(2 + number % 3)]
    shift = [rng.normal(0, 2) for _ in voices]
    x, truth = np.zeros(seconds * RATE), []
    free = [0.] * len(voices)                                      # when each voice is silent again
    start, last = .5, -1
    while start < seconds - 1.5:
        others = [k for k in range(len(voices)) if k != last]
        if last < 0 or rng.random() < .25:                         # the same voice may go on
            k = last if last >= 0 else int(rng.integers(len(voices)))
            start = max(start, free[k] + .1)
        else:
            k = int(rng.choice(others))
            start = max(start, free[k] + .1)
        end = min(start + rng.uniform(1, 5), seconds - .2)
        start, end = round(start, 2), round(end, 2)
        if end - start < .5:
            break
        said = speak(rng, voices[k], end - start, shift[k] + rng.normal(0, 1))
        i = round(start * RATE)
        x[i:i + len(said)] += said
        truth.append((start, end, k))
        free[k] = end
        busy = sorted(free)[-2]                                    # never three at once
        latest = max(free)
        if rng.random() < .45:                                     # the next voice cuts in
            start = max(latest - rng.uniform(.4, 1.6), busy, start + .3)
        else:
            start = latest + rng.uniform(.1, .8)
        last = k
    return record(rng, x, make_microphone(rng)), truth


def filter_bank(bands=40, size=512):
    top = 2595 * np.log10(1 + RATE / 2 / 700)
    c = 700 * (10 ** (np.linspace(0, top, bands + 2) / 2595) - 1)
    f = np.arange(size // 2 + 1) * RATE / size
    up = (f - c[:-2, None]) / np.diff(c)[:-1, None]
    down = (c[2:, None] - f) / np.diff(c)[1:, None]
    return np.maximum(0, np.minimum(up, down)).astype("f4")


BANK = filter_bank()


def log_mel(x):
    """Rows are frames (10 ms apart, centred), columns are 40 mel bands."""
    frames = len(x) // HOP
    x = np.pad(x, (200, 400))
    cut = np.lib.stride_tricks.sliding_window_view(x, 400)[::HOP][:frames] * np.hanning(400)
    return np.log(np.abs(np.fft.rfft(cut, 512)) ** 2 @ BANK.T + 1e-8).astype("f4")


def save(name, x):
    """16-bit file with gentle ends and a peak of 0.25."""
    ramp = np.minimum(1, np.minimum(np.arange(len(x)), np.arange(len(x))[::-1]) / 320)
    wavfile.write(Path(__file__).with_name(name), RATE, np.round(x * ramp / abs(x).max() * .25 * 32767).astype("i2"))


if __name__ == "__main__":
    a, b = (make_voice(np.random.default_rng([1, v])) for v in (0, 1))
    for name, voice, seed in (("voice-1-first.wav", a, 10), ("voice-1-second.wav", a, 11), ("voice-2.wav", b, 12)):
        rng = np.random.default_rng([1, seed])
        shift = rng.normal(0, 3)
        save(name, record(rng, speak(rng, voice, 3, shift), make_microphone(rng)))
        print(f"{name}: usual pitch in this clip {voice['pitch'] * 2 ** (shift / 12):.0f} Hz, first formant of 'ee' {voice['formants'][0, 0]:.0f} Hz")
    sound, truth = conversation(1, 1)
    save("conversation.wav", sound[:12 * RATE])
    print("conversation.wav:", ", ".join(f"voice {'ABCD'[k]} {a:.1f}-{min(b, 12):.1f} s" for a, b, k in truth if a < 12))
