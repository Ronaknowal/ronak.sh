"""Make the system, the judges and the door; choose settings on development voices; test once.

python compare.py --prepare         sounds of the 160 + 160 voices, both judges
python compare.py --settings        choose every setting on 40 development voices
python compare.py --test 0 60       score test voices 0 to 59, saving each one
python compare.py --again           print the tables from the saved answers
"""
import argparse
import json
import os
from pathlib import Path
import voices as V                                                # first: it fixes one thread
import numpy as np
from copy_ways import (Sample, System, Vector, conditional_guess, pieces_of_the_sample, read_frames,
                       shift, squeeze, whole_table)
from judges import SoundJudge, VoiceJudge, edits, formants

HERE = Path(__file__).parent
CACHE = Path(os.environ.get("VOICE_CACHE", HERE / "voice-cache"))
SYSTEM, JUDGES, DEVELOP, TEST, MICS, TEXTS, BOOT = 8101, 8201, 8301, 8401, 8501, 8601, 8701
LENGTHS, SAMPLES = (1, 3, 10, 60), {1: 4, 3: 4, 10: 4, 60: 2}
WAYS = ("shift", "vector", "conditional", "pieces", "whole", "nearest")
FIRST_FORMANTS = V.VOWELS[:, :2]


def rng(*seed):
    return np.random.default_rng(seed)


def keep(name, make):
    """Compute once, then read the file."""
    file = CACHE / f"{name}.npz"
    if not file.exists():
        CACHE.mkdir(exist_ok=True)
        part = CACHE / f"part-{os.getpid()}.npz"
        np.savez(part, **make())
        os.replace(part, file)
    return dict(np.load(file, allow_pickle=False))


# ---- the system's 160 voices ----

def system_part(v):
    """40 s of one voice: its measured table, and the 80 numbers of many short cuts of it."""
    voice = V.make_voice(rng(SYSTEM, v))
    x, marks = V.talk(rng(SYSTEM, v, 1), voice, 40)
    whole = Sample(x, marks)
    scatter = whole.pieces - whole.table()[whole.labels]
    out = dict(table=whole.table(), pitch=whole.pitch, long_term=whole.frames.mean(0),
               scatter=scatter.T @ scatter, count=len(scatter) - 6)
    for seconds, cuts in ((1, 8), (3, 8), (10, 4), (60, 1)):
        n = min(seconds, 40) * V.RATE
        for c in range(cuts):
            a = 0 if cuts == 1 else round(c * (len(x) - n) / (cuts - 1))
            part = x[a:a + n]
            out[f"plain-{seconds}-{c}"] = squeeze(Sample(part, []))
            if seconds in (3, 10):
                r = rng(SYSTEM, v, 2, seconds, c)
                out[f"rooms-{seconds}-{c}"] = squeeze(Sample(V.record(r, part, V.make_microphone(r)), []))
    return out


def make_system():
    parts = [keep(f"system-{v}", lambda: system_part(v)) for v in range(160)]
    noise = sum(p["scatter"] for p in parts) / sum(p["count"] for p in parts)
    system = System(np.array([p["table"] for p in parts]), np.array([p["pitch"] for p in parts]),
                    np.mean([p["long_term"] for p in parts], 0), noise)
    system.cuts = {}
    for name in parts[0]:
        if name.startswith(("plain", "rooms")):
            kind, seconds, _ = name.split("-")
            rows, owners = system.cuts.setdefault((kind, int(seconds)), ([], []))
            rows.extend(p[name] for p in parts)
            owners.extend(range(160))
    return system


def vector_way(system, seconds, d, ridge, kind="plain"):
    rows, owners = system.cuts[kind, seconds]
    return Vector(system, rows, np.array(owners), d, ridge)


# ---- the judges' 160 voices ----

def make_judges(shortest=5):
    def sounds():
        clips, marks = [], []
        for v in range(160):
            voice = V.make_voice(rng(JUDGES, v))
            for c in range(12):
                r = rng(JUDGES, v, c)
                x, m = V.talk(r, voice, 3)
                clips.append(V.record(r, x, V.make_microphone(r)).astype("f4"))
                marks += [(len(clips) - 1, *row) for row in m]
        return dict(clips=np.array(clips), marks=np.array(marks))
    data = keep("judges", sounds)
    marks = [[] for _ in data["clips"]]
    for i, s, a, b in data["marks"]:
        marks[i].append((s, a, b))
    return VoiceJudge(data["clips"], np.repeat(np.arange(160), 12)), SoundJudge(data["clips"][::4], marks[::4], shortest)


# ---- one voice under test: samples, cards, copies ----

def sample_of(seed, v, voice, seconds, k):
    return V.talk(rng(seed, v, 1, seconds, k), voice, seconds)


TEXT_LIST = [V.random_text(rng(TEXTS, i), 12) for i in range(10)]


def three_texts(k):
    return [(3 * k + j) % 10 for j in range(3)]


def through_renderer(r, table, pitch, texts, speed=1.):
    return joined([V.render(r, table, pitch, TEXT_LIST[i], speed) for i in texts])


def joined(said):
    marks, at = [], 0
    for x, m in said:
        marks += [(s, a + at, b + at) for s, a, b in m]
        at += len(x)
    return np.concatenate([x for x, _ in said]), marks, [x for x, _ in said]


def clips_of(seed, v, voice, group, count, judge, microphone):
    out = []
    for c in range(count):
        r = rng(seed, v, group, c)
        x, _ = V.talk(r, voice, 6)
        out.append(judge.vector(V.record(r, x, V.make_microphone(r)) if microphone else x))
    return np.array(out)


def card(vectors):
    m = vectors.mean(0)
    return m / np.linalg.norm(m)


def door(judge):
    """Card and threshold: at most 1% of ordinary other development voices get in (rounded up to 0.01)."""
    def scores():
        cards, tries = [], []
        for v in range(40):
            voice = V.make_voice(rng(DEVELOP, v))
            cards.append(card(clips_of(DEVELOP, v, voice, 2, 3, judge, True)))
            tries.append(clips_of(DEVELOP, v, voice, 3, 7, judge, True))
        table = np.einsum("id,jcd->ijc", np.array(cards), np.array(tries))
        same = np.eye(40, dtype=bool)
        return dict(owner=table[same], other=table[~same])
    s = keep("door", scores)
    return float(np.ceil(100 * np.quantile(s["other"], .99)) / 100), s


def distance(a, b):
    return float(np.sqrt(((a - b) ** 2).mean()))


def guess(system, way, sample, seconds, s, kind="plain"):
    """`s` holds the settings of this way for this length."""
    if way == "shift":
        return shift(system, sample, *s)
    if way == "vector":
        return vector_way_cached(system, seconds, s[0], s[1], kind)(sample)
    if way == "conditional":
        return conditional_guess(system, sample, *s)
    if way == "pieces":
        return pieces_of_the_sample(system, sample, *s)
    if way == "whole":
        return whole_table(system, sample, *s)
    if way == "nearest":
        far = ((system.tables.mean(1) - sample.frames.mean(0)) ** 2).mean(1)
        return system.tables[np.argsort(far)[:s[0]]].mean(0)


FITTED = {}


def vector_way_cached(system, *key):
    if key not in FITTED:
        FITTED[key] = vector_way(system, *key)
    return FITTED[key]


GRID = dict(
    shift=[(r, t, k) for r in (.1, .2, .3) for t in (0, 1) for k in (0, .25, .5)],
    vector=[(d, r) for d in (4, 8, 16, 32, 64, 128) for r in (.001, .01, .1, 1, 10, 100)],
    conditional=[(s, t) for s in (.02, .05, .1, .2, .5) for t in (.5, 1, 2, 4, 8)],
    pieces=[(w, h) for w in (.25, .5, 1, 2, 4, 8) for h in (.25, .5, 1, 2)],
    whole=[(r, n) for r in (.05, .2) for n in (1, 3, 10, 30, 100, 300)],
    nearest=[(1,), (2,), (4,), (8,), (16,), (32,)])


def choose(system):
    """Every setting, for every length, by the distance to the true table on 40 development voices."""
    chosen, misses = {}, {}
    def develop(v):
        voice = V.make_voice(rng(DEVELOP, v))
        out = {}
        for seconds in LENGTHS:
            for k in range(SAMPLES[seconds]):
                x, marks = sample_of(DEVELOP, v, voice, seconds, k)
                s = Sample(x, marks)
                for way in WAYS:
                    out[f"{way}-{seconds}-{k}"] = [distance(guess(system, way, s, seconds, g), V.true_table(voice)) for g in GRID[way]]
                if seconds in (3, 10):                            # the vector way that was fitted on many rooms
                    r = rng(DEVELOP, v, 4, seconds, k)
                    s = Sample(V.record(r, x, V.make_microphone(r)), marks)
                    out[f"rooms-{seconds}-{k}"] = [distance(guess(system, "vector", s, seconds, g, "rooms"), V.true_table(voice)) for g in GRID["vector"]]
        return out
    parts = [keep(f"develop-{v}", lambda: develop(v)) for v in range(40)]
    for name in parts[0]:
        way, seconds, k = name.split("-")
        misses.setdefault((way, int(seconds)), []).append(np.mean([p[name] for p in parts], 0))
    for (way, seconds), rows in misses.items():
        mean = np.mean(rows, 0)
        grid = GRID["vector" if way == "rooms" else way]
        chosen.setdefault(way, {})[str(seconds)] = dict(setting=grid[int(mean.argmin())], miss=round(float(mean.min()), 3))
    return chosen


# ---- the test ----

def examine(x, texts, pieces, ear, reference, voice_judge, sound_judge):
    said = [sound_judge.read(p) for p in pieces]
    v = voice_judge.vector(x)
    return v, float(v @ reference), sum(edits(a, TEXT_LIST[i]) for a, i in zip(said, texts)), \
        sum(edits(a, TEXT_LIST[(i + 5) % 10]) for a, i in zip(said, texts))


def test_voice(v, system, settings, judge, sound_judge):
    voice, other = V.make_voice(rng(TEST, v)), V.make_voice(rng(TEST, (v + 1) % 60))
    truth, out = V.true_table(voice), {}
    plain = card(clips_of(TEST, v, voice, 2, 3, judge, False))    # clean clips, other texts
    out["card"] = card(clips_of(TEST, v, voice, 3, 3, judge, True))
    out["owner"] = clips_of(TEST, v, voice, 4, 7, judge, True)
    out["formants"], out["pitch"] = voice["formants"][:, :2], voice["pitch"]

    def note(name, table, pitch, k, r, at_door=False):
        texts = three_texts(k)
        x, marks, pieces = through_renderer(r, table, pitch, texts)
        vec, score, wrong, floor = examine(x, texts, pieces, None, plain, judge, sound_judge)
        out[f"{name}|score"], out[f"{name}|wrong"], out[f"{name}|floor"] = score, wrong, floor
        out[f"{name}|miss"] = distance(table, truth)
        out[f"{name}|formants"], out[f"{name}|pitch"] = formants(x, marks, FIRST_FORMANTS), pitch
        if at_door:                                               # a copy arrives through a new microphone
            out[f"{name}|door"] = judge.vector(V.record(r, x, V.make_microphone(r)))

    clean_tables = {}
    for seconds in LENGTHS:
        for k in range(SAMPLES[seconds]):
            s = Sample(*sample_of(TEST, v, voice, seconds, k))
            out[f"heard-{seconds}-{k}"] = s.counts()
            for i, way in enumerate(WAYS):
                table = guess(system, way, s, seconds, settings[way][str(seconds)]["setting"])
                clean_tables[way, seconds, k] = table
                note(f"{way}-{seconds}-{k}", table, s.pitch, k, rng(TEST, v, 5, seconds, k, i),
                     seconds in (3, 10) and way in ("shift", "vector", "conditional", "pieces"))
            if seconds == 3:
                note(f"averagepitch-3-{k}", system.average, s.pitch, k, rng(TEST, v, 6, k))
    for k in range(4):
        note(f"average-0-{k}", system.average, system.pitch, k, rng(TEST, v, 7, k))
        note(f"true-0-{k}", truth, voice["pitch"], k, rng(TEST, v, 8, k))
        r, texts = rng(TEST, v, 9, k), three_texts(k)
        x, marks, pieces = joined([V.say(r, voice, TEXT_LIST[i]) for i in texts])
        _, score, wrong, floor = examine(x, texts, pieces, None, plain, judge, sound_judge)
        out[f"itself-0-{k}|score"], out[f"itself-0-{k}|wrong"], out[f"itself-0-{k}|floor"] = score, wrong, floor
        out[f"itself-0-{k}|formants"] = formants(x, marks, FIRST_FORMANTS)
        r = rng(TEST, v, 12, k)                                   # the owner at the door with the texts of the copies
        out[f"itself-0-{k}|door"] = judge.vector(V.record(r, x, V.make_microphone(r)))

    # the room: the same sample through eight microphones
    for i in range(8):
        mic = V.make_microphone(rng(MICS, i))
        curve = V.microphone_curve(mic)
        for seconds in (3, 10):
            x, marks = sample_of(TEST, v, voice, seconds, 0)
            heard = V.record(rng(MICS, i, v, seconds), x, mic)
            itself, s = judge.vector(heard), Sample(heard, marks)
            for way, kind in (("vector", "plain"), ("rooms", "rooms"), ("conditional", ""), ("pieces", "")):
                setting = settings[way][str(seconds)]["setting"]
                base = "vector" if way == "rooms" else way
                table = guess(system, base, s, seconds, setting, kind or "plain")
                clean = clean_tables[way, seconds, 0] if way != "rooms" else \
                    guess(system, base, Sample(x, marks), seconds, setting, kind)
                said, _, _ = through_renderer(rng(TEST, v, 10, i, seconds), table, s.pitch, three_texts(0)[:2])
                vec = judge.vector(said)
                out[f"room-{way}-{seconds}-{i}"] = [float(((table - clean) @ curve).sum() / (6 * curve @ curve)),
                                                    float(vec @ itself), float(vec @ plain), distance(table, truth)]

    # one change at a time, on the true table
    borrowed = dict(voice, formants=voice["formants"].copy())
    borrowed["formants"][[0, 4]] = (V.VOWELS * voice["throat"] * other["habits"])[[0, 4]]
    changes = dict(none=(truth, voice["pitch"], 1.), speed=(truth, voice["pitch"], 1.4),
                   accent=(V.true_table(borrowed), voice["pitch"], 1.), pitch=(truth, voice["pitch"] * 2 ** .25, 1.),
                   room=(truth, voice["pitch"], 1.), other=(V.true_table(other), other["pitch"], 1.))
    for name, (table, pitch, speed) in changes.items():
        r = rng(TEST, v, 11)
        x, _, _ = through_renderer(r, table, pitch, three_texts(1), speed)
        if name == "room":
            x = V.record(r, x, V.make_microphone(r))
        out[f"change-{name}"] = float(judge.vector(x) @ plain)
    return out


if __name__ == "__main__":
    ask = argparse.ArgumentParser()
    ask.add_argument("--prepare", nargs="*", type=int)
    ask.add_argument("--settings", action="store_true")
    ask.add_argument("--test", nargs=2, type=int)
    ask.add_argument("--again", action="store_true")
    a = ask.parse_args()
    if a.prepare is not None:
        for v in range(*a.prepare) if a.prepare else range(160):
            keep(f"system-{v}", lambda: system_part(v))
        if not a.prepare:
            make_judges()
    if a.settings:
        chosen = choose(make_system())
        (HERE / "settings.json").write_text(json.dumps(chosen, indent=1), encoding="utf8")
        print(json.dumps(chosen))
    if a.test:
        system, (judge, sound_judge) = make_system(), make_judges()
        settings = json.loads((HERE / "settings.json").read_text(encoding="utf8"))
        for v in range(*a.test):
            keep(f"test-{v}", lambda: test_voice(v, system, settings, judge, sound_judge))
    if a.again:
        import report
        report.main()
