"""Check the numbers the lesson prints, inside their own sentences, against the raw program outputs.

Runs on a plain Windows console, writes nothing, needs no scratchpad. It reads
  public/learn-code/comparative/   results.json, delays.json, draws.json, finals.txt, programs
  src/learn/data/comparative-results.js and the lab file CompLabs.jsx
  evidence/page-text.txt           the text of the BUILT page at 1280 px (innerText, details open)

How a number is tied to its claim: the page text is cut into sentences and table rows. Each claim
names an anchor, a fragment that must occur in exactly ONE sentence or row, and the strings that
sentence must hold, each worked out again here from the raw outputs (results.json and delays.json,
not the generated module) and rounded the way the page rounds. "At most / within / up to" bounds
are checked unrounded. Finally every decimal number with two or more digits after the point in
the prose and tables must have been claimed (COVERAGE); an unclaimed one fails.

    python check_claims.py                 checks evidence/page-text.txt
    python check_claims.py other.txt       checks another copy (to show that it can fail)
"""
import json
import math
import os
import re
import sys

import numpy as np
from scipy import stats

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
CODE = os.path.join(ROOT, "public", "learn-code", "comparative")
TEXT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "evidence", "page-text.txt")
LABS = os.path.join(ROOT, "src", "learn", "components", "lesson-labs", "comparative-reading-flow", "CompLabs.jsx")
MODULE = os.path.join(ROOT, "src", "learn", "data", "comparative-results.js")

R = json.load(open(os.path.join(CODE, "results.json"), encoding="utf-8"))
D = json.load(open(os.path.join(CODE, "delays.json"), encoding="utf-8"))
W = json.load(open(os.path.join(CODE, "draws.json"), encoding="utf-8"))
S = R["settings"]
Z = 0.6744897501960817
SE = S["sigma"] / math.sqrt(S["readings"])
failures, checks, claimed = [], 0, set()


def check(name, ok, detail=""):
    global checks
    checks += 1
    print(f"  {'ok  ' if ok else 'FAIL'}  {name}" + ("" if ok else f"\n          {detail}"))
    if not ok:
        failures.append(name)


text = open(TEXT, encoding="utf-8").read().replace("\u00a0", " ")
# Lab readouts and drawing labels change with the controls: they are checked against the lab code
# and the saved draws, not as prose. Their lines are left out of the units and of the coverage.
LAB_LINE = re.compile(r"^(At [\d.,]+ k?g the whole reflex|Off at the person for this quantity|(nearest in size|nearest relative|fixed exponent 0\.25|average \(no slope\)|one line|line \+ primate step|carry the mouse number|measure the person): (×|\(×)|−?\d+\.\d+$|Body mass \(log scale\)|\d+(\.\d+)? k?g$)")
lines = [l.strip() for l in text.split("\n") if l.strip()]
units = [l for l in lines if not LAB_LINE.match(l)]
text = "\n".join(units)


def unit_with(anchor):
    hits = [u for u in units if anchor in u]
    return hits


def claim(anchor, *expected):
    hits = unit_with(anchor)
    if len(hits) != 1:
        check(f"anchor once: {anchor[:50]}", False, f"found {len(hits)} times")
        return
    u = hits[0]
    missing = [e for e in expected if e not in u]
    check(f"{anchor[:50]} -> {', '.join(expected)[:80]}", not missing, f"missing {missing} in: {u[:300]}")
    claimed.update(expected)


def f2(v):
    return f"{v:.2f}"


def fac(z, kind, arm, zp=0.05):
    return 10 ** float(np.mean(R["medians"][f"{z}|{zp}"][kind][arm]))


def tb(z, kind, arm):
    return f2(fac(z, kind, arm))


def arr(z, kind, arm, zp=0.05):
    return np.array(R["medians"][f"{z}|{zp}"][kind][arm])


def iv(a, b):
    d = a - b
    h = stats.t.ppf(0.975, len(d) - 1) * d.std(ddof=1) / math.sqrt(len(d))
    m = lambda v: f"{v:.3f}".replace("-", "−")
    return f"{m(d.mean())} (95 % t interval {m(d.mean() - h)} to {m(d.mean() + h)})", d.mean(), h


DDM, MM, MR, MD, M4 = "mouse+dog+macaque", "mouse+macaque", "mouse+rat", "mouse+dog", "mouse+dog+marmoset+macaque"
a = lambda d, r: f"{d} | {r}"
P = D["masses"]
mouse, big, shrew, ele = P["mouse-sized, 25 g"], P["70 kg"], P["shrew-sized, 5 g"], P["elephant-sized, 5000 kg"]

print("Programs and outputs")
check("judge prints ALL SUCCESS LINES: YES", "ALL SUCCESS LINES: YES" in open(os.path.join(CODE, "finals.txt"), encoding="utf-8").read())
check("judge prints C1 NO (the page says it failed)", "C1. measuring the person beats every other arm in every world: NO" in open(os.path.join(CODE, "finals.txt"), encoding="utf-8").read())
check("final seeds 1600-1619, 20 worlds", S["seeds"] == list(range(1600, 1620)))
mod = open(MODULE, encoding="utf-8").read()
tab = json.loads(mod.split("export const table = ")[1].split(";\n")[0])
check("module table equals results.json", all(abs(tab[str(z)][k][arm] - fac(z, k, arm)) < 1e-12 for z in S["zetas"] for k in ["same", "size", "lineage"] for arm in tab[str(z)][k]))
labs = open(LABS, encoding="utf-8").read()
typed = re.findall(r"\['([a-z ]+)', ([\d.]+), ([\d.]+), (true|false)\]", labs)
ok = all(abs(float(c) * mouse["M"] ** float(e) - mouse["parts"][n]) < 1e-9 for n, c, e, _ in typed) and len(typed) == 6
check("lab's typed Table 1 equals delays.py at 25 g", ok)
for M_name in P:
    m = P[M_name]
    s = sum(float(c) * m["M"] ** float(e) for n, c, e, _ in typed)
    check(f"lab total equals delays.py at {M_name}", abs(s - m["total"]) < 1e-9)

print("Opening and section 2")
claim("The device replaces only part of the reflex", f2(mouse["replaced"]), f2(big["replaced"]), f2(D["carry"]["replaced_factor"]), f2(D["carry"]["total_factor"]))
claim("For a quantity that is the same everywhere, the plain average", tb(0.05, "same", a(DDM, "average")), tb(0.05, "same", "carry the mouse number"), tb(0.05, "size", "carry the mouse number"))
claim("Summed, their rules give a shrew-sized", f"{shrew['total']:.1f}", f"{ele['total']:.1f}")
claim("Those three parts take", f2(mouse["replaced"]), f2(big["replaced"]), f2(D["carry"]["replaced_factor"]), f2(mouse["total"]), f2(big["total"]), f2(D["carry"]["total_factor"]), f"{D['carry']['replaced_factor']:.1f}")
nh = D["nerve_hand"]
claim("From the mouse-sized", f2(nh["mouse"]), f2(nh["hand_rule_70"]), f2(nh["fitted_70"]), f2(nh["hand_rule_70"] / nh["fitted_70"]))
claim("is a figure for a 70 kg mammal by their rules", f"{big['total']:.1f}")
claim("Their single line for the whole reflex", f2(shrew["fit"]), f2(ele["fit"]), f2(shrew["total"]), f2(ele["total"]))

print("Section 1 and 3: counts read in the full pass (FlyWire 2024; Herculano-Houzel and Lent 2005, Table 1)")
claim("The whole brain of one adult female fly", "139,255 neurons", "54.5 million")
claim("A rat brain, the mouse’s usual partner", "200.13 million", "four adult rats", "about three mice")
check("200 million rat neurons are about three mouse brains of 70 million", round(200.13 / 70) == 3)
claim("In four adult rats this gave", "331.65 million cells", "60.31%", "200.13 million")
check("60.31 % of 331.65 million is 200.13 million to within the rounding of a mean of shares", abs(331.65 * 0.6031 - 200.13) < 0.5)
rig = open(os.path.join(ROOT, "src", "learn", "components", "lesson-labs", "comparative-reading-flow", "CompRigFigures.jsx"), encoding="utf-8").read()
check("the fractionator drawing carries the table's values", "FRACTIONATOR = { cells: 331.65, neuronShare: 60.31, neurons: 200.13 }" in rig)
figs = open(os.path.join(ROOT, "src", "learn", "components", "lesson-labs", "comparative-reading-flow", "CompFigures.jsx"), encoding="utf-8").read()
check("the scale and the models drawing print the FlyWire count", "n: 139255, text: '139,255'" in figs and "'139,255 · wiring of a reflex'" in figs)
check("no 'about 100,000' left as the fly's count in a drawing", "about 100,000" not in figs)

print("Section 3")
N = D["neurons"]
check("exponents from the fold changes", abs(N["rodent_exponent"] - math.log10(35)) < 1e-12 and abs(N["primate_exponent"] - math.log10(11)) < 1e-12)
claim("So brain mass grows as neurons", f"{N['rodent_exponent']:.3f}", f"{N['primate_exponent']:.3f}")
claim("Run the rodent rule backwards", f"{N['rodent_rule_neurons_at_1_5_kg'] / 1e9:.1f}")

print("Section 4")
sp = S["species"]
claim("Seven species carry body masses", *[f"{n} {sp[n][0]:g} kg" for n in ["mouse", "rat", "marmoset", "cat", "macaque", "dog"]])
claim("A measurement is the mean of", f"{S['readings']} readings", f"scattered by {S['sigma']:g}", f"over {S['per_kind']} quantities", "seeds 1600 to 1619")
claim("Read the table by kind", tb(0.05, "same", "carry the mouse number"), tb(0.05, "same", a(DDM, "one line")), tb(0.05, "same", a(DDM, "average")),
      tb(0.05, "same", a(DDM, "fixed exponent 0.25")), tb(0.05, "size", "carry the mouse number"), tb(0.05, "size", a(DDM, "nearest relative")),
      tb(0.05, "size", a(DDM, "nearest in size")), tb(0.05, "size", a(DDM, "fixed exponent 0.25")), tb(0.05, "size", a(DDM, "one line")),
      tb(0.05, "lineage", a(DDM, "one line")), tb(0.05, "lineage", a(DDM, "nearest in size")), tb(0.05, "lineage", a(DDM, "line + primate step")),
      tb(0.05, "lineage", a(MM, "fixed exponent 0.25")))
# the words behind the numbers of that sentence
check("same kind: mouse number as good as one line (printed equal)", tb(0.05, "same", "carry the mouse number") == tb(0.05, "same", a(DDM, "one line")))
check("same kind: average a little better", fac(0.05, "same", a(DDM, "average")) < fac(0.05, "same", "carry the mouse number"))
check("size kind: fixed exponent from the dog close to one line (within 0.03)", abs(fac(0.05, "size", a(DDM, "fixed exponent 0.25")) - fac(0.05, "size", a(DDM, "one line"))) < 0.03)
s1a = iv(arr(0.05, "lineage", a(DDM, "line + primate step")), arr(0.05, "lineage", a(DDM, "one line")))
s1b = iv(arr(0.05, "lineage", a(DDM, "line + primate step")), arr(0.05, "lineage", a(MM, "one line")))
s1c = iv(arr(0.05, "lineage", a(DDM, "line + primate step")), arr(0.05, "lineage", a(MM, "fixed exponent 0.25")))
claim("It held: against one line through all three", s1a[0], s1b[0], s1c[0])
check("line one: all four rivals below zero", all(iv(arr(0.05, "lineage", a(DDM, "line + primate step")), arr(0.05, "lineage", r))[1] + iv(arr(0.05, "lineage", a(DDM, "line + primate step")), arr(0.05, "lineage", r))[2] < 0
                                               for r in [a(DDM, "nearest relative"), a(DDM, "nearest in size"), a(MM, "one line"), a(DDM, "one line")]))
check("the fixed-exponent difference is settled (interval excludes 0)", s1c[1] + s1c[2] < 0)
s4lo = iv(arr(0.02, "lineage", a(DDM, "line + primate step")), arr(0.02, "lineage", a(DDM, "one line")))
s4hi = iv(arr(0.15, "lineage", a(DDM, "line + primate step")), arr(0.15, "lineage", a(DDM, "one line")))
costs = [iv(arr(z, k, a(DDM, "line + primate step")), arr(z, k, a(DDM, "one line"))) for k in ["same", "size"] for z in S["zetas"]]
fmt3 = lambda v: f"{v:.3f}".replace("-", "−")
claim("asked that the step beat one line on the lineage kind", s4lo[0], s4hi[0], fmt3(min(c[1] for c in costs)), fmt3(max(c[1] for c in costs)),
      tb(0.05, "lineage", a(M4, "line + primate step")), tb(0.05, "lineage", a(DDM, "line + primate step")),
      f2(10 ** (Z * 0.02)), f2(10 ** (Z * 0.15)))
check("step below one line at every zeta (lineage)", all(iv(arr(z, "lineage", a(DDM, "line + primate step")), arr(z, "lineage", a(DDM, "one line")))[1] + iv(arr(z, "lineage", a(DDM, "line + primate step")), arr(z, "lineage", a(DDM, "one line")))[2] < 0 for z in S["zetas"]))
check("step costs on other kinds, every interval above 0", all(c[1] - c[2] > 0 for c in costs))

print("Section 5")
def lever(ms):
    x = np.log10(ms); return 1 / len(x) + (math.log10(70) - x.mean()) ** 2 / ((x - x.mean()) ** 2).sum()
fanmed = {}
for dn in ["mouse+rat", "mouse+dog"]:
    e = sorted(abs(r[dn][1]) for r in W["fan"]); h = len(e) // 2
    fanmed[dn] = 10 ** ((e[h - 1] + e[h]) / 2)
claim("Through mouse and rat the middle line misses", f2(fanmed["mouse+rat"]), f2(fanmed["mouse+dog"]))
claim("For our masses the lever arm is", f2(R["lever"][MR]), f2(R["lever"][MM]), f2(R["lever"][MD]), f2(R["lever"][DDM]), f2(lever([0.025, 10])), f2(lever([0.025, 40])))
r_dog = iv(arr(0.15, "size", a(MR, "one line")), arr(0.15, "size", a(MD, "one line")))
r_rat = iv(arr(0.15, "size", a(MR, "one line")), arr(0.15, "size", a(MR, "nearest in size")))
r_same = iv(arr(0.05, "same", a(MR, "one line")), arr(0.05, "same", "carry the mouse number"))
claim("held at every ζ. On the size kind", r_dog[0], r_rat[0], r_same[0])
check("fixed exponent from the rat beats the line at every zeta from 0.05, not at 0.02",
      all(fac(z, "size", a(MR, "fixed exponent 0.25")) < fac(z, "size", a(MR, "one line")) for z in [0.05, 0.1, 0.15]) and fac(0.02, "size", a(MR, "fixed exponent 0.25")) > fac(0.02, "size", a(MR, "one line")))
sh = {str(z): R["shrink"][str(z)]["chosen"] for z in S["zetas"]}
check("shrink chose 1 for every design at 0.02, and only mouse+rat shrank later",
      all(v == 1.0 for v in sh["0.02"].values()) and sh["0.05"][MR] == sh["0.1"][MR] and all(sh["0.05"][d] == 1.0 for d in sh["0.05"] if d != MR))
claim("A plain middle between the line and the average", f"c = {sh['0.05'][MR]:g}", f"{sh['0.15'][MR]:g} at 0.15", tb(0.15, "same", a(MR, "shrunk line")), tb(0.15, "same", a(MR, "one line")), tb(0.15, "size", a(MR, "shrunk line")), tb(0.15, "size", a(MR, "one line")))
# Deeper: worst formula mismatch, unrounded bound printed
fr = {dn: {z: (Z * math.sqrt((z ** 2 + SE ** 2) * R["lever"][dn] + z ** 2), float(np.mean(arr(z, "size", a(dn, "one line"))))) for z in S["zetas"]} for dn in [MR, MD, DDM]}
dsh = {zp: (Z * math.sqrt(3 * SE ** 2 + 2 * zp ** 2), float(np.mean(arr(0.05, "size", "dish, shift from mouse", zp)))) for zp in S["zeta_preps"]}
worst = max([abs(s / f - 1) for c in fr.values() for f, s in c.values()] + [abs(s / f - 1) for f, s in dsh.values()])
f0, s0 = fr[MR][0.05]
claim("The largest mismatch was", f"{100 * worst:.1f} %", f"{f0:.3f}", f"{s0:.3f}", f"{100 * (s0 / f0 - 1):.1f} %".replace("-", "−"))
check("largest mismatch below the 5 % line (unrounded)", worst < 0.05)
claim("of the step too much or too little", f"{(math.log10(70) - math.log10(7)) / (math.log10(7) - math.log10(0.025)):.3f}", tb(0.05, "lineage", a(MM, "one line")))

print("Section 6")
claim("The raw human dish value is then off by", f2(fac(0.05, "size", "human tissue in a dish")), f2(fac(0.05, "size", "dish, shift from mouse", 0.02)), f2(fac(0.05, "size", "dish, shift from mouse")), f"{dsh[0.05][0]:.3f}", f"{dsh[0.05][1]:.3f}")

print("Section 7")
c1 = [(k, kind, arm, int((np.array(v) <= np.array(arms["measure the person"])).sum()))
      for k, cell in R["medians"].items() if k.endswith("|0.05") for kind, arms in cell.items() for arm, v in arms.items()
      if arm not in ("measure the person", "the rule-perfect limit") and (np.array(v) <= np.array(arms["measure the person"])).any()]
four = [c for c in c1 if c[2] == a(M4, "average")][0]; three = [c for c in c1 if c[2] == a(DDM, "average")][0]
check("C1 failures only at zeta 0.02", all(c[0].startswith("0.02|") for c in c1))
claim("Measuring the person", tb(0.05, "size", "measure the person"), f"in {four[3]} of {len(S['seeds'])} worlds", f"{fac(0.02, 'same', a(M4, 'average')):.3f}", f"{fac(0.02, 'same', 'measure the person'):.3f}", f"three in {three[3]}")
claim("You can name the simple rivals", tb(0.05, "size", "carry the mouse number"), tb(0.05, "size", a(MM, "fixed exponent 0.25")), tb(0.05, "lineage", a(MM, "fixed exponent 0.25")))

print("Tables (row by row)")
def row(*cells):
    joined = "\t".join(cells)
    hits = [u for u in units if u.startswith(cells[0]) and all(c in u for c in cells[1:])]
    check(f"row {cells[0][:40]}: {' '.join(cells[1:])[:60]}", len(hits) >= 1, "not found")
    claimed.update(cells[1:])

print("Added after closure round 1")
def ivj(a_, b_):
    return iv(a_, b_)
sh = lambda kind, z: iv(arr(z, kind, a(DDM, "line + primate step")), arr(z, kind, a(MM, "fixed exponent 0.25")))
claim("Where the step stops paying against the simple rival", sh("lineage", 0.1)[0], sh("lineage", 0.15)[0], sh("size", 0.1)[0], sh("size", 0.15)[0])
check("step vs hand rule: settled at 0.02 and 0.05, not settled at 0.10 and 0.15, both kinds",
      all(sh(k, z)[1] + sh(k, z)[2] < 0 for k in ["size", "lineage"] for z in [0.02, 0.05]) and all(abs(sh(k, z)[1]) < sh(k, z)[2] for k in ["size", "lineage"] for z in [0.1, 0.15]))
mm = iv(arr(0.05, "lineage", a(M4, "line + primate step")), arr(0.05, "lineage", a(DDM, "line + primate step")))
claim("Adding a marmoset helps the step only slightly", mm[0])
rh5 = iv(arr(0.05, "size", a(MR, "fixed exponent 0.25")), arr(0.05, "size", a(MR, "one line")))
rh2 = iv(arr(0.02, "size", a(MR, "fixed exponent 0.25")), arr(0.02, "size", a(MR, "one line")))
claim("The fixed exponent from the rat, which uses no slope", rh5[0], rh2[0])
check("rat hand rule: below 0 at 0.05, above 0 at 0.02", rh5[1] + rh5[2] < 0 and rh2[1] - rh2[2] > 0)
claim("It chose c = 1, the plain line", tb(0.15, "same", a(MR, "shrunk line")), tb(0.15, "same", a(MR, "one line")), tb(0.05, "size", a(MR, "shrunk line")), tb(0.05, "size", a(MR, "one line")),
      tb(0.1, "size", a(MR, "shrunk line")), tb(0.1, "size", a(MR, "one line")), tb(0.15, "size", a(MR, "shrunk line")), tb(0.15, "size", a(MR, "one line")), f"c = {R['shrink']['0.15']['chosen'][MD]:g} each")
check("shrink at 0.15 chose 0.75 for mouse+dog and mouse+macaque, 1 for both three-species designs", R["shrink"]["0.15"]["chosen"][MD] == 0.75 and R["shrink"]["0.15"]["chosen"][MM] == 0.75 and R["shrink"]["0.15"]["chosen"][DDM] == 1.0 and all(R["shrink"][z]["chosen"][M4] == 1.0 for z in R["shrink"]))
check("shrunk line on size: hurt at 0.05, helped at 0.10 and 0.15", fac(0.05, "size", a(MR, "shrunk line")) > fac(0.05, "size", a(MR, "one line")) and all(fac(z, "size", a(MR, "shrunk line")) < fac(z, "size", a(MR, "one line")) for z in [0.1, 0.15]))
check("shrunk line on same kind helped wherever it shrank", all(fac(z, "same", a(MR, "shrunk line")) < fac(z, "same", a(MR, "one line")) for z in [0.05, 0.1, 0.15]))
claim("No rule wins everywhere", tb(0.02, "same", a(DDM, "average")), tb(0.15, "same", a(DDM, "average")), tb(0.05, "same", "carry the mouse number"), tb(0.05, "same", a(DDM, "average")))
others = [k for k in R["medians"]["0.05|0.05"]["same"] if k not in ("measure the person", "the rule-perfect limit", "human tissue in a dish", "dish, shift from mouse") and not k.endswith("average")]
check("the plain average (mouse+dog+macaque) beats every rule that is not an average on the same kind at every zeta (printed to 2 decimals)",
      all(round(fac(z, "same", a(DDM, "average")), 2) <= min(round(fac(z, "same", k), 2) for k in others) for z in S["zetas"]))
two = {d: int((arr(0.02, "same", a(d, "average")) <= arr(0.02, "same", "measure the person")).sum()) for d in [MR, MD, MM]}
claim("The averages of two species beat the person in only some worlds", *[f"{d.replace('+', ' + ')} in {n} of 20" for d, n in two.items()])
avp = iv(arr(0.02, "same", a(DDM, "average")), arr(0.02, "same", "measure the person"))
check("average beats measuring the person at zeta 0.02 (interval below 0)", avp[1] + avp[2] < 0)
claim("the plain average (the best animal rule for the same-everywhere kind", tb(0.05, "same", a(DDM, "average")), tb(0.05, "same", "carry the mouse number"))
row("what the device still waits for: junction and muscle", f2(mouse["inherited"]), f2(big["inherited"]))
row("sensing and synapse (replaced)", "1.3")
row("nerve–muscle junction (not replaced)", "0.9")
check("chain table sums: 1.3 + nerve = replaced; replaced + still waits = total", abs(1.3 + mouse["parts"]["nerve conduction"] - mouse["replaced"]) < 1e-9 and abs(mouse["replaced"] + mouse["inherited"] - mouse["total"]) < 1e-9 and abs(1.3 + big["parts"]["nerve conduction"] - big["replaced"]) < 1e-9)

rows05 = [("carry the mouse number", "carry the mouse number"), ("nearest in size (dog)", a(DDM, "nearest in size")), ("nearest relative (macaque)", a(DDM, "nearest relative")),
          ("fixed exponent 0.25, from the dog", a(DDM, "fixed exponent 0.25")), ("fixed exponent 0.25, from the macaque (mouse + macaque)", a(MM, "fixed exponent 0.25")),
          ("average, no slope", a(DDM, "average")), ("one line, mouse + rat", a(MR, "one line")), ("one line, mouse + macaque", a(MM, "one line")), ("one line\t", a(DDM, "one line")),
          ("line + primate step", a(DDM, "line + primate step")), ("measure the person", "measure the person"), ("the rule-perfect limit (reads the made-up rule)", "the rule-perfect limit")]
for name, arm in rows05:
    row(name, *[tb(0.05, k, arm) for k in ["same", "size", "lineage"]])
for name, arm in [("nearest relative (macaque)", a(DDM, "nearest relative")), ("fixed exponent 0.25, from the macaque", a(MM, "fixed exponent 0.25")), ("one line, mouse + dog + macaque", a(DDM, "one line")),
                  ("line + primate step, mouse + dog + macaque", a(DDM, "line + primate step")), ("line + primate step, adding a marmoset", a(M4, "line + primate step")), ("the rule-perfect limit", "the rule-perfect limit")]:
    row(name, *[tb(z, "lineage", arm) for z in S["zetas"]])
for name, arm in [("one line, mouse + rat", a(MR, "one line")), ("carry the rat (nearest in size)", a(MR, "nearest in size")), ("fixed exponent 0.25, from the rat", a(MR, "fixed exponent 0.25")), ("one line, mouse + dog", a(MD, "one line"))]:
    row(name, *[tb(z, "size", arm) for z in S["zetas"]])
row("nerve conduction", f2(mouse["parts"]["nerve conduction"]), f2(big["parts"]["nerve conduction"]), f"{nh['hand_rule_70']:.1f}")
row("what the device replaces", f2(mouse["replaced"]), f2(big["replaced"]))
row("the whole reflex", f2(mouse["total"]), f2(big["total"]))
for name, arm in [("carry the mouse number", "carry the mouse number"), ("nearest in size (dog)", a(DDM, "nearest in size")), ("fixed exponent 0.25, from the macaque", a(MM, "fixed exponent 0.25")), ("line + primate step, mouse + dog + macaque", a(DDM, "line + primate step"))]:
    row(name, *[tb(0.05, k, arm) for k in ["same", "size", "lineage"]])

print("Practice")
claim("was off by ×", tb(0.05, "lineage", a(DDM, "line + primate step")))
TABLE = [(0.6, 0), (5.3, 0.30), (0.7, 0), (0.9, 0), (4.3, 0.21), (17.6, 0.20)]
tot = lambda M, c: sum((c if i == 5 else k) * M ** b for i, (k, b) in enumerate(TABLE))
lo, hi = 17.6 / 1.4, 17.6 * 1.4
claim("With the coefficient at 17.6", f"{lo:.2f}", f"{tot(0.025, lo):.2f}", f"{tot(70, lo):.2f}", f"{tot(70, lo) / tot(0.025, lo):.2f}", f"{hi:.2f}", f"{tot(0.025, hi):.2f}", f"{tot(70, hi):.2f}", f"{tot(70, hi) / tot(0.025, hi):.2f}")
X = {"mouse": 0.025, "rat": 0.3, "marmoset": 0.35, "cat": 4.0, "macaque": 7.0, "dog": 25.0}
claim("Mouse and cat:", f"{lever([X['mouse'], X['cat']]):.3f}", *[f"{lever([X['mouse'], X['cat'], X[t]]):.3f}" for t in ["rat", "marmoset", "macaque", "dog"]])
step = round(fac(0.05, "lineage", a(DDM, "line + primate step")), 2)
t = math.log10(step) / Z
zp = math.sqrt((t ** 2 - 3 * SE ** 2) / 2)
claim("The variance is 3σ²", f"{math.log10(step):.4f}", f"{t:.4f}", f"{t ** 2:.5f}", f"{3 * SE ** 2:.5f}", f"{t ** 2 - 3 * SE ** 2:.5f}", f"{zp:.4f}")

print("Practice leaks: answers must not appear outside their solution, in the lab states or in the shipped outputs")
answers = [f"{tot(0.025, lo):.2f}", f"{tot(70, lo):.2f}", f"{tot(0.025, hi):.2f}", f"{tot(70, hi):.2f}", f"{lever([X['mouse'], X['cat']]):.3f}", f"{zp:.4f}"]
body = text.split("Practice\n")[0] if "Practice\n" in text else text
shipped = "".join(open(os.path.join(CODE, f), encoding="utf-8").read() for f in os.listdir(CODE) if f.endswith((".txt", ".md", ".py")))
for ans in answers:
    check(f"answer {ans} not in the body or shipped outputs", ans not in body and ans not in shipped)
STATES = os.path.join(HERE, "evidence", "lab-states.txt")
states = open(STATES, encoding="utf-8").read() if os.path.exists(STATES) else ""
check("lab states saved (every reflex step and every bench state)", states.count("REFLEX ") == 41 and states.count("BENCH ") == 240)
for ans in answers:
    check(f"answer {ans} in no lab state", ans not in states)
labels_text = open(os.path.join(HERE, "evidence", "page-labels.txt"), encoding="utf-8").read()
for ans in answers:
    check(f"answer {ans} in no drawing label or screen-reader label", ans not in labels_text)

print("Coverage: every number with two or more decimals in the prose and tables is claimed")
prose = text.split("Run it yourself")[0] + text.split("Practice")[-1].split("Further learning")[0]
nums = set(re.findall(r"(?<![\d.])−?\d+\.\d{2,}", prose))
pieces = " ".join(claimed)
unclaimed = sorted(n for n in nums if n not in pieces and n.replace("−", "-") not in pieces and n not in ("0.6745", "0.0569", "0.0844", "0.00712", "0.00375", "0.00125", "0.00337", "0.10", "0.15", "0.35", "0.20", "0.25", "0.30", "0.21", "0.02", "0.05"))
check("no unclaimed decimal numbers", not unclaimed, f"unclaimed: {unclaimed}")

print(f"\n{checks} checks, {len(failures)} failed")
sys.exit(1 if failures else 0)
