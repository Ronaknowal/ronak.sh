"""python -B make_results.py : writes src/learn/data/episodic-results.js from public/learn-code/episodic/runs/ and settings.json."""
import json
import os

import numpy as np
from scipy.stats import t as student

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, "../../../..")
CODE = os.path.join(ROOT, "public/learn-code/episodic")
WORLDS = list(range(400, 412))
load = lambda name: [json.loads(line) for line in open(os.path.join(CODE, "runs", name + ".jsonl"), encoding="utf8")]
NAME = {"names": "names", "5-way": "5-way", "60-way": "60-way"}


def by_way(name):
    out = {}
    for row in load(name):
        slot = out.setdefault(row["way"], {})
        assert row["world"] not in slot, (name, row["way"], row["world"])
        slot[row["world"]] = row
    for way, slot in out.items():
        assert sorted(slot) == WORLDS, (name, way, sorted(slot))
    return out


def values(slot, part="scores"):
    exams = slot[WORLDS[0]][part]
    return {e: [slot[w][part][e] for w in WORLDS] for e in exams}


def interval(a, b=None):
    d = np.array(a, float) - (0 if b is None else np.array(b, float))
    return [float(d.mean()), float(student.ppf(.975, len(d) - 1) * d.std(ddof=1) / len(d) ** .5)]


def tidy(x):
    return {k: tidy(v) for k, v in x.items()} if isinstance(x, dict) else [tidy(v) for v in x] if isinstance(x, (list, tuple)) else round(float(x), 7)


def build():
    raw = {c: by_way("final-" + c) for c in ("bare", "tuned", "long", "side", "five", "more")}
    runs = {c: {w: values(s) for w, s in part.items()} for c, part in raw.items()}
    centred = {c: {w: values(s, "centred") for w, s in raw[c].items()} for c in ("bare", "tuned", "long")}
    loss = {c: {w: float(np.mean([s[k]["loss"] for k in WORLDS])) for w, s in part.items()} for c, part in raw.items()}
    floors = {}
    for row in load("floors"):
        if row["world"] in WORLDS:
            floors.setdefault(row["method"], {})[row["world"]] = row
    floors = {m: values(s) for m, s in floors.items()}
    main, d = "20-way 1-shot", {}
    gap = lambda a, b, exam=main, source=runs: interval(source[a[0]][a[1]][exam], source[b[0]][b[1]][exam])
    gaps = {c: {e: interval(runs[c]["5-way"][e], runs[c]["names"][e]) for e in runs[c]["names"]} for c in ("bare", "tuned", "long", "more")}
    for c in ("bare", "tuned", "long", "more"):
        d[f"cards - names, {c}"] = gap((c, "5-way"), (c, "names"))
        d[f"wide - names, {c}"] = gap((c, "60-way"), (c, "names"))
        d[f"wide - cards, {c}"] = gap((c, "60-way"), (c, "5-way"))
        for w in ("names", "5-way", "60-way"):
            d[f"{w} - map, {c}"] = interval(runs[c][w][main], floors["stroke directions + linear map"][main])
    for exam in ("20-way 5-shot", "5-way 5-shot"):
        d[f"wide - names, long, {exam}"] = gap(("long", "60-way"), ("long", "names"), exam)
    for c in ("bare", "tuned", "long"):
        for a, b in (("5-way", "names"), ("60-way", "names"), ("60-way", "5-way")):
            d[f"{a} - {b}, {c}, centred"] = gap((c, a), (c, b), source=centred)
    for w in ("names", "5-way", "60-way"):
        d[f"tuned - bare, {w}"] = gap(("tuned", w), ("bare", w))
        d[f"long - tuned, {w}"] = gap(("long", w), ("tuned", w))
    d["map - strokes"] = interval(floors["stroke directions + linear map"][main], floors["stroke directions"][main])
    for exam in ("5-way 1-shot", main):
        d[f"15-way - 5-way, {exam}"] = gap(("side", "15-way"), ("bare", "5-way"), exam)
        d[f"30-way - 15-way, {exam}"] = gap(("side", "30-way"), ("side", "15-way"), exam)
        d[f"60-way - 30-way, {exam}"] = gap(("bare", "60-way"), ("side", "30-way"), exam)
        d[f"60-way - 5-way, {exam}"] = gap(("bare", "60-way"), ("bare", "5-way"), exam)
        d[f"together - spread, {exam}"] = gap(("side", "near signs together"), ("side", "near signs spread"), exam)
    d["pairs - 30-way"] = gap(("side", "all pairs of the 30-way drawings"), ("side", "30-way"))
    d["mean - column, 5 rivals"] = gap(("bare", "5-way"), ("side", "names of the 5 on the card"))
    d["names - only the card"] = gap(("bare", "names"), ("side", "names of the 5 on the card"))
    for exam, c in ((main, None), ("20-way 5-shot", "five"), ("5-way 5-shot", "five")):
        one, control, five = ((("bare", "5-way"), ("side", "five shots, one used"), ("side", "five shots")) if c is None else
                              ((c, "5-way"), (c, "five shots, one used"), (c, "five shots")))
        d[f"control - one shot, {exam}"] = gap(control, one, exam)
        d[f"five - control, {exam}"] = gap(five, control, exam)
        d[f"five - one shot, {exam}"] = gap(five, one, exam)
    settings = json.load(open(os.path.join(CODE, "settings.json"), encoding="utf8"))
    return {"worlds": len(WORLDS), "runs": runs, "floors": floors, "gaps": gaps, "differences": d, "loss": loss}, settings


if __name__ == "__main__":
    out, settings = build()
    text = json.dumps(dict(tidy(out), settings=settings), separators=(",", ":"))
    with open(os.path.join(ROOT, "src/learn/data/episodic-results.js"), "w", encoding="utf8", newline="\n") as f:
        f.write("// Written by make_results.py from the lesson's programs. Do not edit by hand.\nexport default " + text + ";\n")
    for c, part in out["runs"].items():
        for w, v in part.items():
            print(f"{c:6}{w:36}" + "  ".join(f"{np.mean(x):.4f}" for x in v.values()), f"loss {out['loss'][c][w]:.3f}")
    for m, v in out["floors"].items():
        print(f"{'floor':6}{m:36}" + "  ".join(f"{np.mean(x):.4f}" for x in v.values()))
    for k, (m, h) in out["differences"].items():
        print(f"{k:50}{100 * m:7.2f} +- {100 * h:.2f}   {'settled' if abs(m) > h else 'NOT settled'}")
