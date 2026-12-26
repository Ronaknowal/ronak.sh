"""python -B make_results.py [folder with the final scores; by default public/learn-code/ssl-pretext/final]
Collects the ten scores-<seed>.json: every seed in public/learn-code/ssl-pretext/results.json, what the drawings need in src/learn/data/ssl-pretext-results.js,
and prints means, 95% t intervals over seeds, and the three questions fixed beforehand."""
import json, pathlib, sys
import numpy as np
ROOT = pathlib.Path(__file__).resolve().parents[4]; CODE = ROOT / "public/learn-code/ssl-pretext"; sys.path.insert(0, str(CODE))
from ssl_eval import interval
F = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else CODE / "final"; SEEDS = range(1000, 1010); S = [json.loads((F / f"scores-{s}.json").read_text()) for s in SEEDS]
CUES = ("thing", "light", "date"); r4 = lambda v: [round(float(a), 4) for a in v]
kind = lambda name, n: r4(np.mean(s[name][str(n)]) for s in S)
ARMS = ["as scanned", "date covered", "light levelled", "both", "one box", "plain", "plain, covered", "light 0.2", "light 0.1"]
out = {"seeds": list(SEEDS), "boxes": {}, "steps": {}, "colour": {}}
for a in ARMS:
    b = out["boxes"][a] = {"exam": r4(np.mean(s[f"{a}: exam"]["1000"]) for s in S), "exam by turn": r4(np.mean([s[f"{a}: exam"]["1000"] for s in S], 0)), "votes": {c: r4(s[f"{a}: votes"][c] for s in S) for c in CUES}, "alone": {c: r4(s[f"{a}: alone"][c] for s in S) for c in CUES}}
    for n in (5, 20, 100): b[f"kind {n}"] = kind(f"{a}: step 1000", n); b[f"untrained {n}"] = kind(f"{a}: step 0", n)
    if f"{a}: edges" in S[0]:
        for n in (5, 20, 100): b[f"edges {n}"] = kind(f"{a}: edges", n)
        for n in (5, 20): b[f"pixels {n}"] = kind(f"{a}: pixels", n)
for a in ("as scanned", "both"):
    looks = list(S[0][f"{a}: exam"]); out["steps"][a] = {"looks": [int(t) for t in looks], "exam": [r4(np.mean(s[f"{a}: exam"][t]) for s in S) for t in looks], "kind": [kind(f"{a}: step {t}", 20) for t in looks]}
out["last digit"] = {"exam": r4(s["last digit: exam"] for s in S), "kind 20": kind("last digit", 20), "kind 100": kind("last digit", 100)}
for c in ("0", "0.5", "0.9"):
    n = f"colour {c}"; out["colour"][c] = {"exam": r4(s[f"{n}: exam"]["share"] for s in S), "loss": r4(s[f"{n}: exam"]["loss"] for s in S), **{lab: {**{f"kind {k}": kind(n + end, k) for k in (5, 20, 100)}, "pairs": r4(np.mean(s[n + end]["pairs"]) for s in S)} for lab, end in (("trained", ""), ("untrained", ": untrained"), ("edges", ": edges"))}}
L = json.loads((F / "labels-only.json").read_text()); out["labels only"] = {k: {**{q: v[q] for q in ("rate", "copies", "steps")}, "kind": r4(np.mean(v["shares"], 1))} for k, v in L.items()}
out["blank columns"] = {k: [s[k]["blank columns"] for s in S] for k in S[0] if isinstance(S[0][k], dict) and "blank columns" in S[0][k] and max(s[k]["blank columns"] for s in S)}
(CODE / "results.json").write_text(json.dumps(out, indent=1), encoding="utf8", newline="\n")
small = {k: v for k, v in out.items() if k not in ("blank columns", "seeds")}
(ROOT / "src/learn/data/ssl-pretext-results.js").write_text("/* Written by make_results.py from public/learn-code/ssl-pretext/results.json. */\nexport const RESULTS = " + json.dumps(small, separators=(",", ":")) + ";\n", encoding="utf8", newline="\n")
def show(name, v):
    m, lo, hi = interval(np.array(v)); print(f"{name:46}{m:7.3f}  [{lo:.3f}, {hi:.3f}]  {min(v):.3f} to {max(v):.3f}")
for a in ARMS:
    b = out["boxes"][a]
    for k, v in b.items():
        if isinstance(v, dict): print(f"{a} {k}", {c: (round(float(np.mean(x)), 3), min(x), max(x)) for c, x in v.items()})
        elif k == "exam by turn": print(a, k, v)
        else: show(f"{a}: {k}", v)
for k, v in out["last digit"].items(): show(f"last digit: {k}", v)
for c, b in out["colour"].items():
    for k in ("exam", "loss"): show(f"colour {c} {k}", b[k])
    for w in ("trained", "untrained", "edges"):
        for k, v in b[w].items(): show(f"colour {c} {w} {k}", v)
for k, v in out["labels only"].items(): show(f"labels only {k} {v['rate']} {v['copies']} {v['steps']}", v["kind"])
for a, s in out["steps"].items(): print(a, [(t, round(float(np.mean(e)), 3), round(float(np.mean(k)), 3)) for t, e, k in zip(s["looks"], s["exam"], s["kind"])])
B = out["boxes"]; d = lambda x, y: np.array(x) - np.array(y)
print("\n(a)"); [print("  ", a, sum(e >= .99 for e in B[a]["exam"]), "of 10 at .99; thing alone", round(float(np.mean(B[a]["alone"]["thing"])), 3)) for a in ("as scanned", "date covered", "light levelled", "one box", "both")]
print("(b)"); [show(f"  both - {a}, 20 labels", d(B["both"]["kind 20"], B[a]["kind 20"])) for a in ("as scanned", "date covered", "light levelled", "one box")]
C = out["colour"]; print("(c)"); show("  0.9 - 0.5", d(C["0.9"]["trained"]["kind 20"], C["0.5"]["trained"]["kind 20"])); show("  0.5 - 0", d(C["0.5"]["trained"]["kind 20"], C["0"]["trained"]["kind 20"]))
print("others")
for a in ARMS: [show(f"  {a} - untrained, {n}", d(B[a][f"kind {n}"], B[a][f"untrained {n}"])) for n in (5, 20, 100)]
for n in (5, 20, 100): show(f"  edges - network, both, {n}", d(B["both"][f"edges {n}"], B["both"][f"kind {n}"])); show(f"  both - labels only, {n}", d(B["both"][f"kind {n}"], out["labels only"][str(n)]["kind"])); show(f"  plain - plain covered, {n}", d(B["plain"][f"kind {n}"], B["plain, covered"][f"kind {n}"])); show(f"  plain covered - both, {n}", d(B["plain, covered"][f"kind {n}"], B["both"][f"kind {n}"]))
for c in C: show(f"  colour {c} - untrained, 20", d(C[c]["trained"]["kind 20"], C[c]["untrained"]["kind 20"])); show(f"  colour {c} pairs - untrained", d(C[c]["trained"]["pairs"], C[c]["untrained"]["pairs"]))
T = out["steps"]["as scanned"]; i, j = T["looks"].index(100), T["looks"].index(1000); show("  as scanned, step 1000 - 100, 20 labels", d(T["kind"][j], T["kind"][i]))
