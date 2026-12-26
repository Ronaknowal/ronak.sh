"""Reads the raw results of the final worlds and writes the numbers the page prints
(src/learn/data/fewshot-detect-results.js) plus a summary of the success lines L1 to L11.
Run from the repository root: python docs/teaching/skill-conformance-review/few-shot-object-detection-segmentation/make_results.py [out.js]"""
import json, glob, sys, os, itertools
import numpy as np
sys.stdout.reconfigure(encoding="utf-8")
RES = "public/learn-code/fewshot-detect/results/"
OUT = sys.argv[1] if len(sys.argv) > 1 else "src/learn/data/fewshot-detect-results.js"
T95 = {1: 12.706, 2: 4.303, 3: 3.182, 4: 2.776, 5: 2.571, 6: 2.447, 7: 2.365, 8: 2.306, 9: 2.262}
WORLDS = list(range(4401, 4409))
D = {w: json.load(open(RES + "world_%d.json" % w)) for w in WORLDS if os.path.exists(RES + "world_%d.json" % w)}
worlds = sorted(D); assert len(worlds) >= 2, "no final worlds yet"
rows = [r for w in worlds for r in D[w]["rows"]]
KEYS = ["ap", "ap_every", "ap_101", "ap_old", "found_m", "found10", "found_m_pooled", "found10_pooled", "named_found", "named_true", "ap_names_right", "ap_no_empty", "ap_no_part", "on_per_sheet", "part_per_sheet", "empty_per_sheet"]
MAIN = {"last": "last layer", "all": "all layers", "templates": "templates", "nearest": "find, then nearest example", "episodic": "find, then episodic mean", "blob": "dark blob, then nearest example"}
DRAW0 = {"mean": "find, then class mean", "nodial": "find, then nearest example, no dial", "untrained": "find, then nearest example in an untrained network", "randomnames": "find, then random names",
         "randomboxes": "random boxes, then nearest example", "truecut": "find, then nearest example, examples cut as true boxes", "tplfirst": "templates, first form (tight, beta 40, no dial)", "tplgrid": "templates cut as grid windows"}

def world_value(arm, past, key, w, draws=(0, 1)):
    v = [r[key] for r in D[w]["rows"] if r["arm"] == arm and r["past"] == past and r["draw"] in draws]
    return float(np.mean(v)) if v else None
def series(arm, past, key, draws=(0, 1)): return [world_value(arm, past, key, w, draws) for w in worlds]
def stat(d):
    """median, mean and paired 95% t interval of a list of per-world differences (or values)."""
    d = np.array([x for x in d if x is not None], float); n = len(d)
    if n < 2: return dict(n=n, median=float(np.median(d)) if n else None, mean=float(d.mean()) if n else None, half=None, lo=None, hi=None)
    half = T95[n - 1] * d.std(ddof=1) / np.sqrt(n)
    return dict(n=n, median=float(np.median(d)), mean=float(d.mean()), half=float(half), lo=float(d.mean() - half), hi=float(d.mean() + half), values=[float(x) for x in d])
def diff(a, b): return [x - y for x, y in zip(a, b) if x is not None and y is not None]
def verdict(s): return "not settled" if s["lo"] is None or s["lo"] <= 0 <= s["hi"] else ("ahead" if s["lo"] > 0 else "behind")

R = dict(worlds=worlds, t=T95[len(worlds) - 1], settings=D[worlds[0]]["settings"])
R["arms"] = {k: {p: {key: series(a, ("clean" if (k == "templates" and p == "overlap" and series(a, p, "ap")[0] is None) else p), key) for key in KEYS} for p in ("clean", "overlap")} for k, a in MAIN.items()}
R["draw0"] = {k: {p: {key: series(a, p, key, (0,)) for key in KEYS} for p in ("clean", "overlap")} for k, a in DRAW0.items()}
for k in ("tplfirst", "tplgrid"): R["draw0"][k]["overlap"] = R["draw0"][k]["clean"]          # templates never use the past
# main arms on draw 0 alone (beside the draw-0 controls)
R["arms0"] = {k: {p: {key: series(a, p, key, (0,)) for key in KEYS} for p in ("clean", "overlap")} for k, a in MAIN.items()}
# the grid of finders and namers (draw 0)
FIND = ["untouched", "last", "templates", "dark blob"]; NAME = ["last", "nearest", "episodic mean", "templates"]
def grid(past, f, n, key):
    v = []
    for w in worlds:
        x = [r[key] for r in D[w]["rows"] if r["arm"] == "grid" and r["past"] == past and r["finder"] == f and r["namer"] == n]
        v.append(x[0] if x else None)
    return v
R["grid"] = {p: {f: {n: {key: grid(p, f, n, key) for key in ("ap", "ap_every", "found_m", "found10", "named_found", "named_true")} for n in NAME} for f in FIND} for p in ("clean", "overlap")}
# finders alone (draw 0; found does not depend on the namer)
R["finders"] = {p: {f: {key: grid(p, f, "nearest", key) for key in ("found_m", "found10")} for f in FIND} for p in ("clean", "overlap")}
R["finders"]["clean"]["random"] = {key: series(DRAW0["randomboxes"], "clean", key, (0,)) for key in ("found_m", "found10")}
R["objectness"] = {p: {k: [D[w]["extra"]["objectness on true boxes, " + p][k] for w in worlds] for k in ("new", "old")} for p in ("clean", "overlap")}
w0 = worlds[0]; R["objectness_dots"] = {p: {k: D[w0]["extra"]["objectness on true boxes, " + p][k + "_values"][:120] for k in ("new", "old")} for p in ("clean", "overlap")}

# ---------------- success lines
L = {}
un = R["finders"]
L["L3"] = {k: stat(diff(un["clean"]["untouched"][k], un["overlap"]["untouched"][k])) for k in ("found_m", "found10")}
L["L3"]["objectness_new"] = stat(diff(R["objectness"]["clean"]["new"], R["objectness"]["overlap"]["new"])); L["L3"]["objectness_old"] = stat(diff(R["objectness"]["clean"]["old"], R["objectness"]["overlap"]["old"]))
L["L3"]["below_blob"] = {k: stat(diff(un["overlap"]["dark blob"][k], un["overlap"]["untouched"][k])) for k in ("found_m", "found10")}
L["L4"] = {k: stat(diff(un["overlap"]["last"][k], un["overlap"]["untouched"][k])) for k in ("found_m", "found10")}
L["L4"]["last_minus_blob"] = {k: stat(diff(un["overlap"]["last"][k], un["overlap"]["dark blob"][k])) for k in ("found_m", "found10")}
L["L4"]["last_clean_minus_overlap"] = {k: stat(diff(un["clean"]["last"][k], un["overlap"]["last"][k])) for k in ("found_m", "found10")}
L["L5"] = {k: stat(diff(un["clean"]["untouched"][k], un["clean"]["dark blob"][k])) for k in ("found_m", "found10")}
FIVE = ["last", "all", "templates", "nearest", "episodic"]; SIX = FIVE + ["blob"]
L["L8"] = {p: {a + "|" + b: {key: stat(diff(R["arms"][a][p][key], R["arms"][b][p][key])) for key in ("ap", "ap_every")} for a, b in itertools.combinations(SIX, 2)} for p in ("clean", "overlap")}
for p in L["L8"]:
    for k, v in L["L8"][p].items():
        a, b = verdict(v["ap"]), verdict(v["ap_every"]); v["verdict"] = a if a == b else "not settled"
L["L9"] = {k: {p: stat(diff(R["arms"][k][p]["named_true"], R["arms"][k][p]["named_found"])) for p in ("clean", "overlap")} for k in SIX}
L["L9"]["truecut"] = {p: stat(diff(R["draw0"]["truecut"][p]["named_true"], R["draw0"]["truecut"][p]["named_found"])) for p in ("clean", "overlap")}
L["L9"]["nearest0"] = {p: stat(diff(R["arms0"]["nearest"][p]["named_true"], R["arms0"]["nearest"][p]["named_found"])) for p in ("clean", "overlap")}
L["L9"]["tplgrid"] = {"clean": stat(diff(R["draw0"]["tplgrid"]["clean"]["named_true"], R["draw0"]["tplgrid"]["clean"]["named_found"]))}
L["L9"]["templates0"] = {"clean": stat(diff(R["arms0"]["templates"]["clean"]["named_true"], R["arms0"]["templates"]["clean"]["named_found"]))}
L["L10"] = {p: {key: stat(diff(R["arms"]["all"][p][key], R["arms"]["last"][p][key])) for key in ("ap", "ap_every", "ap_old", "found_m", "named_found")} for p in ("clean", "overlap")}
L["overlap_cost"] = {k: {key: stat(diff(R["arms"][k]["clean"][key], R["arms"][k]["overlap"][key])) for key in ("ap", "ap_every", "found_m", "named_found", "named_true")} for k in SIX}
L["controls"] = {k: {p: {key: stat(diff(R["arms0"]["nearest"][p][key], R["draw0"][k][p][key])) for key in ("ap", "ap_every")} for p in ("clean", "overlap")} for k in ("mean", "nodial", "untrained", "randomnames", "truecut")}
L["controls"]["tplfirst"] = {"clean": {key: stat(diff(R["arms0"]["templates"]["clean"][key], R["draw0"]["tplfirst"]["clean"][key])) for key in ("ap", "ap_every")}}
L["controls"]["tplgrid"] = {"clean": {key: stat(diff(R["arms0"]["templates"]["clean"][key], R["draw0"]["tplgrid"]["clean"][key])) for key in ("ap", "ap_every")}}
L["episodic_vs"] = {p: {key: stat(diff(R["arms0"]["episodic"][p][key], R["draw0"]["mean"][p][key])) for key in ("ap", "ap_every")} for p in ("clean", "overlap")}
# L6: draws
DR = {}
for w in (4401, 4402):
    if w in D:
        DR[w] = {k: [r["ap"] for r in sorted((r for r in D[w]["rows"] if r["arm"] == MAIN[k] and r["past"] == "clean"), key=lambda r: r["draw"])] for k in SIX}
        DR[str(w) + "_every"] = {k: [r["ap_every"] for r in sorted((r for r in D[w]["rows"] if r["arm"] == MAIN[k] and r["past"] == "clean"), key=lambda r: r["draw"])] for k in SIX}
R["draws"] = {str(k): v for k, v in DR.items()}
FOUR = ["last", "all", "templates", "nearest"]
if all(w in DR and len(DR[w]["last"]) >= 10 for w in (4401, 4402)):
    ranges = [max(DR[w][k]) - min(DR[w][k]) for w in (4401, 4402) for k in FOUR]; sds = {k: [float(np.std(DR[w][k], ddof=1)) for w in (4401, 4402)] for k in FOUR}
    means = sorted(float(np.mean(R["arms"][k]["clean"]["ap"])) for k in FOUR); gaps = list(np.diff(means))
    rev = {}
    for a, b in itertools.combinations(FOUR, 2):
        sign = np.sign(np.mean(R["arms"][a]["clean"]["ap"]) - np.mean(R["arms"][b]["clean"]["ap"]))
        cases = [np.sign(DR[w][a][i] - DR[w][b][i]) != sign for w in (4401, 4402) for i in range(10)]
        every = [np.sign(r1["ap"] - r2["ap"]) != sign for w in worlds for d in (0, 1) for r1 in D[w]["rows"] if r1["arm"] == MAIN[a] and r1["past"] == "clean" and r1["draw"] == d for r2 in D[w]["rows"] if r2["arm"] == MAIN[b] and r2["past"] == "clean" and r2["draw"] == d]
        rev[a + "|" + b] = dict(reversed_10draws=int(sum(cases)), n_10draws=len(cases), reversed_all=int(sum(every)), n_all=len(every))
    L["L6"] = dict(ranges=[float(x) for x in ranges], median_range=float(np.median(ranges)), sd=sds, arm_means=means, gaps=[float(g) for g in gaps], median_gap=float(np.median(gaps)), passes=bool(np.median(ranges) >= np.median(gaps)), reversals=rev,
                   world_sd={k: float(np.std(R["arms"][k]["clean"]["ap"], ddof=1)) for k in FOUR})
# L7: equal AP, unequal parts (world values, both pasts, six main arms)
cells = [(k, p, i, R["arms"][k][p]["ap"][i], R["arms"][k][p]["found_m"][i], R["arms"][k][p]["named_found"][i]) for k in SIX for p in ("clean", "overlap") for i in range(len(worlds))]
pairs = [dict(a=dict(arm=x[0], past=x[1], world=worlds[x[2]], ap=x[3], found_m=x[4], named_found=x[5]), b=dict(arm=y[0], past=y[1], world=worlds[y[2]], ap=y[3], found_m=y[4], named_found=y[5]))
         for x, y in itertools.combinations(cells, 2) if x[2] == y[2] and x[1] == y[1] and abs(x[3] - y[3]) <= 0.02 and (abs(x[4] - y[4]) > 0.10 or abs(x[5] - y[5]) > 0.10)]
L["L7"] = dict(n=len(pairs), pairs=sorted(pairs, key=lambda q: -max(abs(q["a"]["found_m"] - q["b"]["found_m"]), abs(q["a"]["named_found"] - q["b"]["named_found"])))[:6])
R["lines"] = L
# ---------------- extras, if they were run
X = {}
ce = [(w, r) for w in worlds for r in D[w]["rows"] if r["arm"].startswith("ceiling")]
if ce: X["ceiling"] = [dict(world=w, **{k: r[k] for k in KEYS}) for w, r in ce]
for name, arm, base in (("last3", "last layer, three times the steps", "last layer"), ("all3", "all layers, three times the steps", "all layers"), ("episodic3", "find, then episodic mean, three times the episodes", "find, then episodic mean")):
    ws = [w for w in worlds if any(r["arm"] == arm for r in D[w]["rows"])]
    if ws: X[name] = {p: dict(worlds=ws, long=[world_value(arm, p, "ap", w, (0,)) for w in ws], short=[world_value(base, p, "ap", w, (0,)) for w in ws], long_every=[world_value(arm, p, "ap_every", w, (0,)) for w in ws], short_every=[world_value(base, p, "ap_every", w, (0,)) for w in ws]) for p in ("clean", "overlap")}
mk = [(w, r) for w in worlds for r in D[w].get("masks", [])]
if mk:
    X["masks"] = {}
    for w, r in mk: X["masks"].setdefault(r["past"], {}).setdefault(r["arm"], []).append(dict(world=w, draw=r["draw"], where=r["where_iou"], which=r["which"], miou=r["mean_iou_new"]))
    X["masks_cut"] = sorted({round(r["cut"], 2) for w, r in mk})
if os.path.exists(RES + "world_4401_weak.json"):
    wk = json.load(open(RES + "world_4401_weak.json")); X["weak"] = {r["arm"] + "|" + r["past"] + "|" + str(r["draw"]): {k: r[k] for k in KEYS} for r in wk["rows"]}
pm = [r for f in sorted(glob.glob(RES + "tune2_90*.json")) for r in json.load(open(f)).get("masks_pilot", [])]
X["masks_pilot"] = [dict(past=r["past"], arm=r["arm"], where=r["where_iou"], which=r["which"], miou=r["mean_iou_new"]) for r in pm]
if os.path.exists(RES + "old_before_4401.json"): X["old_before"] = json.load(open(RES + "old_before_4401.json"))
tune = json.load(open(RES + "chosen_settings.json")); X["tuning"] = tune
t1 = [r for f in sorted(glob.glob(RES + "tune_90*.json")) for r in json.load(open(f))["rows"]]; t2 = [r for f in sorted(glob.glob(RES + "tune2_90*.json")) for r in json.load(open(f))["rows"]]
tm = lambda rows, fam, setting: float(np.mean([r["ap"] for r in rows if r["family"] == fam and r["setting"] == setting]))
X["tune"] = dict(last_plain=tm(t1, "last layer", "plain decay 0.01, 1000 steps"), last_cosine=max(tm(t1, "last layer", "cosine decay 0, %d steps" % st) for st in (300, 1000, 3000)),
                 tpl_first=tm(t1, "templates", "tight, beta 40, no dial"), tpl_square_turns=tm(t1, "templates", "square + turned copies, beta 160, no dial"),
                 tpl_4=tm(t2, "templates", "square + turned copies, beta 640, nothing at 0.8"), tpl_8=tm(t2, "templates", "square + 8 turned copies, wider, beta 640, nothing at 0.8"))
R["extras"] = X
R["outputs"] = {f: open("public/learn-code/fewshot-detect/" + f, encoding="utf-8").read() for f in ("table.stdout.txt", "score.stdout.txt")}
# ---------------- Lab 1 (world 4401, draw 0)
if "lab" in D[worlds[0]]:
    R["lab"] = dict(world=worlds[0], new=D[worlds[0]]["new"], sheets=D[worlds[0]]["lab_sheets"], boxes=D[worlds[0]]["lab"])
    R["examples"] = D[worlds[0]]["extra"]["examples"]; R["pastPair"] = D[worlds[0]]["extra"]["past_pair"]
R["counts"] = dict(new_moths=[int(sum(D[w]["rows"][0]["n_kind"])) for w in worlds], seconds=[D[w]["process_seconds"] for w in worlds])
os.makedirs(os.path.dirname(OUT), exist_ok=True)
open(OUT, "w", encoding="utf-8", newline="\n").write("/* Written by docs/teaching/skill-conformance-review/few-shot-object-detection-segmentation/make_results.py from public/learn-code/fewshot-detect/results/. Do not edit.\n * The data are one JSON text, so that the bundler keeps every property (it drops properties of an object literal that it cannot see being read). */\nexport default JSON.parse(" + json.dumps(json.dumps(R, separators=(",", ":"))) + ");\n")

# ---------------- printed summary
f3 = lambda v: "  -  " if v is None else "%.3f" % v
def show(s): return "median %s, mean %s, interval %s to %s (%s, n = %d)" % (f3(s["median"]), f3(s["mean"]), f3(s["lo"]), f3(s["hi"]), verdict(s), s["n"])
print("worlds", worlds, "| new-kind moths per world", R["counts"]["new_moths"], "| processor seconds", [round(x) for x in R["counts"]["seconds"]], "sum %.1f min" % (sum(R["counts"]["seconds"]) / 60))
print("\nMAIN ROWS (mean over worlds of the world values; draws 0 and 1)")
for p in ("clean", "overlap"):
    for k in SIX:
        a = R["arms"][k][p]; m = lambda key: float(np.mean(a[key]))
        print("  %-8s %-10s AP %.3f (median %.3f; every kind %.3f; 101 points %.3f) | found strict %.3f in 10 %.3f | named given found %.3f, from true boxes %.3f | AP old kinds %.3f | repairs: names %.3f, no empty %.3f, no part %.3f" % (
            p, k, m("ap"), float(np.median(a["ap"])), m("ap_every"), m("ap_101"), m("found_m"), m("found10"), m("named_found"), m("named_true"), m("ap_old"), m("ap_names_right"), m("ap_no_empty"), m("ap_no_part")))
print("\nDRAW-0 ROWS")
for p in ("clean", "overlap"):
    for k in list(DRAW0):
        a = R["draw0"][k][p]
        if a["ap"][0] is not None: print("  %-8s %-12s AP %.3f (every kind %.3f) | found strict %.3f | named given found %.3f, from true boxes %.3f" % (p, k, np.mean(a["ap"]), np.mean(a["ap_every"]), np.mean(a["found_m"]), np.mean(a["named_found"]), np.mean(a["named_true"])))
print("\nFINDERS (draw 0), found strict / in 10 boxes")
for p in ("clean", "overlap"): print("  " + p + ": " + "; ".join("%s %.3f / %.3f" % (f, np.mean(v["found_m"]), np.mean(v["found10"])) for f, v in un[p].items()))
print("  objectness of the untouched finder on true boxes: " + "; ".join("%s new %.3f old %.3f" % (p, np.mean(R["objectness"][p]["new"]), np.mean(R["objectness"][p]["old"])) for p in ("clean", "overlap")))
print("\nL3 unboxed past lowers the untouched finder (clean minus overlap): strict", show(L["L3"]["found_m"]), "| in 10:", show(L["L3"]["found10"]), "| objectness new", show(L["L3"]["objectness_new"]), "| old", show(L["L3"]["objectness_old"]))
print("   dark blob minus untouched, overlap: strict", show(L["L3"]["below_blob"]["found_m"]), "| in 10:", show(L["L3"]["below_blob"]["found10"]))
print("L4 last layer minus untouched, overlap: strict", show(L["L4"]["found_m"]), "| in 10:", show(L["L4"]["found10"])); print("   last layer minus dark blob, overlap: strict", show(L["L4"]["last_minus_blob"]["found_m"]), "| last layer clean minus overlap: strict", show(L["L4"]["last_clean_minus_overlap"]["found_m"]))
print("L5 untouched minus dark blob, clean: strict", show(L["L5"]["found_m"]), "| in 10:", show(L["L5"]["found10"]))
if "L6" in L: print("L6 median range over 10 draws %.3f against median gap between neighbouring arm means %.3f: %s | sd over draws %s | sd over worlds %s | reversals %s" % (L["L6"]["median_range"], L["L6"]["median_gap"], "PASSES" if L["L6"]["passes"] else "fails", {k: [round(x, 3) for x in v] for k, v in L["L6"]["sd"].items()}, {k: round(v, 3) for k, v in L["L6"]["world_sd"].items()}, {k: "%d of %d; %d of %d" % (v["reversed_10draws"], v["n_10draws"], v["reversed_all"], v["n_all"]) for k, v in L["L6"]["reversals"].items()}))
print("L7 pairs within .02 AP and over .10 apart in a part:", L["L7"]["n"]); [print("   ", q) for q in L["L7"]["pairs"][:3]]
print("L8 pairs (first minus second), AP one name per box | every kind listed")
for p in ("clean", "overlap"):
    for k, v in L["L8"][p].items(): print("  %-8s %-20s %s | every kind: %s -> %s" % (p, k, show(v["ap"]), show(v["ap_every"]), v["verdict"]))
print("L9 the join (named from true boxes minus named given found)")
for k, v in L["L9"].items(): print("  %-10s " % k + " | ".join("%s: %s" % (p, show(s)) for p, s in v.items()))
print("L10 all layers minus last layer")
for p in ("clean", "overlap"): print("  " + p + ": " + " | ".join("%s %s" % (key, show(s)) for key, s in L["L10"][p].items()))
print("overlap cost per arm (clean minus overlap), AP:"); [print("  %-10s %s | strict found %s" % (k, show(v["ap"]), show(v["found_m"]))) for k, v in L["overlap_cost"].items()]
print("controls: nearest example (draw 0) minus control, AP"); [print("  %-12s " % k + " | ".join("%s: %s" % (p, show(s["ap"])) for p, s in v.items())) for k, v in L["controls"].items()]
print("episodic mean minus class mean (draw 0):", {p: show(v["ap"]) for p, v in L["episodic_vs"].items()})
print("\nEXTRAS:", {k: (v if k in ("ceiling",) else "...") for k, v in X.items() if k != "masks_pilot"} if X else "none")
