"""Write what the page draws: voice-copies-data.json and the sounds of the first lab.

python export_data.py <data file> <sound folder>
"""
import json
import sys
from pathlib import Path
import compare as X
import voices as V
import numpy as np
from copy_ways import Sample
from report import LENGTHS, PAGE

TEXT = [2, 0, 4, 3, 1, 5]                                         # ah ee aw eh oo ae


def main(target, folder):
    folder = Path(folder)
    folder.mkdir(exist_ok=True)
    a = {k: v.astype(float) for k, v in np.load(X.HERE / "answers.npz").items()}
    settings = json.loads((X.HERE / "settings.json").read_text(encoding="utf8"))
    system = X.make_system()
    r2 = lambda x: np.round(x, 2).tolist()
    r1 = lambda x: np.round(x, 1).tolist()
    out = dict(distance=dict(average=round(a["average-0|miss"].mean(), 3),
                             lines={w: [round(a[f"{w}-{s}|miss"].mean(), 3) for s in LENGTHS] for w in PAGE}, voice="Means over 60 generated test voices."))
    # three voices by rule: nearest to the average, median, farthest
    order = np.argsort(a["average-0|miss"].mean(1))
    lab = dict(average=r1(system.average), voices=[])
    render = lambda table, pitch, name: V.save(folder / name, V.render(X.rng(1, 5), table, pitch, TEXT)[0])
    render(system.average, system.pitch, "average.wav")
    for n, (v, name) in enumerate(((order[0], "near the average"), (order[30], "in the middle"), (order[59], "far from it")), 1):
        voice = V.make_voice(X.rng(X.TEST, int(v)))
        truth = V.true_table(voice)
        entry = dict(name=name, number=int(v), truth=r1(truth), average=round(X.distance(system.average, truth), 3), samples={})
        V.save(folder / f"voice-{n}.wav", V.say(X.rng(1, 6), dict(voice, speed=1.), TEXT)[0])
        for s in LENGTHS:
            sample = Sample(*X.sample_of(X.TEST, int(v), voice, s, 0))
            e = dict(heard=sample.counts().tolist(), tables={}, miss={}, rows={})
            for w in PAGE:
                table = X.guess(system, w, sample, s, settings[w][str(s)]["setting"])
                assert abs(X.distance(table, truth) - a[f"{w}-{s}|miss"][v, 0]) < 1e-4
                e["tables"][w], e["miss"][w] = r1(table), round(X.distance(table, truth), 3)
                e["rows"][w] = np.round(np.sqrt(((table - truth) ** 2).mean(1)), 3).tolist()
                render(table, sample.pitch, f"voice-{n}-{w}-{s}.wav")
            entry["samples"][s] = e
        gaps = [truth] + [np.array(t) for e in entry["samples"].values() for t in e["tables"].values()]
        entry["reach"] = int(np.ceil(max(abs(t - system.average).max() for t in gaps) + .2))   # scale of this voice's drawing
        lab["voices"].append(entry)
    out["lab"] = lab
    # the room: two microphones chosen by rule, samples of 3 s
    mics = [V.make_microphone(X.rng(X.MICS, i)) for i in range(8)]
    slope = [np.polyfit(np.log2(V.POINTS), V.microphone_curve(m), 1)[0] for m in mics]
    dull, noisy = int(np.argmin(slope)), int(np.argmin([m["noise_db"] for m in mics]))
    columns = []
    for i, mic in ((dull, "dull"), (noisy, "noisy")):
        for w, way in (("vector", "vector"), ("rooms", "vector taught rooms"), ("pieces", "pieces")):
            _, sample, clean, miss = a[f"room-{w}-3"][:, i].mean(0)
            columns.append(dict(mic=mic, way=way, miss=round(miss, 3), sample=round(sample, 3), clean=round(clean, 3)))
    out["room"] = dict(columns=columns, average=round(a["average-0|miss"].mean(), 3), top=float(np.ceil(max(c["miss"] for c in columns))), microphones=[dull, noisy])
    # the two judges
    shapes = dict(average="square", shift="triangle", vector="square", conditional="circle", pieces="diamond", whole="cross", true="circle")
    names = dict(average="Average voice", shift="Shift", vector="Vector", conditional="Conditional guess", pieces="Pieces of the sample", whole="Whole table", true="True table")
    rows = []
    for k in names:
        case = f"{k}-0" if k in ("average", "true") else f"{k}-3"
        rows.append(dict(key=k, name=names[k], shape=shapes[k], score=round(a[case + "|score"].mean(), 3), wrong=round(a[case + "|wrong"].mean() / .36, 2)))
    ceiling = round(a["itself-0|score"].mean(), 3)
    other = round(a["change-other"].mean(), 3)
    lo = .85
    assert lo < min(other, *(r["score"] for r in rows))
    out["judges"] = dict(rows=rows, ceiling=ceiling, other=other, x=[lo, 1.0], ticks=[.85, .9, .95, 1.0], y=int(2 * np.ceil((max(r["wrong"] for r in rows) + .5) / 2)))
    # the door: counts at every step of the slider
    tries, pairs = a["door-tries"], ~np.eye(60, dtype=bool)
    groups = dict(owner=a["door-owner-texts"].ravel(), other=tries[pairs].ravel(), copies3=a["door-copies-3"].ravel(), copies10=a["door-copies-10"].ravel())
    start = float(np.floor(10 * min(g.min() for g in groups.values())) / 10)
    steps = np.round(np.arange(round((1 - start) * 100) + 1) / 100 + start, 2)
    edges = steps                                                 # one bar for each step of the slider
    door = dict(threshold=round(float(a["threshold"]), 2), owners=240, others=len(groups["other"]), copies=960, bars={})
    door["from"] = start
    for k, g in groups.items():
        door[k] = [int((g >= t).sum()) for t in steps]
        door["bars"][k] = np.histogram(g, np.append(edges[:-1], 1.001))[0].tolist()
    out["door"] = door
    Path(target).write_text(json.dumps(out, separators=(",", ":")), encoding="utf8")
    print("voices", [v["number"] for v in lab["voices"]], "microphones", dull, noisy, "bytes", Path(target).stat().st_size)


if __name__ == "__main__":
    main(*sys.argv[1:])
