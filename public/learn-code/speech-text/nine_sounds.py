"""Generated voices that say nine sounds in random order, with exact times. Nobody was recorded.

python nine_sounds.py        prints what is in the three parts and saves nothing
"""
import numpy as np
from scipy.signal import lfilter

RATE, HOP = 16_000, 160                                   # samples per second; one frame every 10 ms
NAMES = ["quiet", "ee", "oo", "ah", "eh", "s", "sh", "t", "k", "m"]
FORMANTS = {1: (270, 2290, 3010), 2: (300, 870, 2240), 3: (730, 1090, 2440), 4: (530, 1840, 2480), 9: (250, 1100, 2200)}
USUAL = {1: .14, 2: .14, 3: .15, 4: .12, 5: .11, 6: .12, 9: .09}      # middle length in seconds
PARTS = {"training": (41, 60, 50), "development": (42, 15, 20), "test": (43, 40, 20)}    # seed, voices, clips each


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


def make_voice(rng):
    return dict(throat=np.exp(rng.normal(0, .07)), habit=np.exp(rng.normal(0, .025, (10, 3))),
                pitch=np.exp(rng.uniform(np.log(90), np.log(230))), slope=rng.uniform(.80, .96),
                breath=10 ** rng.uniform(-2.2, -1.2), pace=rng.uniform(.8, 1.25))


def noise(n, hertz, width, rng):
    x = resonance(resonance(rng.normal(size=n), hertz, width), hertz, width)
    return x / x.std()


def say(name, voice, rng):
    """One sound with gentle ends of 10 ms. t and k are 60 to 100 ms of quiet and then a short burst."""
    throat = voice["throat"]
    if name in (7, 8):
        wait, n = (round(rng.uniform(*r) * RATE) for r in ((.06, .10), (.02, .04)))
        hertz = rng.uniform(4000, 5200) if name == 7 else rng.uniform(1500, 2300)
        burst = noise(n, hertz * throat, 1500 if name == 7 else 700, rng) * np.exp(-np.arange(n) / (.4 * n))
        return np.r_[np.zeros(wait), burst * rng.uniform(.3, .8)]
    n = round(USUAL[name] * np.exp(rng.normal(0, .25)) * voice["pace"] * RATE)
    if name in (5, 6):
        hertz = rng.uniform(5200, 6600) if name == 5 else rng.uniform(2500, 3300)
        x = noise(n, min(hertz * throat, 7200), 1400, rng) * rng.uniform(.15, .5)
    else:
        pitch = voice["pitch"] * 2 ** ((rng.normal(0, 1.5) + rng.normal(0, 1.5) * np.linspace(0, 1, n)) / 12)
        x = pulses(pitch, rng) - pitch.mean() / RATE + voice["breath"] * rng.normal(size=n)
        x = np.diff(lfilter([1], [1, -voice["slope"]], x), prepend=0)
        for f, width in zip(np.array(FORMANTS[name]) * throat * voice["habit"][name], (60, 90, 150)):
            x = resonance(x, f, width * (3 if name == 9 and f > 600 else 1))
        x *= (rng.uniform(.25, .7) if name == 9 else rng.uniform(.5, 1)) / (x.std() + 1e-9)
    edge = np.sin(np.linspace(0, np.pi / 2, 160)) ** 2
    x[:160] *= edge
    x[-160:] *= edge[::-1]
    return x


def make_clip(voice, rng):
    """3 to 6 sounds, no two equal neighbours, quiet at both ends and at about a third of the joins."""
    order, count = [], int(rng.integers(3, 7))
    while len(order) < count:
        name = int(rng.integers(1, 10))
        if not order or order[-1] != name:
            order.append(name)
    pieces, times, at = [], [], 0

    def quiet():
        nonlocal at
        n = round(rng.uniform(.05, .20) * RATE)
        pieces.append(np.zeros(n))
        at += n

    quiet()
    for i, name in enumerate(order):
        if i and rng.random() < 1 / 3:
            quiet()
        x = say(name, voice, rng)
        pieces.append(x)
        times.append((at / RATE, (at + len(x)) / RATE, name))
        at += len(x)
    quiet()
    x = np.concatenate(pieces)
    x = lfilter([1, rng.uniform(-.5, .5)], [1], x)                    # a new microphone for every clip
    x = x + rng.uniform(-.5, 1) * resonance(x, rng.uniform(300, 5000), rng.uniform(400, 2000))
    x = .05 * (x / x.std() + 10 ** (-rng.uniform(10, 30) / 20) * rng.normal(size=len(x)))
    return x, times


def filter_bank(bands=40, size=512):
    top = 2595 * np.log10(1 + RATE / 2 / 700)
    c = 700 * (10 ** (np.linspace(0, top, bands + 2) / 2595) - 1)
    f = np.arange(size // 2 + 1) * RATE / size
    up = (f - c[:-2, None]) / np.diff(c)[:-1, None]
    down = (c[2:, None] - f) / np.diff(c)[1:, None]
    return np.maximum(0, np.minimum(up, down)).astype("f4")


BANK = filter_bank()
WINDOW = np.hanning(400)                                  # 25 ms


def log_mel(x):
    """Rows are frames, frame m centred at m x 10 ms; columns are 40 mel bands."""
    frames = len(x) // HOP + 1
    x = np.pad(x, (200, 400))
    cut = np.lib.stride_tricks.sliding_window_view(x, 400)[::HOP][:frames] * WINDOW
    return np.log(np.abs(np.fft.rfft(cut, 512)) ** 2 @ BANK.T + 1e-8).astype("f4")


def frame_names(times, frames):
    names, at = np.zeros(frames, int), np.arange(frames) * HOP / RATE
    for start, end, name in times:
        names[(at >= start) & (at < end)] = name
    return names


def clip(seed, voice, number):
    """The clip `number` of one voice, always the same for the same three numbers."""
    return make_clip(make_voice(np.random.default_rng([seed, voice])), np.random.default_rng([seed, voice, number]))


def part(name, voices=None, seed=None):
    """[(voice, frames x 40 table, [(start s, end s, sound), ...]), ...] for one part."""
    own, many, each = PARTS[name]
    out = []
    for v in range(voices or many):
        for i in range(each):
            x, times = clip(own if seed is None else seed, v, i)
            out.append((v, log_mel(x), times))
    return out


if __name__ == "__main__":
    for name, (seed, voices, each) in PARTS.items():
        clips = part(name)
        sounds = [t for _, _, times in clips for t in times]
        print(f"{name:12s} {voices} voices x {each} clips = {len(clips)} clips, {len(sounds)} sounds, "
              f"{sum(len(a) for _, a, _ in clips) / 100 / 60:.1f} minutes, clip lengths {min(len(a) for _, a, _ in clips) / 100:.2f} to {max(len(a) for _, a, _ in clips) / 100:.2f} s")
    print("middle length in the test part, ms:", ", ".join(f"{NAMES[k]} {1000 * np.median([b - a for a, b, n in sounds if n == k]):.0f}" for k in range(1, 10)))
