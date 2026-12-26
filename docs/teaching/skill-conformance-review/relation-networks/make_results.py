"""python -B make_results.py : writes src/learn/data/relation-results.js from the saved runs of public/learn-code/relation/.
With the word `draft` it reads the tuning runs instead: only for building the page, never for publishing."""
import json
import os
import re
import sys

import numpy as np
from scipy.stats import t as student

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, "../../../..")
CODE = os.path.join(ROOT, "public/learn-code/relation")
SEEDS, WORLDS = range(11, 15), range(1100, 1104)
FIRST = {"two-sided": "two-sided|squared|0.03"}          # what the first list of steps gave
TWENTY, TWENTY5 = "20 ways, 1 example", "20 ways, 5 examples"
load = lambda f: json.load(open(os.path.join(CODE, f), encoding="utf8"))


def interval(a, b):
    d = np.array(a, float) - np.array(b, float)
    return [float(d.mean()), float(student.ppf(.975, len(d) - 1) * d.std(ddof=1) / len(d) ** .5)]


def tidy(x):
    return {k: tidy(v) for k, v in x.items()} if isinstance(x, dict) else [tidy(v) for v in x] if isinstance(x, (list, tuple)) else x if isinstance(x, (str, bool)) else x if isinstance(x, int) else round(float(x), 6)


def for_page(out):
    """Only the differences that the page prints."""
    text = open(os.path.join(ROOT, "src/learn/data/topics/relation.jsx"), encoding="utf8").read()
    return dict(out, differences={k: out["differences"][k] for k in sorted(set(re.findall(r"gap\('([^']+)'", text)))})


def build(draft=False):
    chosen = load("settings.json")
    runs = [load("runs/pencils-tune-1.json")] * 2 if draft else [load(f"runs/pencils-{s}.json") for s in SEEDS]
    rate = lambda key: f"{key}|{chosen['pencils'][key]}"
    pencils, meaning = {}, {}
    names = {n: n for n in ("plain distance", "usual 2 cm added", "no pencil grows", "knows the law", "best score")}
    names |= {(k.split("|")[0] if k.endswith("|squared") else k): rate(k) for k in chosen["pencils"]}
    for name, key in names.items():
        pencils[name] = {test: {"right": [r[key][test][0] for r in runs], "cut": [r[key][test][1] for r in runs]} for test in ("as in training", "longer", "darker") if test in runs[0][key]}
        if "score" in runs[0][key]:
            meaning[name] = {k: float(np.mean([r[key]["score"][k] for r in runs])) for k in runs[0][key]["score"]}
    first = {} if draft else {n: {test: [r[k][test][0] for r in runs] for test in ("as in training",)} for n, k in FIRST.items()}
    learned = {n: runs[0][k]["numbers learned"] for n, k in names.items() if "numbers learned" in runs[0][k]}
    if draft:
        flat = [[[.3, .9, .4]] * 21] * 2
        flat = {"runs": flat, "picks": [[1] * 21] * 2}
        slide = {n: {"longer": flat, "darker": flat} for n in ("joined", "gap only", "two maps", "two-sided")}
    else:
        slide = {n: {way: {"runs": [r["slide"][n][way] for r in runs], "picks": [np.argmax(r["slide"][n][way], -1).tolist() for r in runs]} for way in ("longer", "darker")} for n in runs[0]["slide"]}
    worlds = [load(f"runs/signs-tune-{w}.json") for w in (1190,)] if draft else [load(f"runs/signs-{w}.json") for w in WORLDS]
    signs, places = {}, {}
    for part in ("usual", "wear", "strokes"):
        have = [w for w in worlds if part in w]
        have = have if len(have) > 1 else have * 2
        for key in have[0][part]:
            name = key.split("|")[0]
            if "|" in key and float(key.split("|")[1]) != chosen["signs"][f"{part}|{name}"]:
                continue
            signs.setdefault(part, {})[name] = {e: [w[part][key][e] for w in have] for e in ("5 ways, 1 example", TWENTY, TWENTY5)}
            if "places changed" in have[0][part][key]:
                places[f"{part}, {name}"] = [w[part][key]["places changed"]["other answers"] for w in have]
    floors = {n: {e: [w["floors"][n][e] for w in worlds] for e in (TWENTY, TWENTY5)} for n in worlds[0]["floors"]} if not draft else {}
    d = {}
    right = lambda n, t="as in training": pencils[n][t]["right"]
    for a, b in (("joined", "weights"), ("joined", "matrix"), ("joined", "each alone"), ("joined", "plain distance"), ("joined", "two-sided"), ("joined", "weights and shift"), ("knows the law", "joined"),
                 ("joined", "joined|line-up"), ("joined", "joined|yes-no"), ("gap only", "gap only|line-up")):
        d[f"pencils: {a} - {b}"] = interval(right(a), right(b))
    for a, b in (("two-sided", "joined"), ("joined|line-up", "joined"), ("joined|yes-no", "joined"), ("gap only|line-up", "gap only")):
        d[f"pencils, cut: {a} - {b}"] = interval(pencils[a]["as in training"]["cut"], pencils[b]["as in training"]["cut"])
    for part, rows in signs.items():
        for a in rows:
            for b in rows:
                if a != b:
                    for e in (TWENTY, TWENTY5):
                        d[f"{part}, {e}: {a} - {b}"] = interval(rows[a][e], rows[b][e])
    symmetric = max(("weights", "matrix"), key=lambda n: np.mean(signs["wear"][n][TWENTY]))
    return tidy({"pencils": pencils, "meaning": meaning, "learned": learned, "slide": slide, "signs": signs, "places": places, "floors": floors,
                 "first": first, "chosen": {k: {a: str(r) for a, r in v.items()} for k, v in chosen.items()}, "symmetric": symmetric, "differences": d})


if __name__ == "__main__":
    draft = "draft" in sys.argv
    out = build(draft)
    page = for_page(out)
    with open(os.path.join(ROOT, "src/learn/data/relation-results.js"), "w", encoding="utf8", newline="\n") as f:
        f.write("// Written by make_results.py from the lesson's programs. Do not edit by hand.\n" + ("// DRAFT\n" if draft else "") + "export default " + json.dumps(page, separators=(",", ":")) + ";\n")
    for n, v in out["pencils"].items():
        print(f"{n:22}" + "  ".join(f"{t} {np.mean(x['right']):.4f}/{np.mean(x['cut']):.4f}" for t, x in v.items()), [round(x, 3) for x in v.get("darker", {"right": []})["right"]], [round(x, 3) for x in v.get("longer", {"right": []})["right"]])
    print(json.dumps(out["meaning"]), out["learned"], out["chosen"], out["symmetric"], out["places"])
    for part, rows in out["signs"].items():
        for n, v in rows.items():
            print(f"{part:8}{n:20}" + "  ".join(f"{np.mean(x):.4f}" for x in v.values()))
    for n, v in out["floors"].items():
        print(f"{n:20}" + "  ".join(f"{np.mean(x):.4f}" for x in v.values()))
    for k, (m, h) in out["differences"].items():
        print(f"{k:60}{100 * m:7.2f} +- {100 * h:.2f}   {'settled' if abs(m) > h else 'NOT settled'}")
