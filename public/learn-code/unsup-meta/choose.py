"""Reads runs/search-21.json and search-22.json, prints the scores along every list and writes settings.json.
Rules: the plan written before the search (lists, choosing rule and success lines), summarised in data-provenance.md. Purpose pots = mean of the two pot exams; patches = the patch exam."""
import json, os, sys
import numpy as np
from run import FORMULA, PILE, RATES, WEIGHTS, PENALTIES, GROUP_K, IGNORE_K, NAMED, SUBSETS, here, RUNS, MORE_FORMULA, MORE_WEIGHTS, MORE_PILE, KEEPS, MORE_KEEPS

sys.stdout.reconfigure(encoding="utf-8")
runs = [json.load(open(os.path.join(RUNS, f"search-{g}.json"))) for g in (21, 22)]
more = [json.load(open(os.path.join(RUNS, f"search-more-{g}.json"))) for g in (21, 22)]
def mean(name):
    """[settings, exams]: the first lists, then the widened part."""
    parts = [np.mean([np.array(r[name]) for r in runs], 0)] if name in runs[0] else []
    if name in more[0]: parts.append(np.mean([np.array(r[name]) for r in more], 0))
    return np.concatenate(parts)
FORMULA = FORMULA + MORE_FORMULA; PILE = PILE + MORE_PILE; WEIGHTS = MORE_WEIGHTS + WEIGHTS; KEEPS = KEEPS + MORE_KEEPS
pots = lambda s: s[:, :2].mean(1)
patch = lambda s: s[:, 2]
st = {}

def formula(name, purpose=pots, show=True):
    v = purpose(mean(name)); i = int(v.argmax()); grid = v.reshape(len(KEEPS), 8)   # keep x dial
    if show:
        print(f"\n{name}: best {v[i]:.3f} at dial {FORMULA[i][0]}, keep {FORMULA[i][1]}")
        print(f"   best over dials, by keep {KEEPS}:", " ".join(f"{a:.3f}" for a in grid.max(1)))
        print("   best over keeps, by dial 3 1 .3 .1 .03 .01 .003 0:", " ".join(f"{a:.3f}" for a in grid.max(0)))
    return {"setting": list(FORMULA[i]), "search score": float(v[i]), "three exams": mean(name)[i].tolist()}

for name in [f"copies ({s}), formula" for s in SUBSETS] + ["copies (stain told as .5), formula", "patch of each piece known, ignored"] + \
        [f"{n} named pots, formula" for n in NAMED + (300,)] + ["no part effect: copies (stain), formula", "no part effect: 300 named pots, formula"]:
    st[name] = formula(name)
st["patches named, formula"] = formula("patches named, formula", patch)

best = None
for k in IGNORE_K:
    c = formula(f"groups as what to ignore, k={k}")
    if best is None or c["search score"] > best["search score"]: best = dict(c, k=k)
st["groups as what to ignore"] = best
st["6 groups as what to ignore"] = formula("groups as what to ignore, k=6", show=False)
print("\ngroups as what to ignore: k =", best["k"])

best = None
for space in ("raw", "whitened"):
    for k in GROUP_K:
        c = formula(f"groups as classes, formula, {space}, k={k}", patch)
        if best is None or c["search score"] > best["search score"]: best = dict(c, k=k, space=space)
st["groups as classes, formula"] = best

for n in (1, 5):
    for partner in ("stain copies", "6 groups ignored", "patches ignored"):
        best = None
        for w in WEIGHTS:
            c = formula(f"{n} named pots + {partner}, weight {w}", show=False)
            print(f"{n} named pots + {partner}, weight {w}: {c['search score']:.3f} at {c['setting']}")
            if best is None or c["search score"] > best["search score"]: best = dict(c, weight=w)
        st[f"{n} named pots + {partner}"] = best

v = mean("directions of the pile"); st["directions of the pile"] = {}
for nm, f in (("pots", pots), ("patches", patch)):
    i = int(f(v).argmax()); st["directions of the pile"][nm] = list(PILE[i])
    print(f"\ndirections of the pile, for {nm}: best {f(v)[i]:.3f} at (lo, hi, power) {PILE[i]}; three exams {v[i].round(3)}")
    top = np.argsort(-f(v))[:8]; print("   next best:", [(PILE[j], round(float(f(v)[j]), 3)) for j in top])
for label, s in (("raw readings", (0, 20, 0)), ("whitened start", (0, 10, 1)), ("strongest 2 dropped, next 8 whitened", (2, 10, 1)), ("three strongest, unscaled", (0, 3, 0))):
    print(f"   {label}: {v[PILE.index(s)].round(3)}")
v = mean("no part effect: directions of the pile"); i = int(pots(v).argmax())
st["no part effect: directions of the pile"] = {"pots": list(PILE[i])}; print("no part effect, directions for pots:", PILE[i], v[i].round(3))

def cards(name, purpose=pots):
    v = purpose(mean(name)); i = int(v.argmax())
    print(f"{name}: by rate {RATES}: " + " ".join(f"{a:.3f}" for a in v) + f"   -> rate {RATES[i]}")
    return {"rate": RATES[i], "search score": float(v[i]), "three exams": mean(name)[i].tolist()}
print()
for name in ("copies (stain), cards", "copies (stain), line-up of 80", "copies (stain+part), cards", "300 named pots, cards"):
    st[name] = cards(name)
st["groups as classes, cards"] = {}
for nm, f in (("patches", patch), ("pots", pots)):
    best = None
    for space in ("raw", "whitened"):
        for k in GROUP_K:
            if nm == "patches": print("   usable groups:", [r[f"usable groups, {space}, k={k}"] for r in runs], end=" ")
            c = cards(f"groups as classes, cards, {space}, k={k}", f)
            if best is None or c["search score"] > best["search score"]: best = dict(c, k=k, space=space)
    st["groups as classes, cards"][nm] = best; print(f"groups as classes, cards, chosen for {nm}:", best)

v = mean("card alone"); i = v.argmax(0)
print("\ncard alone, by penalty (rows) and exam A, B, C, A5, B5:"); print(v.round(3))
st["card alone"] = {"penalties": [PENALTIES[j] for j in i], "search score": v.max(0).tolist()}
with open(os.path.join(here, "settings.json"), "w", encoding="utf-8", newline="\n") as f:
    json.dump(st, f, indent=1)
print("\nsettings.json written; processor seconds of the searches:", [round(r["processor seconds"], 1) for r in runs + more])
