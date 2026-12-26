"""Tapes in an invented language. Everything is made by this program; nobody was recorded.

A language has 12 sounds: 7 voiced ones (two resonances, F1 and F2) and 5 hisses (one).
Words are fixed rows of 2 to 4 sounds. A speaker stretches all resonances by one factor (the
length of the throat), says every sound with an own small deviation, and has a pitch, a tempo and
a microphone. No sound carries a mark where it starts.
"""
import numpy as np

RATE, HOP, WINDOW, FFT, BANDS = 8000, 160, 200, 256, 24
FRAMES = 120                                  # 2.4 seconds
VOICED, HISS = 7, 5
SOUNDS = VOICED + HISS
BLOCK = 40                                    # 5 ms: resonances are held constant this long


def language(rng, words=60):
    """Resonances of the sounds, the word list and how often each word is said."""
    points = []
    while len(points) < VOICED:               # voiced: (log F1, log F2), not too close
        p = np.array([rng.uniform(np.log(300), np.log(800)), rng.uniform(np.log(950), np.log(2300))])
        if all(np.hypot(*(p - q)) > 0.2 for q in points):
            points.append(p)
    hiss = np.log(np.linspace(1300, 3100, HISS)) + rng.uniform(-.03, .03, HISS)
    lexicon = []
    while len(lexicon) < words:
        w = [int(rng.integers(SOUNDS))]
        for _ in range(rng.integers(1, 4)):
            w.append(int(rng.choice([s for s in range(SOUNDS) if s != w[-1]])))
        if w not in lexicon:
            lexicon.append(w)
    share = 1 / (np.arange(words) + 4)
    return dict(voiced=np.array(points), hiss=hiss, lexicon=lexicon, share=share / share.sum())


def speakers(rng, n, reach=0.2, own=.05):
    return dict(stretch=np.exp(rng.uniform(-reach, reach, n)), pitch=np.exp(rng.uniform(np.log(90), np.log(230), n)),
                tempo=rng.uniform(.85, 1.2, n), tilt=rng.uniform(-1, 1, (n, 2)), own=rng.normal(0, 1, (n, SOUNDS, 2)) * own)


def plan(rng, lang, tempo):
    """One recording: which sound in which 5 ms block. Returns blocks and the row of sounds."""
    blocks = FRAMES * HOP // BLOCK + 8
    row, spans, at = [], [], 0
    while at < blocks:
        for s in lang['lexicon'][rng.choice(len(lang['lexicon']), p=lang['share'])]:
            if row and s == row[-1]:
                continue
            length = int(round(rng.uniform(12, 32) * tempo))        # 60 to 160 ms
            row.append(s); spans.append((at, at + length)); at += length
            if at >= blocks:
                break
    which = np.zeros(blocks, int)
    for s, (a, b) in zip(row, spans):
        which[a:b] = s
    return which


def smooth(x, k=5):
    pad = np.pad(x, ((0, 0), (k // 2, k // 2)), mode='edge')
    c = np.cumsum(np.pad(pad, ((0, 0), (1, 0))), 1)
    return (c[:, k:] - c[:, :-k]) / k


def record(rng, lang, who, people, noise=.2, blend=9):
    """Waves for recordings by the given speakers. All recordings run side by side through the loop."""
    n = len(who)
    which = np.stack([plan(rng, lang, people['tempo'][w]) for w in who])
    blocks = which.shape[1]
    up = np.log(people['stretch'][who])[:, None]
    own = people['own'][np.asarray(who)[:, None], which]               # everybody says every sound a little differently
    f1 = np.append(lang['voiced'][:, 0], np.full(HISS, np.log(500)))[which] + up + own[..., 0]
    f2 = np.append(lang['voiced'][:, 1], np.full(HISS, np.log(1500)))[which] + up + own[..., 1]
    fh = np.append(np.full(VOICED, np.log(2000)), lang['hiss'])[which] + up + own[..., 0]
    voice = (which < VOICED).astype(float)
    f1, f2, fh, voice = (smooth(v, blend) for v in (f1, f2, fh, voice))
    f1, f2, fh = (np.minimum(np.exp(v), 3850) for v in (f1, f2, fh))
    melody = people['pitch'][who][:, None] * np.exp(smooth(rng.normal(0, .5, (n, blocks)), 41))
    wide = (90., 130., 300.)
    out = np.zeros((n, blocks * BLOCK), np.float32)
    phase, state = rng.uniform(0, 1, n), np.zeros((3, 2, n))
    radius = [np.exp(-np.pi * w / RATE) for w in wide]
    for b in range(blocks):
        turn = [2 * r * np.cos(2 * np.pi * f[:, b] / RATE) for r, f in zip(radius, (f1, f2, fh))]
        gain = [1 - t + r * r for t, r in zip(turn, radius)]
        gh = (1 - radius[2]) * 1.4
        hiss = rng.normal(0, 1, (BLOCK, n))
        step = melody[:, b] / RATE
        for i in range(BLOCK):
            phase += step
            pulse = (phase >= 1) * 1.; phase -= pulse
            source = pulse * 6 * voice[:, b] + .02 * hiss[i]
            a = gain[0] * source + turn[0] * state[0, 0] - radius[0] ** 2 * state[0, 1]
            state[0, 1] = state[0, 0]; state[0, 0] = a
            c = gain[1] * a + turn[1] * state[1, 0] - radius[1] ** 2 * state[1, 1]
            state[1, 1] = state[1, 0]; state[1, 0] = c
            h = gh * hiss[i] * (1 - voice[:, b]) + turn[2] * state[2, 0] - radius[2] ** 2 * state[2, 1]
            state[2, 1] = state[2, 0]; state[2, 0] = h
            out[:, b * BLOCK + i] = c + .35 * h
    out /= out.std(1, keepdims=True)
    out += noise * rng.normal(0, 1, out.shape).astype(np.float32)
    return out, which


def mel_bank():
    mel = lambda f: 2595 * np.log10(1 + f / 700)
    edges = 700 * (10 ** (np.linspace(mel(100), mel(3900), BANDS + 2) / 2595) - 1)
    f = np.arange(FFT // 2 + 1) * RATE / FFT
    up = (f - edges[:-2, None]) / (edges[1:-1] - edges[:-2])[:, None]
    down = (edges[2:, None] - f) / (edges[2:] - edges[1:-1])[:, None]
    return np.maximum(0, np.minimum(up, down))


def features(wave, tilt):
    """Log mel frames, one each 20 ms, through the speaker's microphone. (n, FRAMES, BANDS)"""
    at = np.arange(FRAMES)[:, None] * HOP + np.arange(WINDOW)
    bank, hann = mel_bank().astype(np.float32), np.hanning(WINDOW).astype(np.float32)
    out = np.empty((len(wave), FRAMES, BANDS), np.float32)
    for i, w in enumerate(wave):
        out[i] = np.log(np.abs(np.fft.rfft(w[at] * hann, FFT)) ** 2 @ bank.T + 1e-3)
    x = np.linspace(-1, 1, BANDS)
    return out + (tilt[:, :1] * x + tilt[:, 1:] * (2 * x * x - 1))[:, None, :].astype(np.float32)


def frame_sounds(which):
    """The sound in the middle of each frame."""
    return which[:, (np.arange(FRAMES) * HOP + WINDOW // 2) // BLOCK]


def tapes(seed, lang, n_people, n, part, reach=.2, own=.05, chunk=500):
    """n recordings by n_people new speakers. part: 1 the box of tapes, 2 for settings, 3 the exam: they never
    share speakers. own=0 gives the control worlds, where speakers differ in no sound of their own."""
    rng = np.random.default_rng([seed, part])
    people = speakers(rng, n_people, reach, own)
    who = np.arange(n) % n_people
    x, y = [], []
    for a in range(0, n, chunk):
        w = who[a:a + chunk]
        wave, which = record(rng, lang, w, people)
        x.append(features(wave, people['tilt'][w])); y.append(frame_sounds(which).astype(np.int8))
    return np.concatenate(x), np.concatenate(y), who, people


def even_out(x):
    """Each recording: subtract its own average frame, divide by its own spread."""
    return (x - x.mean(1, keepdims=True)) / (x.std((1), keepdims=True) + 1e-3)
