"""Print every table of the lesson from answers.npz (one number per voice and sample).

python report.py --collect    first gather the 60 saved test files into answers.npz
"""
import json
import sys
from pathlib import Path
import numpy as np

HERE = Path(__file__).parent
LENGTHS, SAMPLES = (1, 3, 10, 60), {1: 4, 3: 4, 10: 4, 60: 2}
PAGE = ("shift", "vector", "conditional", "pieces", "whole")
DRAWS = np.random.default_rng(8701).multinomial(60, np.full(60, 1 / 60), 2000) / 60


def collect():
    from compare import CACHE, SAMPLES as COUNT, door, make_judges
    tests = [np.load(CACHE / f"test-{v}.npz") for v in range(60)]
    out = {}
    names = [k.split("|")[0] for k in tests[0] if k.endswith("|score")]
    for case in sorted({n.rsplit("-", 1)[0] for n in names}):
        copies = COUNT.get(int(case.split("-")[1]), 4)
        for what in ("miss", "score", "wrong", "floor", "pitch"):
            if f"{case}-0|{what}" in tests[0]:
                out[f"{case}|{what}"] = np.array([[t[f"{case}-{k}|{what}"] for k in range(copies)] for t in tests])
        found = np.array([[t[f"{case}-{k}|formants"] for k in range(copies)] for t in tests])
        true = np.array([t["formants"] for t in tests])[:, None]
        out[f"{case}|formant"] = np.nanmean(100 * abs(found / true - 1), (2, 3))
    for seconds in LENGTHS:
        out[f"heard-{seconds}"] = np.array([[(t[f"heard-{seconds}-{k}"] > 0).sum() for k in range(SAMPLES[seconds])] for t in tests])
    out["usual"] = np.array([t["pitch"] for t in tests])
    cards = np.array([t["card"] for t in tests])
    out["door-tries"] = np.einsum("id,jcd->ijc", cards, np.array([t["owner"] for t in tests]))   # card, speaker, clip
    same = np.array([[t[f"itself-0-{k}|door"] for k in range(4)] for t in tests])
    out["door-owner-texts"] = np.einsum("id,ikd->ik", cards, same)
    for seconds in (3, 10):
        v = np.array([[t[f"{w}-{seconds}-{k}|door"] for w in PAGE[:4] for k in range(4)] for t in tests])
        out[f"door-copies-{seconds}"] = np.einsum("id,icd->ic", cards, v)
    out["threshold"] = door(make_judges()[0])[0]
    for way in ("vector", "rooms", "conditional", "pieces"):
        for seconds in (3, 10):                                   # voice, microphone, (share, score to sample, score to clean, miss)
            out[f"room-{way}-{seconds}"] = np.array([[t[f"room-{way}-{seconds}-{i}"] for i in range(8)] for t in tests])
    for name in ("none", "speed", "accent", "pitch", "room", "other"):
        out[f"change-{name}"] = np.array([float(t[f"change-{name}"]) for t in tests])
    np.savez_compressed(HERE / "answers.npz", **{k: np.asarray(v, "f4") for k, v in out.items()})


def interval(per_voice, digits=2):
    low, high = np.quantile(DRAWS @ per_voice, [.025, .975])
    return f"{per_voice.mean():.{digits}f} [{low:.{digits}f}, {high:.{digits}f}]"


def main():
    a = {k: v.astype(float) for k, v in np.load(HERE / "answers.npz").items()}
    chosen = json.loads((HERE / "settings.json").read_text(encoding="utf8"))
    mean = lambda name: a[name].mean(1)
    print("Vowels of six that a sample holds")
    for s in LENGTHS:
        h = a[f"heard-{s}"]
        print(f"  {s:>2} s: {h.mean():.1f} on average, all six in {(h == 6).mean():.0%} of samples")
    print("\nDistance to the true table, dB [95% interval over voices]")
    print("  average voice", interval(mean("average-0|miss")))
    for way in PAGE + ("nearest",):
        print(f"  {way:12}", "  ".join(f"{s} s {interval(mean(f'{way}-{s}|miss'))}" for s in LENGTHS), " settings", [chosen[way][str(s)]["setting"] for s in LENGTHS])
    print("\nPaired differences in distance, dB")
    for text, x, y, s in (("(a) pieces - vector", "pieces", "vector", (3,)), ("(b) whole - conditional", "whole", "conditional", LENGTHS),
                          ("(c) vector - shift", "vector", "shift", LENGTHS),
                          ("    whole - vector", "whole", "vector", LENGTHS), ("    nearest - shift", "nearest", "shift", LENGTHS), ("    conditional - pieces", "conditional", "pieces", LENGTHS),
                          ("    vector - average", "vector", "average", LENGTHS), ("    shift - average", "shift", "average", LENGTHS)):
        for k in s:
            base = "average-0|miss" if y == "average" else f"{y}-{k}|miss"
            d = mean(f"{x}-{k}|miss") - mean(base)
            print(f"  {text} at {k} s: {interval(d)}; below 0 for {(d < 0).sum()} of 60 voices")
    cases = ["average-0", "averagepitch-3", *(f"{w}-3" for w in PAGE), "nearest-3", "true-0", "itself-0"]
    print("\nSamples of 3 s, measured on the finished sound")
    print("  way              voice score          wrong sounds %       floor %  formant miss %")
    for c in cases:
        print(f"  {c:15}  {interval(mean(c + '|score'))}  {interval(mean(c + '|wrong') / .36, 1):20} {mean(c + '|floor').mean() / .36:5.0f}   {interval(mean(c + '|formant'), 1)}")
    for s in LENGTHS:
        print(f"  voice score at {s} s:", "  ".join(f"{w} {mean(f'{w}-{s}|score').mean():.2f}" for w in PAGE),
              "| wrong %:", " ".join(f"{mean(f'{w}-{s}|wrong').mean() / .36:.1f}" for w in PAGE))
    for x, y in (("conditional", "vector"), ("pieces", "vector"), ("vector", "shift")):
        print(f"  {x} - {y} at 3 s: score {interval(mean(f'{x}-3|score') - mean(f'{y}-3|score'))}, wrong sounds % {interval((mean(f'{x}-3|wrong') - mean(f'{y}-3|wrong')) / .36, 1)}")
    pitch = abs(12 * np.log2(a["vector-3|pitch"] / a["usual"][:, None]))
    print(f"  miss of the usual pitch, 3 s: {np.median(pitch):.1f} semitones (median)")
    print("\nThe room: samples through eight microphones, means [95% interval over voices]")
    print("  sample, way        distance dB            same sample, clean   score to sample      score to clean clips")
    for s in (3, 10):
        for way in ("vector", "rooms", "conditional", "pieces"):
            r = a[f"room-{way}-{s}"].mean(1)
            clean = f"{a[f'{way}-{s}|miss'][:, 0].mean():.2f}" if way != "rooms" else "not run"
            print(f"  {s:>2} s {way:12}", interval(r[:, 3]), f"  {clean:16}", interval(r[:, 1]), " ", interval(r[:, 2]))
    d = a["room-vector-3"].mean(1) - a["room-rooms-3"].mean(1)
    print("  vector - rooms at 3 s: score to sample", interval(d[:, 1]), " score to clean clips", interval(d[:, 2]))
    print("\nOne change on the true table: voice score")
    for n in ("none", "speed", "accent", "pitch", "room", "other"):
        print(f"  {n:7}", interval(a[f"change-{n}"]))
    t, tries = float(a["threshold"]), a["door-tries"]
    own = np.array([(tries[v, v] >= t).mean() for v in range(60)])
    others = (tries >= t).mean(2)
    pairs = ~np.eye(60, dtype=bool)
    spread = [(d[:, None] * d * pairs * others).sum() / (d[:, None] * d * pairs).sum() for d in DRAWS]
    print(f"\nThe door, threshold {t:.3f} (1% of ordinary others on development voices)")
    same = (a["door-owner-texts"] >= t).mean(1)
    print("  owner, the texts of the copies, let in", interval(same, 3), f"({int(round(same.sum() * 4))} of 240); never for {(same == 0).sum()} voices")
    print("  owner, clips of 6 s, let in", interval(own, 3), f"({int(round(own.sum() * 7))} of 420)")
    print(f"  ordinary others let in {others[pairs].mean():.4f} [{np.quantile(spread, .025):.4f}, {np.quantile(spread, .975):.4f}]", f"({int(round(others[pairs].sum() * 7))} of {59 * 420})")
    for s in (3, 10):
        c = (a[f"door-copies-{s}"] >= t).mean(1)
        print(f"  copies from {s} s let in", interval(c, 3), f"({int(round(c.sum() * 16))} of 960); never for {(c == 0).sum()} voices, always for {(c == 1).sum()}")
        print(f"    owner minus copies {interval(same - c, 3)}")


if __name__ == "__main__":
    if "--collect" in sys.argv:
        collect()
    main()
