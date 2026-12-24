"""Pieces of music made from sine tones and noise, with their true beats and chords.

Everything is drawn at random from a numbered seed. No existing song is copied.
"""
import wave

import numpy as np

FS = 16000
NAMES = "C C# D D# E F F# G G# A A# B".split()
MAJOR, MINOR = (0, 4, 7), (0, 3, 7)
# Six common chords of a major key: steps above the key's first note, and the kind.
CHORDS = [(0, 0), (7, 0), (9, 1), (5, 0), (2, 1), (4, 1)]
SCALE = (0, 2, 4, 5, 7, 9, 11)


def chord_name(c):
    """0 to 11 are the major chords on C, C#, ..., 12 to 23 the minor ones."""
    return NAMES[c % 12] + ("m" if c >= 12 else "")


def hertz(pitch, cents=0.0):
    return 440.0 * 2 ** ((pitch - 69 + cents / 100) / 12)


def note(pitch, seconds, overtones, decay=3.0, cents=0.0):
    """A plucked tone: overtones at whole multiples, 8 ms fade in, 20 ms fade out."""
    t = np.arange(int(seconds * FS)) / FS
    y = np.zeros(len(t))
    for h, strength in enumerate(overtones, 1):
        f = h * hertz(pitch, cents)
        if f < 0.47 * FS:
            y += strength * np.sin(2 * np.pi * f * t) * np.exp(-decay * t * h ** 0.5)
    return y * np.minimum(1, t / 0.008) * np.clip((seconds - t) / 0.020, 0, 1)


def drum(rng, kind):
    """kick: a falling low tone. snare: short noise. hat: shorter, brighter noise."""
    seconds, decay = {"kick": (0.14, 0.04), "snare": (0.12, 0.035), "hat": (0.05, 0.012)}[kind]
    t = np.arange(int(seconds * FS)) / FS
    if kind == "kick":
        y = np.sin(2 * np.pi * (55 * t + 1.8 * (1 - np.exp(-t / 0.03))))
    else:
        y = 0.5 * rng.standard_normal(len(t))
        y = np.diff(y, prepend=0) if kind == "hat" else y
    return y * np.exp(-t / decay) * np.minimum(1, t / 0.002) * np.clip((seconds - t) / 0.01, 0, 1)


def piece(rng, beats=32, chord_beats=4, groups=(1,), drums=True, cents=0.0, bend=None,
          bpm=None, tilt=None, drum_level=1.0):
    """Returns a dict: samples x, true beats (s), chords [(start, end, number)], bpm, notes.

    groups: how many equal pulses each beat lasts, repeated. (1,) is steady, (2, 2, 3) uneven.
    bend(u): stretches the steps between beats along the piece, u from 0 to 1.
    """
    bpm = float(np.exp(rng.uniform(np.log(60), np.log(180)))) if bpm is None else float(bpm)
    key = int(rng.integers(12))
    tilt = rng.uniform(0.8, 1.8) if tilt is None else tilt
    overtones = 1 / np.arange(1, 9) ** tilt
    pulses = np.array([groups[i % len(groups)] for i in range(beats)])
    steps = pulses / np.mean(groups) * 60 / bpm
    if bend is not None:
        steps = steps * np.array([bend(i / beats) for i in range(beats)])
    at = 0.3 + np.concatenate([[0], np.cumsum(steps)])
    x = np.zeros(int((at[-1] + 0.4) * FS))
    chords, notes, last = [], [], None

    def add(y, when, gain):
        i = max(0, round(when * FS))
        x[i:i + len(y)] += gain * y[:max(0, len(x) - i)]

    def play(pitch, when, seconds, gain, decay=3.0):
        add(note(pitch, seconds, overtones, decay, cents), when, gain)
        notes.append((round(float(when), 3), int(pitch)))

    for i in range(beats):
        if i % chord_beats == 0:                              # a new chord, never the same twice running
            last = 0 if last is None else int(rng.choice([j for j in range(6) if j != last]))
            step, minor = CHORDS[last]
            root = (key + step) % 12
            triad = MINOR if minor else MAJOR
            chords.append((at[i], at[min(beats, i + chord_beats)], root + 12 * minor))
        step, when = at[i + 1] - at[i], at[i] + rng.normal(0, 0.006)
        if i % 2 == 0:
            play(36 + root, when, 1.6 * step, 0.5, 2.5)       # the bass plays the root
        turn = int(rng.integers(3))                           # which of the three notes is lowest
        for q in range(3):
            if rng.random() < 0.85:
                pitch = 48 + (root + triad[(q + turn) % 3]) % 12
                play(pitch, when + rng.normal(0, 0.004), 0.95 * step, 0.25)
        if rng.random() < 0.7:                                # melody on the beat: a note of the chord
            play(60 + (root + triad[rng.integers(3)]) % 12, when, 0.5 * step, 0.3, 4)
        n = pulses[i] if len(groups) > 1 else 2
        for j in range(1, n):
            if rng.random() < 0.6:                            # between beats: any note of the key
                play(60 + (key + SCALE[rng.integers(7)]) % 12, when + j * step / n, 0.45 * step, 0.3, 4)
        if drums:
            add(drum(rng, "kick" if i % 2 == 0 else "snare"), when, 0.8 * drum_level)
            for j in range(n):
                add(drum(rng, "hat"), when + j * step / n, 0.25 * drum_level)
    x += 0.002 * rng.standard_normal(len(x))
    return dict(x=0.45 * x / np.abs(x).max(), beats=at[:-1], chords=chords, bpm=bpm, key=key, notes=notes)


def lesson_song():
    """The song of the lesson: 32 beats at 96 per minute. Seed 23 is the first from 1 whose key is C."""
    return piece(np.random.default_rng(23), bpm=96)


if __name__ == "__main__":
    song = lesson_song()
    x = song["x"]
    print(f"{len(x)} samples   {len(x) / FS:.2f} s   {song['bpm']:.0f} beats per minute   key of {NAMES[song['key']]} major")
    print("first beats, s: ", song["beats"][:6].round(3))
    print("chords:", "  ".join(f"{chord_name(c)} {a:.1f}" for a, _, c in song["chords"]))
    print("pitches struck on the first beat:", sorted(p for t, p in song["notes"] if t < song["beats"][0] + 0.03))
    print(f"largest sample {np.abs(x).max():.2f}   root mean square {np.sqrt(np.mean(x ** 2)):.3f}")
    with wave.open("song.wav", "wb") as file:                 # quieter than the array, 16 bits
        file.setparams((1, 2, FS, 0, "NONE", ""))
        file.writeframes(np.round(x / np.abs(x).max() * 0.3 * 32767).astype("<i2").tobytes())
    with open("song-labels.csv", "w") as file:
        file.write("start_s,end_s,what\n")
        file.writelines(f"{t:.3f},{t:.3f},beat\n" for t in song["beats"])
        file.writelines(f"{a:.3f},{b:.3f},{chord_name(c)}\n" for a, b, c in song["chords"])
