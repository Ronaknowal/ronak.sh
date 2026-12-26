"""python -B make_results.py [dev] : writes src/learn/data/meta-split-results.js and meta-split-signs.js from the saved runs.

With "dev" it reads the development worlds 0, 1, 2 (to try out drawings only)."""
import base64, json, os, sys
import numpy as np
from scipy.stats import t as student
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "../../../..")
CODE = os.path.abspath(os.path.join(ROOT, "public/learn-code/meta-split")); os.chdir(CODE); sys.path.insert(0, CODE)
from glyphs import make_glyphs
from overlaps import PAST
DEV = "dev" in sys.argv
WORLDS = {"overlaps": range(300, 310), "encoder-64signs-24passes": range(300, 306), "dials": range(320, 330), "people": range(320, 330), "choose": range(330, 340)}
load = lambda name: [json.load(open(f"runs/{name}-{w}.json")) for w in (range(3) if DEV else WORLDS[name]) if os.path.exists(f"runs/{name}-{w}.json")]
r4 = lambda v: [round(float(x), 4) for x in v]
r6 = lambda v: [round(float(x), 6) for x in v]


def interval(values):
    """[mean, low, high], 95% t interval over the worlds, one number for each world."""
    v = np.asarray(values, float); half = student.ppf(0.975, len(v) - 1) * v.std(ddof=1) / np.sqrt(len(v))
    return [round(float(x), 6) for x in (v.mean(), v.mean() - half, v.mean() + half)]


out = {}
runs = load("overlaps"); arms = list(PAST); ridges = list(runs[0]["264"]["scores"]["clean"])
out["worlds"], out["arms"], out["ridges"] = [r["seed"] for r in runs], arms, [float(x) for x in ridges]
out["floors"] = {k: r4([r["floors"][k][0] for r in runs]) for k in runs[0]["floors"]}
out["ladder"] = {}
for size in ("264", "64"):
    chosen = [str(r[size]["ridge"]) for r in runs]
    score = {a: [r[size]["scores"][a][c][0] for r, c in zip(runs, chosen)] for a in arms}
    out["ladder"][size] = {
        "ridge": [float(c) for c in chosen], "score": {a: r4(v) for a, v in score.items()},
        "gap": {a: interval(np.subtract(score[a], score["clean"])) for a in arms[1:]},
        "gap20": {a: interval([100 * (r[size]["scores"][a][c][1] - r[size]["scores"]["clean"][c][1]) / 100 for r, c in zip(runs, chosen)]) for a in arms[1:]},
        "learned": interval(np.subtract(score["clean"], out["floors"]["stroke directions"])),
        "all": {a: [r4([r[size]["scores"][a][c][0] for c in ridges]) for r in runs] for a in arms}}
# The opening: the setting is chosen on the leaky exam itself, 64 past signs.
rows = []
for r in runs:
    s = r["64"]["scores"]; best = max(ridges, key=lambda c: s["very drawings"][c][0])
    rows.append([float(best), s["very drawings"][best][0], s["clean"][best][0], r["floors"]["stroke directions"][0], s["clean"][str(r["64"]["ridge"])][0],
                 s["very drawings"][str(r["64"]["ridge"])][0]])
rows = np.array(rows)
out["opening"] = {"ridge": rows[:, 0].tolist(), **{k: r4(rows[:, i + 1]) for i, k in enumerate(("promised", "true", "nothing", "chosen clean", "leaked, chosen clean"))},
                  "drop": interval(rows[:, 1] - rows[:, 2]), "true minus nothing": interval(rows[:, 2] - rows[:, 3]), "cost of choosing on it": interval(rows[:, 4] - rows[:, 2])}
# More freedom: from ridge 1 to ridge 0.01.
out["freedom"] = {size: {a: interval([r[size]["scores"][a]["0.01"][0] - r[size]["scores"][a]["1.0"][0] for r in runs]) for a in ("clean", "very drawings")} for size in ("264", "64")}
half = [r["half"] for r in runs]; gain = [h["half leaked"]["known"] - h["half leaked"]["new"] for h in half]; same = [h["clean"]["known"] - h["clean"]["new"] for h in half]
# How often would the 32 signs with the largest gain hit the 32 leaked ones? Guessing gives 16.
hits = [int((np.argsort(-np.array(h["half leaked"]["by sign"]))[:32] % 4 < 2).sum()) for h in half]
out["half"] = {"mean gain": interval([h["half leaked"]["mean"] - h["clean"]["mean"] for h in half]), "halves apart": r4(gain), "halves apart when clean": r4(same), "hits": hits}

net = load("encoder-64signs-24passes")
if net:
    names = ("untrained", "clean", "same signs", "very drawings")
    out["network"] = {"score": {k: r4([r[k][0] for r in net]) for k in names}, "gaps": {k: interval([r[a][0] - r[b][0] for r in net]) for k, a, b in (("same signs", "same signs", "clean"), ("very drawings", "very drawings", "clean"), ("drawings over signs", "very drawings", "same signs"))}}
    floor = [json.load(open(f"runs/overlaps-{r['seed']}.json"))["floors"]["stroke directions"][0] for r in net]
    out["network"]["clean minus nothing"] = interval([r["clean"][0] - f for r, f in zip(net, floor)])

runs = load("dials"); steps = [2, 3, 5, 10, 20]; out["steps"] = steps; out["dials"] = {}
for name in ("writers", "scripts plain", "scripts ruled"):
    gap = np.array([[np.mean(r[name][str(p)]["same"]) - np.mean(r[name][str(p)]["other"]) for p in steps] for r in runs])
    d = {"nothing": r4([np.mean(r[name]["nothing"]) for r in runs]), "gap": [interval(gap[:, i]) for i in range(5)], "worlds": [r4(g) for g in gap]}
    for k in ("same", "other"): d[k] = r4([np.mean([np.mean(r[name][str(p)][k]) for r in runs]) for p in steps])
    d["other minus nothing"] = [interval([np.mean(r[name][str(p)]["other"]) - np.mean(r[name]["nothing"]) for r in runs]) for p in steps]
    d["few minus many"] = interval(gap[:, :2].mean(1) - gap[:, 4]); d["middle"] = interval(gap[:, 1:4].mean(1)); out["dials"][name] = d
g = lambda n: np.array(out["dials"][n]["worlds"])
out["ruled minus plain"] = interval(g("scripts ruled")[:, 1:4].mean(1) - g("scripts plain")[:, 1:4].mean(1))
for k in ("same", "other"): out["dials"]["writers"]["spread " + k] = [interval([np.mean(r["writers"][str(p)]["spread " + k]) for r in runs]) for p in steps]
out["dials"]["writers"]["spread gap"] = [interval([np.mean(r["writers"][str(p)]["spread other"]) - np.mean(r["writers"][str(p)]["spread same"]) for r in runs]) for p in steps]

people = load("people")
few = np.array([np.mean(r["same"]) - np.mean(r["other"]) for r in people]); two = np.array(out["dials"]["writers"]["worlds"])[:len(few), 0]
out["people"] = {"worlds": [r["seed"] for r in people], "gap": interval(few), "two people minus twenty": interval(two - few)}

runs = load("choose"); ways = ("past drawings", "past signs, new hands", "new signs"); out["choose"] = {"ridges": runs[0]["ridges"], "numbers": runs[0]["numbers"], "ways": list(ways)}
pick = {w: [r["picks"][w] for r in runs] for w in ways}
c = out["choose"]
c["worlds"], c["nothing"] = [r["seed"] for r in runs], r6([r["nothing"] for r in runs])
c["pick"] = pick; c["promised"] = {w: r6([r[w][i] for r, i in zip(runs, pick[w])]) for w in ways}; c["true"] = {w: r6([r["true"][w] for r in runs]) for w in ways}
c["fields"] = [{w: np.round(1000 * np.array(r[w])).astype(int).tolist() for w in ways} for r in runs]
sub = lambda a, b: interval(np.subtract(a, b))
c["new minus drawings"] = sub(c["true"]["new signs"], c["true"]["past drawings"]); c["new minus hands"] = sub(c["true"]["new signs"], c["true"]["past signs, new hands"])
c["hands minus drawings"] = sub(c["true"]["past signs, new hands"], c["true"]["past drawings"])
for w in ways: c[f"{w} minus nothing"] = sub(c["true"][w], c["nothing"]); c[f"{w} promise minus true"] = sub(c["promised"][w], c["true"][w])
c["price"] = {b: {k: r6([r["price"][b][k] for r in runs]) for k in ("without them", "learned again from all")} for b in ("20", "40", "80")}
c["again"] = {b: sub(c["price"][b]["learned again from all"], c["price"][b]["without them"]) for b in ("20", "40", "80")}
c["peek"] = sub([r["peek"][0] for r in runs], [r["peek"][1] for r in runs])

with open(os.path.join(ROOT, "src/learn/data/meta-split-results.js"), "w", encoding="utf8", newline="\n") as f:
    f.write("// Written by make_results.py from the lesson's programs. Do not edit by hand.\nexport default " + json.dumps(out, separators=(",", ":")) + ";\n")
json.dump(out, open(os.path.join(HERE, "results-readable.json"), "w"), indent=1) if DEV else None

# Drawings of one world of the overlap experiment.
seed = 0 if DEV else 300; world = make_glyphs(seed, scripts=42, writers=40)
grid = {"signs": [640, 645, 720, 725, 0, 5], "writers": [0, 1, 2, 3, 20, 21]}
cards = {"past": [640, 645, 650, 655, 659], "choosing": [720, 725, 730, 735, 739], "exam": [0, 5, 10, 13, 18]}
strips = {"exam": [[s, 20 + i] for i, s in enumerate((0, 1, 4, 5))],
          "clean": [[s, i] for i, s in enumerate((322, 323, 326, 327))], "same writers": [[s, 20 + i] for i, s in enumerate((322, 323, 326, 327))],
          "same scripts": [[s, i] for i, s in enumerate((10, 11, 14, 15))], "sibling signs": [[s, i] for i, s in enumerate((2, 3, 6, 7))],
          "same signs": [[s, i] for i, s in enumerate((0, 1, 4, 5))], "very drawings": [[s, 20 + i] for i, s in enumerate((0, 1, 4, 5))]}
pairs = {(s, w) for s in grid["signs"] for w in grid["writers"]} | {(s, w) for g in strips.values() for s, w in g}
for name, (a, b) in (("past", (0, 1)), ("choosing", (3, 2)), ("exam", (20, 21))): pairs |= {(s, w) for s in cards[name] for w in (a, b)}
pairs = sorted(pairs); ink = b""
for s, w in pairs:
    v = np.round(world.images[s, w].ravel() / 17).astype(np.uint8); ink += (v[::2] * 16 + v[1::2]).astype(np.uint8).tobytes()
data = {"world": seed, "grid": grid, "cards": cards, "strips": strips, "pairs": [f"{s}-{w}" for s, w in pairs], "ink": base64.b64encode(ink).decode()}
with open(os.path.join(ROOT, "src/learn/data/meta-split-signs.js"), "w", encoding="utf8", newline="\n") as f:
    f.write("// Written by make_results.py from the lesson's programs. Do not edit by hand.\nexport default " + json.dumps(data, separators=(",", ":")) + ";\n")
print(len(pairs), "drawings;", {k: len(json.dumps(v)) for k, v in out.items()})
