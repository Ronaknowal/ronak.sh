"""Tables and intervals of the final runs. python report.py   (reads runs/, writes runs/summary.json)

A world's score is the mean over its seasons of the share right in December. A difference between two
learners is taken world by world; its interval is the 95% t interval of the mean of these differences.
"""
import glob, json, os, sys
from math import sqrt

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
T975 = {1: 12.7062047, 2: 4.3026527, 3: 3.1824463, 4: 2.7764451, 5: 2.5705818, 6: 2.4469119, 7: 2.3646243}
A = [json.load(open(p)) for p in sorted(glob.glob(os.path.join(HERE, "runs", "a_final_*.json")))]
Bf = [json.load(open(p)) for p in sorted(glob.glob(os.path.join(HERE, "runs", "b_final_*.json")))]
tune = json.load(open(os.path.join(HERE, "runs", "a_tune_4190.json")))
mean = lambda v: sum(v) / len(v)
SEE = {"raw": "raw bands", "even": "raw bands, evened out", "none": "untrained network", "pre": "ordinary network", "mean": "network for averages", "oml": "OML network"}
LEARN = {"steps": "plain steps", "steps_w": "plain steps, weighted", "unit_steps": "centred steps", "unit_steps_w": "centred steps, weighted", "replay": "replay on the last layer",
         "averages": "averages", "spread": "averages with spread", "two": "two averages", "jar": "every jar kept", "together": "everything together"}
STREAM = [k for k in LEARN if k != "together"]


def a(see, case, learner): return [mean(w[see][case][learner]["seasons"]) for w in A]


def b(region, key, which=0):
    """which: 0 December, 1 right after, 2 change"""
    return [mean(w[region][key]["december, right after, change"][which]) if "december, right after, change" in w[region][key] and (which or "seasons" not in w[region][key])
            else mean(w[region][key]["seasons"]) for w in Bf]


def interval(x, y=None):
    d = [u - v for u, v in zip(x, y)] if y else list(x); n = len(d); m = mean(d)
    h = T975[n - 1] * sqrt(sum((v - m) ** 2 for v in d) / (n - 1) / n); return m, m - h, m + h


def line(text, x, y, need=0):
    m, lo, hi = interval(x, y); verdict = "above" if lo > need else "below" if hi < need else "holds"
    print(f"  {text}\n      {mean(x):.3f} against {mean(y):.3f}: difference {m:+.3f}, interval {lo:+.3f} to {hi:+.3f} ({verdict} {need:g}); ahead in {sum(u > v for u, v in zip(x, y))} of {len(x)} worlds")
    return {"text": text, "x": mean(x), "y": mean(y), "diff": m, "lo": lo, "hi": hi, "wins": sum(u > v for u, v in zip(x, y)), "worlds": len(x)}


out = {"a": {}, "b": {}, "lines": {}, "worlds": {"a": len(A), "b": len(Bf)}}
print(f"PART A: way of seeing fixed, at home. {len(A)} worlds, 60 seasons each. Share right in December, chance .100")
for case in ("equal", "unequal", "two"):
    print(f"\n  {case} deliveries" if case != "two" else "\n  two looks under one name")
    print("  " + " " * 24 + "".join(f"{k[:11]:>12s}" for k in LEARN))
    for see in SEE:
        row = {k: a(see, case, k) for k in LEARN if k in A[0][see][case]}; out["a"].setdefault(case, {})[see] = row
        print(f"  {SEE[see]:24s}" + "".join(f"{mean(row[k]):12.3f}" if k in row else f"{'-':>12s}" for k in LEARN))
print("\n  settings used (found on world 4190):")
for see in SEE:
    for case in ("equal", "unequal", "two"): print(f"    {see:5s} {case:8s} " + "; ".join(f"{k} {A[0][see][case][k]['setting']}" for k in LEARN if k in A[0][see][case]))

print("\n  score tables, equal deliveries: December, right after, change")
out["a_tables"] = {}
for see in ("pre", "oml"):
    for k in ("steps", "unit_steps", "averages"):
        v = [[mean(w[see]["equal"]["tables"][k]["december, right after, change"][i]) for w in A] for i in range(3)]
        out["a_tables"][f"{see} {k}"] = [mean(x) for x in v]
        print(f"    {SEE[see]:18s} {LEARN[k]:14s} {mean(v[0]):.3f}  {mean(v[1]):.3f}  {mean(v[2]):+.3f}")

print("\nSUCCESS LINES, part A")
L = out["lines"]
L["1"] = line("1  OML minus ordinary network, plain steps, equal", a("oml", "equal", "steps"), a("pre", "equal", "steps"))
L["2"] = line("2  ordinary network, centred steps, minus OML plain steps, equal (needs above -.03)", a("pre", "equal", "unit_steps"), a("oml", "equal", "steps"), -.03)
L["3a"] = line("3  ordinary network, unequal: centred weighted minus centred unweighted", a("pre", "unequal", "unit_steps_w"), a("pre", "unequal", "unit_steps"))
L["3b"] = line("3  ordinary network, centred weighted: unequal minus equal (needs above -.03)", a("pre", "unequal", "unit_steps_w"), a("pre", "equal", "unit_steps_w"), -.03)
L["3c"] = line("   ordinary network, centred unweighted: unequal minus equal", a("pre", "unequal", "unit_steps"), a("pre", "equal", "unit_steps"))
L["a1"] = line("a  unequal: centred weighted (ordinary) minus OML plain steps", a("pre", "unequal", "unit_steps_w"), a("oml", "unequal", "steps"))
L["a2"] = line("a  unequal: centred weighted (ordinary) minus OML weighted steps", a("pre", "unequal", "unit_steps_w"), a("oml", "unequal", "steps_w"))
L["a3"] = line("   unequal: OML weighted minus OML plain steps", a("oml", "unequal", "steps_w"), a("oml", "unequal", "steps"))
L["4"] = line("4  OML network: averages minus plain steps, equal", a("oml", "equal", "averages"), a("oml", "equal", "steps"))
out["best"] = {}
for case in ("equal", "two"):
    pick = {see: max(STREAM, key=lambda k: max(v for _, v in tune[see][case][k])) for see in ("oml", "pre")}; out["best"][case] = pick
    L["b " + case] = line(f"b  {case}: best learner on OML ({LEARN[pick['oml']]}) minus best on the ordinary network ({LEARN[pick['pre']]}), both chosen on world 4190", a("oml", case, pick["oml"]), a("pre", case, pick["pre"]))
L["d pre"] = line("d  two looks, ordinary network: two averages minus one average", a("pre", "two", "two"), a("pre", "two", "averages"))
L["d raw"] = line("d  two looks, raw bands: two averages minus one average", a("raw", "two", "two"), a("raw", "two", "averages"))
L["two spread"] = line("   two looks, ordinary network: averages with spread minus one average", a("pre", "two", "spread"), a("pre", "two", "averages"))
L["two oml"] = line("   two looks: OML plain steps minus ordinary network, one average", a("oml", "two", "steps"), a("pre", "two", "averages"))
L["two oml2"] = line("   two looks: ordinary network, two averages, minus OML plain steps", a("pre", "two", "two"), a("oml", "two", "steps"))
L["past avg"] = line("   equal: averages, ordinary network minus raw bands", a("pre", "equal", "averages"), a("raw", "equal", "averages"))
L["past steps"] = line("   equal: plain steps, ordinary network minus raw bands", a("pre", "equal", "steps"), a("raw", "equal", "steps"))
L["past spread"] = line("   equal: averages with spread, ordinary network minus raw bands", a("pre", "equal", "spread"), a("raw", "equal", "spread"))
L["mean avg"] = line("   equal: averages, network for averages minus OML network", a("mean", "equal", "averages"), a("oml", "equal", "averages"))
L["oml avg"] = line("   equal: averages, OML network minus ordinary network", a("oml", "equal", "averages"), a("pre", "equal", "averages"))

ROWS = [("plain best", "plain steps", 0), ("random10 best", "replay, 10 jars, random", 250), ("even10 r15", "replay, 10 jars, dealt evenly, 150 slopes", 250), ("even10 best", "replay, 10 jars, dealt evenly, best rounds", 250),
        ("even22 best", "replay, 22 jars, dealt evenly", 550), ("head10 best", "replay on the last layer only, 10 jars", 250), ("pull best", "single steps with pull back, 150 slopes", 250),
        ("single r15", "single steps without pull, 150 slopes", 250), ("all", "all at once (reference)", 1250), ("raw averages", "averages, raw bands", 250), ("raw spread", "averages with spread, raw bands", 550),
        ("raw two", "two averages, raw bands", 500), ("raw jar", "every jar kept, raw bands", 1250), ("pre averages", "averages, ordinary network", 650), ("pre spread", "averages with spread, ordinary network", 2730),
        ("pre two", "two averages, ordinary network", 1300), ("pre jar", "every jar kept, ordinary network", 3250)]
print(f"\nPART B: the whole network learns, or sums on a fixed way of seeing. {len(Bf)} worlds, 20 seasons each for each region")
print(f"  {'':44s} stored   home: December  after  change | abroad: December  after  change   settings home; abroad")
for key, name, stored in ROWS:
    k = {r: key if key in Bf[0][r] else key.replace("r15", "best") for r in ("home", "abroad")}
    row = {r: [b(r, k[r], i) if "december, right after, change" in Bf[0][r][k[r]] else None for i in range(3)] for r in ("home", "abroad")}
    for r in row: row[r][0] = b(r, k[r])
    out["b"][key] = {"name": name, "stored": stored, **{r: [None if v is None else v for v in row[r]] for r in row}, "settings": {r: Bf[0][r][k[r]]["setting"] for r in row}}
    cell = lambda r: f"{mean(row[r][0]):.3f}" + ("".join(f"  {mean(row[r][i]):+.3f}" if i == 2 else f"  {mean(row[r][i]):.3f}" for i in (1, 2)) if row[r][1] else "       -       -")
    print(f"  {name:44s} {stored:5d}         {cell('home')}  |         {cell('abroad')}   {Bf[0]['home'][k['home']]['setting']}; {Bf[0]['abroad'][k['abroad']]['setting']}")

bb = lambda r, key: b(r, key if key in Bf[0][r] else key.replace("r15", "best"))
print("\nSUCCESS LINES, part B")
for r in ("abroad", "home"):
    L[f"c {r}"] = line(f"c  {r}: averages with spread on raw bands (550 numbers) minus replay with 22 jars (550)", bb(r, "raw spread"), bb(r, "even22 best"))
    L[f"5 {r}"] = line(f"5  {r}: replay with 22 jars minus averages on the ordinary network", bb(r, "even22 best"), bb(r, "pre averages"))
    L[f"e {r}"] = line(f"e  {r}: replay with 10 jars, dealt evenly minus random (each at its best rounds)", bb(r, "even10 best"), bb(r, "random10 best"))
    L[f"6 {r}"] = line(f"6  {r}: pull minus single steps, 150 slopes each", bb(r, "pull best"), bb(r, "single r15"))
    L[f"6b {r}"] = line(f"   {r}: pull minus replay dealt evenly, 150 slopes each", bb(r, "pull best"), bb(r, "even10 r15"))
    L[f"head {r}"] = line(f"   {r}: replay on the last layer only minus replay on the whole network, 10 jars, each at its best rounds", bb(r, "head10 best"), bb(r, "even10 best"))
    L[f"spread net {r}"] = line(f"   {r}: averages with spread, ordinary network minus raw bands", bb(r, "pre spread"), bb(r, "raw spread"))
    L[f"spread jar {r}"] = line(f"   {r}: averages with spread on raw bands minus every jar kept on raw bands", bb(r, "raw spread"), bb(r, "raw jar"))
    L[f"spread all {r}"] = line(f"   {r}: averages with spread on raw bands minus all at once", bb(r, "raw spread"), bb(r, "all"))
out["tables"] = {r: {key: [[mean([w[r][key]["table"][i][j] for w in Bf]) for j in range(10)] for i in range(10)] for key in ("plain best", "even10 best", "even22 best", "pre averages", "raw spread")} for r in ("home", "abroad")}
out["table_world"] = {r: {key: Bf[0][r][key]["table"] for key in out["tables"][r]} for r in ("home", "abroad")}
json.dump(out, open(os.path.join(HERE, "runs", "summary.json"), "w"), separators=(",", ":"))
