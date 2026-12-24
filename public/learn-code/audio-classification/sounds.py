"""Six kinds of household sound, made by formulas. No recording is used.

A home fixes the room, the background, the microphone and the pitch of its devices.
A clip is 10 seconds from one home, with a timed label for every sound in it.
"""
import json
import os
from pathlib import Path

os.environ.setdefault("OMP_NUM_THREADS", "2")
import numpy as np
from scipy.signal import oaconvolve

FS, SECONDS = 16_000, 10
KINDS = ["knock", "alarm", "timer", "rising", "falling", "motor"]
WINDOW, HOP, BANDS, STEP = 1024, 320, 64, 5       # samples, samples, mel bands, frames in one output step


# ---------- log-mel table, as in the Audio Sampling lesson ----------
def mel_bank():
    mel = lambda f: 2595 * np.log10(1 + f / 700)
    corner = 700 * (10 ** (np.linspace(mel(50), mel(8000), BANDS + 2) / 2595) - 1)
    f = np.arange(WINDOW // 2 + 1) * FS / WINDOW
    up = (f - corner[:-2, None]) / (corner[1:-1] - corner[:-2])[:, None]
    down = (corner[2:, None] - f) / (corner[2:] - corner[1:-1])[:, None]
    return np.maximum(0, np.minimum(up, down)).astype(np.float32), corner[1:-1]


BANK, BAND_CENTRES = mel_bank()
HANN = (0.5 - 0.5 * np.cos(2 * np.pi * np.arange(WINDOW) / WINDOW)).astype(np.float32)


def log_mel(x):
    """(frames, bands) in dB. Frame m is centred on sample m * HOP; the last frame is dropped."""
    padded = np.pad(x, WINDOW // 2).astype(np.float32)
    frames = np.lib.stride_tricks.sliding_window_view(padded, WINDOW)[::HOP][: len(x) // HOP]
    power = np.abs(np.fft.rfft(frames * HANN, axis=1)) ** 2
    return (10 * np.log10(power.astype(np.float32) @ BANK.T + 1e-7)).astype(np.float32)


# ---------- a home ----------
def smooth_curve(rng, db):
    knots = rng.uniform(-db, db, 7)
    return lambda f: np.interp(np.log2(np.maximum(f, 40) / 40) / np.log2(200), np.linspace(0, 1, 7), knots)


def filter_from(gain_db, taps=1023):
    """A symmetric filter whose loudness curve over frequency is gain_db."""
    size = 4096
    f = np.fft.rfftfreq(size, 1 / FS)
    h = np.fft.irfft(10 ** (gain_db(f) / 20), size)
    return np.roll(h, taps // 2)[:taps] * np.hanning(taps)


def make_home(rng, room=None):
    room = room or ("kitchen" if rng.random() < 0.5 else "bedroom")
    colour, slope = smooth_curve(rng, 9), rng.uniform(-6, -2)
    t60 = rng.uniform(0.25, 0.4) if room == "kitchen" else rng.uniform(0.08, 0.2)
    n = int(t60 * FS)
    echo = rng.standard_normal(n) * 10 ** (-3 * np.arange(n) / n)
    echo *= rng.uniform(0.2, 0.35) / np.sqrt(np.sum(echo ** 2))
    echo[0] += 1
    return dict(
        room=room, echo=echo, mic=filter_from(smooth_curve(rng, 6)),
        background=filter_from(lambda f: colour(f) + slope * np.log2(np.maximum(f, 60) / 60)),
        level=rng.uniform(-52, -42), noise_seed=int(rng.integers(1 << 31)),
        hum=rng.uniform(0.5, 0.9) if room == "kitchen" else 0.0,      # a refrigerator, at 100 Hz and above
        knock=(rng.uniform(90, 260), rng.uniform(300, 700), rng.uniform(0.02, 0.05)),
        alarm=rng.uniform(2800, 3400), timer=rng.uniform(1300, 1900),
        beep_every=dict(alarm=rng.uniform(0.2, 0.34), timer=rng.uniform(0.2, 0.34)),
        chime=(rng.uniform(450, 900), rng.uniform(1.5, 2.2)), motor=rng.uniform(75, 150))


# ---------- one sound that fills exactly its own length ----------
def fade(n, seconds=0.01):
    k = min(int(seconds * FS), n // 2)
    ramp = 0.5 - 0.5 * np.cos(np.pi * np.arange(k) / max(k, 1))
    e = np.ones(n)
    e[:k], e[n - k:] = ramp, ramp[::-1]
    return e


def starts(length, on, every):
    """Pulse starts, evenly spaced, so that the last pulse ends at the end of the sound."""
    return np.linspace(0, length - on, max(1, round((length - on) / every)) + 1) if length > 1.5 * on else np.zeros(1)


def make_sound(kind, length, home, rng):
    n = round(length * FS)
    x, tune = np.zeros(n), rng.uniform(0.98, 1.02)
    if kind == "motor":
        t = np.arange(n) / FS
        f = home["motor"] * tune * (1 + 0.01 * np.sin(2 * np.pi * rng.uniform(0.5, 1.5) * t))
        phase = 2 * np.pi * np.cumsum(f) / FS
        for h in range(1, 25):
            x += np.sin(h * phase + rng.uniform(0, 2 * np.pi)) / h ** 0.7
        x = (x + 0.6 * rng.standard_normal(n)) * fade(n, 0.05)
    else:
        if kind in ("alarm", "timer"):
            on, every = 0.12, home["beep_every"][kind]
        elif kind == "knock":
            on, every = 0.12, rng.uniform(0.22, 0.34)
        else:
            on, every = 0.36, 0.44
        begin = starts(length, on, every)
        if len(begin) == 1:
            on = length                                  # a short chime is one glide over the whole length
        for s in begin:
            a = round(s * FS)
            m = min(round(on * FS), n - a)
            t = np.arange(m) / FS
            if kind in ("alarm", "timer"):
                f = home[kind] * tune
                x[a:a + m] += fade(m) * (np.sin(2 * np.pi * f * t) + 0.2 * np.sin(4 * np.pi * f * t))
            elif kind == "knock":
                low, high, tau = home["knock"]
                thump = np.sin(2 * np.pi * low * t) + 0.6 * np.sin(2 * np.pi * high * t)
                x[a:a + m] += rng.uniform(0.7, 1) * (np.exp(-t / tau) * thump + 0.5 * np.exp(-t / 0.004) * rng.standard_normal(m))
            else:
                u = np.arange(m) / m
                f0, ratio = home["chime"]
                f = f0 * tune * ratio ** (u if kind == "rising" else 1 - u)
                phase = 2 * np.pi * np.cumsum(f) / FS
                x[a:a + m] += fade(m, 0.03) * (np.sin(phase) + 0.3 * np.sin(2 * phase) + 0.1 * np.sin(3 * phase))
    return x / np.sqrt(np.mean(x ** 2))


def background(home, first, last):
    """Seconds first..last of this home's endless background: the same numbers however it is cut."""
    pad = 1
    noise = np.concatenate([np.random.default_rng([home["noise_seed"], s + pad]).standard_normal(FS) for s in range(first - pad, last + pad)])
    b = oaconvolve(noise, home["background"], mode="same")[pad * FS:-pad * FS]
    b /= np.sqrt(np.sum(home["background"] ** 2))
    if home["hum"]:
        t = np.arange(first * FS, last * FS) / FS
        b = b + home["hum"] * sum(np.sin(2 * np.pi * 100 * h * t + h) / h for h in range(1, 6))
    return b


def record(home, events, rng, first=0, last=SECONDS, scale=None):
    """Mix events (kind or samples, onset, offset, level in dB over the background) with echo, background and microphone."""
    x = background(home, first, last)
    scale = scale or np.sqrt(np.mean(x ** 2))
    x = x.copy()
    for kind, onset, offset, level in events:
        y = make_sound(kind, offset - onset, home, rng) if isinstance(kind, str) else kind
        y = oaconvolve(y, home["echo"]) * scale * 10 ** (level / 20)       # full length: the echo is cut, never wrapped
        a = round((onset - first) * FS)
        lo, hi = max(a, 0), min(a + len(y), len(x))
        if hi > lo:
            x[lo:hi] += y[lo - a:hi - a]
    return oaconvolve(x, home["mic"], mode="same") * 10 ** (home["level"] / 20)


def draw_events(rng, kind_chance=None):
    """0 to 4 sounds. Kind, length, start and level are drawn separately; the same kind may come twice."""
    events = []
    for _ in range(rng.choice(5, p=[0.10, 0.25, 0.30, 0.22, 0.13])):
        for _ in range(50):
            kind = KINDS[rng.choice(6, p=kind_chance)]
            length = float(np.exp(rng.uniform(np.log(0.4), np.log(7))))
            onset = float(rng.uniform(0, SECONDS - length))
            new = (kind, round(onset, 3), round(onset + length, 3), round(float(rng.uniform(-15, 10)), 1))
            if all(e[0] != kind or new[1] >= e[2] + 0.5 or e[1] >= new[2] + 0.5 for e in events):
                events.append(new)
                break
    return sorted(events, key=lambda e: e[1])


# ---------- labels ----------
STEP_CENTRES = (STEP * np.arange(SECONDS * FS // HOP // STEP) + (STEP - 1) / 2) * HOP / FS     # 0.1 j + 0.04 s


def step_labels(events, centres=STEP_CENTRES):
    y = np.zeros((len(centres), len(KINDS)), np.float32)
    for kind, onset, offset, *_ in events:
        if kind in KINDS:
            y[(centres >= onset) & (centres < offset), KINDS.index(kind)] = 1
    return y


# ---------- sets of clips, kept in ./cache in files of ten homes ----------
def make_part(file, seed, homes, clips, tied):
    mel, events, room, loud = [], [], [], []
    for h in homes:
        home = make_home(np.random.default_rng([seed, h]))
        chance = None
        if tied:                                            # alarms almost only in kitchens
            a = 0.32 if home["room"] == "kitchen" else 0.013
            chance = [a if k == "alarm" else (1 - a) / 5 for k in KINDS]
        for c in clips:
            rng = np.random.default_rng([seed, h, c, int(tied)])
            ev, begin = draw_events(rng, chance), 20 * c    # clips of one home never share background
            x = record(home, [(k, a + begin, b + begin, q) for k, a, b, q in ev], rng, begin, begin + SECONDS)
            mel.append(log_mel(x).astype(np.float16))
            events.append(json.dumps(ev))
            room.append(home["room"])
            loud.append((20 * np.log10(np.sqrt(np.mean(x ** 2))), 20 * np.log10(np.abs(x).max())))
    file.parent.mkdir(exist_ok=True)
    np.savez(file, mel=np.stack(mel), events=events, room=room, loud=loud, home=np.repeat(list(homes), len(clips)))


def dataset(seed, homes, clips=range(12), tied=False):
    """One home comes from (seed, home) and one clip from (seed, home, clip)."""
    parts = []
    for k in range(homes.start, homes.stop, 10):
        some = range(k, min(k + 10, homes.stop))
        file = Path("cache") / f"{seed}-homes{some.start}to{some.stop - 1}-clips{clips.start}to{clips.stop - 1}{'-tied' if tied else ''}.npz"
        if not file.exists():
            make_part(file, seed, some, clips, tied)
        with np.load(file) as z:
            parts.append({name: z[name] for name in z.files})
    d = {name: np.concatenate([p[name] for p in parts]) for name in parts[0]}
    d["events"] = [json.loads(e) for e in d["events"]]
    d["steps"] = np.stack([step_labels(e) for e in d["events"]])
    d["tags"] = np.array([[float(any(e[0] == k for e in ev)) for k in KINDS] for ev in d["events"]], np.float32)
    return d
