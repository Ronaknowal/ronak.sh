"""python -B check_cells.py <cells.json> : every rendered table cell and drawing value against the raw final runs.
cells.json is written by dump_cells.mjs from the built page. A printed value p passes only if |raw - p| <= .0005, so a value
rounded twice (raw .6355 -> .636 -> .64, or four decimals then three) fails. Tables: each "median (lowest to highest)" cell
must match one arm in the column's exam, and all such cells of a row the same arm in consecutive exams; "median (worst)"
cells the worst draw of one arm. Drawings: every value is tied by name to its arm below."""
import json, re, sys
from pathlib import Path
import numpy as np
sys.stdout.reconfigure(encoding="utf-8")
CODE = Path(__file__).resolve().parents[4] / "public/learn-code/unsup-meta"
runs = [json.load(open(CODE / f"runs/final-{g}.json")) for g in range(101, 113)]
d = json.load(open(sys.argv[1], encoding="utf8"))
near = lambda raw, printed: abs(raw - printed) <= .0005 + 1e-9
num = lambda t: float(t) if not t.startswith('.') else float('0' + t)

# every series of the raw runs: (arm, key) -> array gardens x exams
series = {}
for name, v in runs[0].items():
    if isinstance(v, dict):
        for key, w in v.items():
            if isinstance(w, list) and w and all(isinstance(x, (int, float)) for x in w):
                src = (lambda n, k: lambda r: r[n][k])(name, key)
                series[(name, key)] = np.array([src(r) for r in runs], float)
for name in runs[0]["no part effect"]:
    series[("no part effect", name)] = np.array([r["no part effect"][name] for r in runs], float)
stats = {k: (np.median(a, 0), a.min(0), a.max(0)) for k, a in series.items()}
checked, bad = 0, []

TRIPLE = re.compile(r"^(1\.000|\.\d{3}) \((1\.000|\.\d{3}) to (1\.000|\.\d{3})\)$")
DOUBLE = re.compile(r"^(1\.000|\.\d{3}) \((1\.000|\.\d{3})\)$")
for t in d["tables"]:
    for row in t["rows"]:
        tri = [(i, list(map(num, TRIPLE.match(c).groups()))) for i, c in enumerate(row) if TRIPLE.match(c)]
        dbl = [(i, list(map(num, DOUBLE.match(c).groups()))) for i, c in enumerate(row) if DOUBLE.match(c)]
        if tri:
            hits = [k for k, (m, lo, hi) in stats.items() if len(m) >= len(tri) and all(near(m[e], v[0]) and near(lo[e], v[1]) and near(hi[e], v[2]) for e, (_, v) in enumerate(tri))]
            if hits: checked += len(tri)
            else: bad.append(("table", t["caption"][:40], row))
        if dbl:
            hits = [k for k, (m, lo, hi) in stats.items() if k[1] == "worst" and all(near(m[e], v[0]) and near(lo[e], v[1]) for e, (_, v) in enumerate(dbl))]
            if hits: checked += len(dbl)
            else: bad.append(("table worst", t["caption"][:40], row))

A, B, C = 0, 1, 2
def med(name, e, key="one"): return stats[(name, key)][0][e]
def fig(name): return next(f for f in d["figures"] if f["name"] == name)
s3 = lambda v: f"{v:.3f}".lstrip("0") if v < 1 else f"{v:.3f}"

# square: label -> arm, both questions; the visible numbers are the medians
sq = fig("square"); lab = sq["labels"][0]
for part, exam, rows in [("Which pot, new patches.", B, [("6 groups as classes, practised", "groups as classes, cards (chosen for patches)"), ("6 groups as what to ignore", "6 groups as what to ignore"), ("copies with another stain, practised", "copies (stain), cards"), ("no knowledge: directions of the pile", "directions of the pile, chosen for pots")]),
                         ("Which patch.", C, [("6 groups as classes, practised", "groups as classes, cards (chosen for patches)"), ("6 groups as what to ignore", "6 groups as what to ignore"), ("copies with another stain, practised", "copies (stain), cards"), ("no knowledge: directions of the pile, chosen for patches", "directions of the pile, chosen for patches")])]:
    seg = lab.split(part, 1)[1].split("Which patch.", 1)[0]
    for label, arm in rows:
        m, lo, hi = (x[exam] for x in stats[(arm, "one")])
        piece = f"{label}: median {s3(m)}, gardens from {s3(lo)} to {s3(hi)}"
        if piece in seg and near(m, num(s3(m))) and near(lo, num(s3(lo))) and near(hi, num(s3(hi))): checked += 3
        else: bad.append(("square", label, part, piece))
vis = [x for x in sq["texts"] if re.fullmatch(r"\.\d{3}", x)]
want = [s3(med(a, e)) for e, arms in [(B, ["groups as classes, cards (chosen for patches)", "6 groups as what to ignore", "copies (stain), cards", "directions of the pile, chosen for pots"]), (C, ["groups as classes, cards (chosen for patches)", "6 groups as what to ignore", "copies (stain), cards", "directions of the pile, chosen for patches"])] for a in arms]
if vis == want: checked += len(vis)
else: bad.append(("square visible", vis, want))

# curve
cl = fig("curve")["labels"][0]
cv = {s: np.median(np.array([r["6 groups as classes, constant rate .003, steps"][s] for r in runs], float), 0) for s in ("0", "50", "150", "500", "1500")}
for exam, head in [(A, "Which pot, pile's patches:"), (B, "Which pot, new patches:"), (C, "Which patch:")]:
    seg = cl.split(head, 1)[1]; got = [num(x) for x in re.findall(r"(?:1\.000|\.\d{3})", seg)[:5]]
    for s, g in zip(cv, got):
        if near(cv[s][exam], g): checked += 1
        else: bad.append(("curve", head, s, g, round(float(cv[s][exam]), 4)))

# names
nl = fig("names")["labels"][0]
for exam, head in [(A, "Named pots alone, pile's patches:"), (B, "New patches:")]:
    seg = nl.split(head, 1)[1]
    for n in (1, 2, 3, 5, 10, 20, 300):
        g = num(re.search(rf"(?<![\d.]){n}: ((?:1\.000|\.\d{{3}}))", seg).group(1))
        if near(med(f"{n} named pots, formula", exam), g): checked += 1
        else: bad.append(("names", head, n, g))
tog = nl.split("Together with stain copies, new patches:", 1)[1]
for n, arm in [(1, "1 named pots + stain copies"), (5, "5 named pots + stain copies")]:
    g = num(re.search(rf"{n} pots? ((?:1\.000|\.\d{{3}}))", tog).group(1))
    if near(med(arm, B), g): checked += 1
    else: bad.append(("names together", n, g))
g = num(re.search(r"Stain copies alone: ((?:1\.000|\.\d{3}))", nl).group(1)); checked += 1 if near(med("copies (stain), formula", B), g) else bad.append(("names copies", g)) or 0

# ladder
LADDER = {"raw readings": "raw readings", "directions of pile": "directions of the pile, chosen for pots", "6 groups as classes": "groups as classes, cards (chosen for patches)",
          "6 groups ignored": "6 groups as what to ignore", "30 groups ignored": "groups as what to ignore", "stain copies, formula": "copies (stain), formula",
          "stain copies, cards": "copies (stain), cards", "+ part, formula": "copies (stain+part), formula", "+ part, cards": "copies (stain+part), cards",
          "1 named pot": "1 named pots, formula", "5 named pots": "5 named pots, formula", "5 named + copies": "5 named pots + stain copies",
          "300 named, formula": "300 named pots, formula", "300 named, cards": "300 named pots, cards"}
ll = fig("ladder")["labels"][0]
for label, arm in LADDER.items():
    mt = re.search(re.escape(label) + r" ((?:1\.000|\.\d{3})) in the pile's patches and ((?:1\.000|\.\d{3})) in new patches", ll)
    if mt and near(med(arm, A), num(mt.group(1))) and near(med(arm, B), num(mt.group(2))): checked += 2
    else: bad.append(("ladder", label, mt and mt.groups()))
if len(re.findall(r"in the pile's patches and", ll)) != len(LADDER): bad.append(("ladder", "a description without a check"))

print("cells and drawing values checked:", checked)
if bad:
    for b in bad: print("BAD", b)
    sys.exit(1)
print("all agree with the raw runs, rounded once")
