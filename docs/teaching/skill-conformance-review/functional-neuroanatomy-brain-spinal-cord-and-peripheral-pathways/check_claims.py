"""Check every number the lesson prints, inside its own sentence, against the raw results.

Runs on a plain Windows console, writes nothing anywhere, and needs no scratchpad.  It reads
  public/learn-code/neuroanatomy/   programs, results.json (raw scores), finals.txt
  src/learn/data/neuroanat-*.js     the two data modules the page imports
  src/learn/data/topics/neuroanatomy.jsx and the reading-flow labs
  evidence/page-text.txt            the text of the BUILT page, saved by check_page.mjs
                                    (innerText with code blocks, drawings and KaTeX source hidden;
                                    a dump that includes the programs' text fails the word checks)

How it ties a number to its claim.  The page text is cut into sentences (prose) and rows
(tables).  Every claim names an anchor, a fragment that must occur in exactly ONE sentence, and
the numbers that sentence must hold, each worked out again here from results.json, the programs
or the data modules and rounded the way the page rounds.  Direction words travel with their
number ("0.3 points behind at 2 ms" is one token; "behind" comes from the sign of the raw
difference).  Table rows are compared cell by cell.  Every "at most / under / about / never below"
is checked against the UNROUNDED value, and its check is tied to its sentence too.  Finally every
number in every sentence and row must have been claimed by some check (headings, section numbers,
years and lab readouts excepted, see COVERAGE); an unclaimed number fails.

    python check_claims.py                  checks evidence/page-text.txt
    python check_claims.py other-text.txt   checks another copy (to show that it can fail)

Exit code 0 if every claim holds.
"""
import io
import json
import math
import os
import re
import subprocess
import sys
from decimal import Decimal, ROUND_HALF_UP
from statistics import NormalDist

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
CODE = os.path.join(ROOT, "public", "learn-code", "neuroanatomy")
PAGE = os.path.join(ROOT, "src", "learn", "data", "topics", "neuroanatomy.jsx")
MODULE = os.path.join(ROOT, "src", "learn", "data", "neuroanat-results.js")
LADDER_JS = os.path.join(ROOT, "src", "learn", "data", "neuroanat-ladder.js")
LABS = os.path.join(ROOT, "src", "learn", "components", "lesson-labs", "neuroanat-reading-flow", "NanatLabs.jsx")
TEXT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "evidence", "page-text.txt")
LABELS = os.path.join(HERE, "evidence", "page-labels.txt")
ENV = {**os.environ, "OMP_NUM_THREADS": "1", "PYTHONDONTWRITEBYTECODE": "1"}

failures, checks = [], 0


def check(name, ok, detail=""):
    global checks
    checks += 1
    if not ok:
        print(f"  FAIL  {name}" + (f"\n          {detail}" if detail else ""))
        failures.append(name)
    else:
        print(f"  ok    {name}")


def read(path):
    return io.open(path, encoding="utf-8").read()


def run(args, cwd=CODE):
    out = subprocess.run([sys.executable] + args, capture_output=True, text=True, encoding="utf-8", env=ENV, cwd=cwd)
    if out.returncode != 0:
        print(out.stderr)
        sys.exit(f"{args} did not run")
    return out.stdout


R = json.load(open(os.path.join(CODE, "results.json"), encoding="utf-8"))
page = read(TEXT).replace("\u00a0", " ").replace("\r\n", "\n")
labels = read(LABELS)
src = read(PAGE)
mean = lambda v: sum(v) / len(v)


def fx(value, digits=1):
    """Rounds as JavaScript's toFixed does: the exact binary value, halves upwards."""
    q = Decimal(value).quantize(Decimal(1).scaleb(-digits), rounding=ROUND_HALF_UP)
    return f"{q:.{digits}f}"


pct = lambda v, d=1: fx(100 * v, d)
pts = lambda v, d=1: ("−" if v < 0 else "") + fx(abs(100 * v), d)          # the page's pts()
sgn = lambda v, d=1: ("−" if v < 0 else "+") + fx(abs(100 * v), d)         # the page's signedPts()
up1 = lambda v: f"{math.ceil(v * 10 - 1e-9) / 10:.1f}"                     # the page's up1()
up2 = lambda v: f"{math.ceil(v * 100 - 1e-9) / 100:.2f}"                   # the page's up2()
ahead = lambda v: "ahead" if v > 0 else "behind"
T2 = 4.302653
half = lambda v: T2 * math.sqrt(sum((x - mean(v)) ** 2 for x in v) / (len(v) - 1)) / math.sqrt(len(v))
leg = lambda key, arm: mean([c[arm][0] for c in R["leg"][key]])
legseeds = lambda key, arm: [c[arm][0] for c in R["leg"][key]]
tot = lambda key, arm, col: mean([s[arm][col] for s in R["total"][key]["arms"]])
totseeds = lambda key, arm, col: [s[arm][col] for s in R["total"][key]["arms"]]
rib = lambda key, arm: mean([c[arm] for c in R["ribbon"][key]])
curve = lambda s: R["curve"][f"{s:g}"]["one_map_pick"][0] - R["curve"][f"{s:g}"]["four_raw"][0]
lg = lambda k, a: mean([c[a][0] for c in R["legLog"][k]])
s2 = lambda d, s: mean([x[d][s] for x in R["sites2"]])

# ------------------------------------------------------------------ sentences and rows
COVERAGE = """Not claimed on purpose: headings ("1. A ruler as a clock"), section and rule numbers, table
numbers of a paper, years and dates of the references, the "95% t interval" and "90th-percentile"
names, the names of spinal nerves (C5, T1), lines of 16 characters or fewer (lab control values and KaTeX residue of the equations), and
the lab readouts, whose numbers change with the controls and are checked against the data modules
by the lab scan further down."""
STRUCTURAL = [r"^\d+\. ", r"\b[Ss]ections? \d+(?: to \d+)?(?: and \d+)?", r"\b[Rr]ules? \d+", r"\bTable \d+", r"\(\d{4}\)",
              r"\d+ December \d{4}", r"\d+\(\d+\):\d+", r"\b\d+:\d{5,}", r"\b\d{1,3}:\d{3,}\b", r"\b90th\b", r"\b95% t interval", r"\bseventh\b",
              r"\bC[5-8]\b|\bT1\b",  # names of spinal nerves (C5 to T1), not quantities
              r"\[source: [^\]]*\]", r"\[ours, from the formulas of [^\]]*\]"]  # a source named at its claim: author and year
LAB_READOUTS = ("The three timed legs are", "A catch at ", "That leaves ", "Height and age move only",
                "One reading where the map says is right in", "The single reading leads the four raw readings by 2",
                "The four raw readings lead the single", "The single reading and the four raw readings are level",
                "Two readings are ", "Two readings and one are level", "Highest here:", "Means of three seeds of",
                "The best single depth is", "Half the reading at the site:", "Half the reading pulled towards")
units, kinds = [], []
for line in page.split("\n"):
    line = line.strip()
    if not line:
        continue
    if "\t" in line:
        units.append(line), kinds.append("row")
        continue
    for s in re.split(r"(?<=[.!?])\s+|(?<=[.!?][”’)])\s+", line):
        if s:
            units.append(s), kinds.append("short" if len(s) <= 16 else "sentence")
readout = [any(u.startswith(p) for p in LAB_READOUTS) for u in units]
covered = [[] for _ in units]
NUM = re.compile(r"[−+]?\d+(?:,\d{3})*(?:\.\d+)?")


def tok_re(t):
    pre = r"(?<![\d.,])" if t[0].isdigit() or t[0] in "−+" else ""
    post = r"(?![\d]|[.,]\d)" if t[-1].isdigit() else ""
    return pre + re.escape(t) + post


def find_one(anchor, kind=None):
    hits = [i for i, u in enumerate(units) if anchor in u and not readout[i] and (kind is None or kinds[i] == kind)]
    if len(hits) != 1:
        check(f"anchor found in exactly one sentence: “{anchor}”", False, f"{len(hits)} sentences: " + " | ".join(units[i][:90] for i in hits[:3]))
        return None
    return hits[0]


def claim(anchor, *tokens, bounds=(), literal=()):
    """Every token (computed) and literal (a fixed setting or a given of a task) must stand in the
    one sentence that holds `anchor`; every bound (name, ok) is reported under that sentence."""
    i = find_one(anchor)
    if i is None:
        return
    s = units[i]
    for t, lit in [(t, False) for t in tokens] + [(t, True) for t in literal]:
        spans = [m.span() for m in re.finditer(tok_re(t), s)]
        check(f"[{anchor[:38]}…] {'(setting) ' if lit else ''}“{t}”", bool(spans), "sentence: " + s[:240])
        covered[i] += spans
    for name, ok in bounds:
        check(f"[{anchor[:38]}…] bound: {name}", bool(ok))


def table(caption, header, rows):
    """The table whose caption holds `caption`: its header and every row, cell by cell."""
    i = find_one(caption)
    if i is None:
        return
    j = i + 1
    block = []
    while j < len(units) and kinds[j] == "row":
        block.append(j)
        j += 1
    if header is not None:
        got = units[block[0]].split("\t") if block else []
        check(f"table “{caption[:40]}…”: header", got == header, f"{got}")
        covered[block[0]].append((0, len(units[block[0]])))
    body = block[1:] if header is not None else block
    check(f"table “{caption[:40]}…”: {len(rows)} rows", len(body) == len(rows), f"{len(body)} rows on the page")
    for want in rows:
        hit = [k for k in body if units[k].split("\t")[0] == want[0]]
        got = units[hit[0]].split("\t") if hit else None
        check(f"table “{caption[:30]}…”, row “{want[0]}”: {' | '.join(want[1:])}", got == want, f"page: {got}")
        if hit and got == want:
            covered[hit[0]].append((0, len(units[hit[0]])))


def cell(row_start, col, *tokens):
    """Tokens inside one cell of the row that starts with `row_start`."""
    hit = [k for k, u in enumerate(units) if kinds[k] == "row" and u.split("\t")[0] == row_start]
    if len(hit) != 1:
        check(f"row “{row_start}” found once", False, f"{len(hit)}")
        return
    k = hit[0]
    cells = units[k].split("\t")
    offset = sum(len(c) + 1 for c in cells[:col])
    for t in tokens:
        spans = [(a + offset, b + offset) for a, b in (m.span() for m in re.finditer(tok_re(t), cells[col]))]
        check(f"[row “{row_start[:30]}”, column {col + 1}] “{t}”", bool(spans), cells[col][:200])
        covered[k] += spans
    if col == 0:
        covered[k].append((0, len(cells[0])))


# ------------------------------------------------------------ sources read again on 29 December 2026
# The values as the papers print them (Begovic et al. 2014, Table 3; Fischl & Dale 2000, Table 1 and Results;
# Gasser 1945, p. 37; Dziadkowiak et al. 2020, its table of evoked potentials).  The data module must hold
# exactly these, and the ribbon program must use them.
SRC = {"begovic": dict(emgForce=49.73, emgForceSd=6.99, emgUs=19.21, emgUsSd=6.79, usForce=30.52, usForceSd=8.85,
                       emgMmg=20.5, emgMmgSd=4.73, mmgForce=28.63, mmgForceSd=6.31, people=14, knee=30, cited=(8.5, 125)),
       "fischl": dict(mean=2.5, sd=0.7, gyri=2.7, gyriSd=0.3, sulci=2.2, sulciSd=0.3, within=(1, 4.5), subjects=30),
       "hursh": dict(slope=6, range=(8, 117)), "dz20": dict(cortex=19.26, cortexSd=1.09, controls=35)}
lj = read(LADDER_JS)
def js_obj(name):
    body = re.search(r"export const " + name + r" = \{(.*?)\};", lj, re.S).group(1)
    out = {}
    for k, v in re.findall(r"(\w+): (\[[^\]]*\]|[-\d.]+)", body):
        out[k] = tuple(float(x) for x in v.strip("[]").split(",")) if v.startswith("[") else float(v)
    return out
for name, key in (("muscleDelay", "begovic"), ("cortex", "fischl"), ("hursh", "hursh"), ("wayInAgain", "dz20")):
    got = js_obj(name)
    check(f"neuroanat-ladder.js {name} holds exactly the source's values", all(got.get(k) == (tuple(float(x) for x in v) if isinstance(v, tuple) else float(v)) for k, v in SRC[key].items()), str(got))
B, FD = SRC["begovic"], SRC["fischl"]
check("Begovic Table 3: the ultrasound components add to the whole delay (19.21 + 30.52 = 49.73)", abs(B["emgUs"] + B["usForce"] - B["emgForce"]) < 1e-9)

# ------------------------------------------------------------ files are what the programs print
print("\nShipped files against the programs")
check("neuroanat-results.js is what make_results.py builds from results.json",
      run([os.path.join(HERE, "make_results.py"), "--print"], cwd=HERE).replace("\r\n", "\n") == read(MODULE).replace("\r\n", "\n"))
lad = run(["ladder.py"])
check("ladder.stdout.txt is what ladder.py prints", lad.replace("\r\n", "\n") == read(os.path.join(CODE, "ladder.stdout.txt")).replace("\r\n", "\n"))
fin = read(os.path.join(CODE, "finals.txt")).replace("\r\n", "\n")
block = fin[fin.index("SUCCESS LINES"):fin.index("  ALL: YES") + len("  ALL: YES")]
check("the rules shown on the page are the ones in finals.txt", block in src.replace("\r\n", "\n"))
check("finals.txt: all six rules YES", "ALL: YES" in fin and "NO" not in re.sub(r"[A-Za-z]NO|NO[a-z]", "", block))
sys.path.insert(0, CODE)
sys.dont_write_bytecode = True
import which_leg, total, ribbon  # noqa: E402
c = which_leg.cell(100, 10.0, 60.0, 2.0)
check("which_leg.py gives the saved main cell of seed 100 again", all(abs(c[a][0] - R["leg"]["10|60|2|0"][0][a][0]) < 1e-12 for a in which_leg.ARMS))
c = total.cell(100, 100.0, 1.25)[0]
check("total.py gives the saved main setting of seed 100 again", all(abs(c[a][2] - R["total"]["100|1.25"]["arms"][0][a][2]) < 1e-9 for a in total.ARMS))
c = ribbon.row(100, 0.31, 0.0)
check("ribbon.py gives the saved row of seed 100 again", abs(c["half_reading"] - R["ribbon"]["0.31|0"][0]["half_reading"]) < 1e-12)
check("ribbon.py uses Fischl & Dale's values: mean, spread, the 1 to 4.5 mm bounds, and the gyral and sulcal sites",
      (ribbon.MEAN, ribbon.SD, ribbon.LO, ribbon.HI) == (FD["mean"], FD["sd"], FD["within"][0], FD["within"][1])
      and ribbon.SITES == {"thick": (FD["gyri"], FD["gyriSd"]), "thin": (FD["sulci"], FD["sulciSd"])})
check("the final run used seeds 100, 101, 102 and the stated sizes", R["seeds"] == [100, 101, 102] and R["cases"] == 4000 and R["sites"] == 200000 and R["big"] == 400000)

js = read(LADDER_JS)
for name, row in (("hand roots to muscle", which_leg.PM), ("hand cortex to roots", which_leg.CM)):
    check(f"coefficients of {name} are the same in the data module and the programs",
          all(re.search(rf"(?<![\d.]){re.escape(f'{v:g}')}(?![\d])", js) or v == 0 for v in row))
for needle in ("plexus: 9.77", "cord: 13.14", "cortex: 19.27", "cortexSd: 1.08", "controls: 50", "6.217, 0.682, 0.072, 0.024, 1.115",
               "7.748, 0.390, 0.102, 0.037, 1.905", "0.206, 0.000, 0.067, 0.027, 1.278", "7.363, 0.358, 0.036, 0.011, 1.598", "9.80665",
               "people = 587, heightRange = [145, 197], ageRange = [18, 87]", "height: 170, age: 30", "exampleMm: 175"):
    check(f"data module holds {needle}", needle in js)

# ------------------------------------------------------------ the arithmetic the page prints
g = 9.80665
fall_ms = lambda mm: math.sqrt(2 * mm / 1000 / g) * 1000
fall_mm = lambda ms: 0.5 * g * (ms / 1000) ** 2 * 1000
ex = fall_ms(175)
cm = 4.707 + 0.009 * 170 - 0.005 * 30
pm = 2.145 + 0.059 * 170 + 0.028 * 30
whole = 6.217 + 0.072 * 170 + 0.024 * 30
three = 19.27 + cm + pm
rest = ex - three
speed = g * ex / 1000
slope, fslope = 0.059 + 0.009, 0.067 + 0.036
catch_sd = math.hypot(total.DAY_SD, total.READ_SD)
need = lambda d: math.ceil(2 * (1.959964 + 0.841621) ** 2 * catch_sd ** 2 / d ** 2)
tol_t = 1.115 / 0.072 * 10
tol_r = ribbon.MEAN / 6
for printed in (f"175 mm  ->   {ex:.1f} ms", f"three legs together          {three:6.2f} ms", f"= {rest:.1f} ms", f"{speed:.3f} mm per ms",
                "hand: 0.068 ms per cm", "foot: 0.103 ms per cm", "body: 147 mm of height", "ratio 79", "= 7.9 cm of body height",
                "6.8 microseconds per mm of BODY HEIGHT", "20.0 to 14.3 microseconds", "= 155 mm of body height", "may be off by 0.417 mm",
                "to see  5 ms: 205 catches", "to see 10 ms: 52 catches", "to see 20 ms: 13 catches", "one catch SD 18 ms"):
    check(f"ladder.py prints “{printed.strip()}”", printed in lad)

M, WIDE, NARROW, S = "10|60|2|0", "10|120|2|0", "10|30|2|0", "100|1.25"
f = lambda key, arm: pct(leg(key, arm))
err = lambda k, a: fx(tot(k, a, 2))
no_shift = [k for k in R["leg"] if k.endswith("|0")]
blend = [c["one_map_pick"][0] - c["four_blended"][0] for k in no_shift for c in R["leg"][k]]
dead = [s["catch_to_avg"][col] - s["average"][col] for v in R["total"].values() for s in v["arms"] for col in (0, 1)]
gap = [abs(s["catch_to_map"][col] - s["catch_to_avg"][col]) for v in R["total"].values() for s in v["arms"] for col in (0, 1)]
gap_ms = max(abs(s["catch_to_map"][2] - s["catch_to_avg"][2]) for v in R["total"].values() for s in v["arms"])
low = ["60|1.1", "100|1.1", "150|1.1"]
elsewhere = [k for k in R["total"] if k not in low]
table_two = [leg(f"10|60|2|{s}", "two") for s in (-3, 0, 1, 2, 3, 6)]
curve_two = [c["two"][0] for c in R["curve"].values()]
dm = [s["catch_to_map"][0] - s["catch_to_avg"][0] for s in R["total"][S]["arms"]]
d9 = [s["catch_to_map"][1] - s["catch_to_avg"][1] for s in R["total"][S]["arms"]]
de = [s["catch_to_map"][2] - s["catch_to_avg"][2] for s in R["total"][S]["arms"]]
pb = [c["one_map_pick"][0] - c["four_blended"][0] for c in R["leg"][M]]
pr = [c["one_map_pick"][0] - c["four_raw"][0] for c in R["leg"][M]]
prand = lambda k: [c["one_map_pick"][0] - c["one_random"][0] for c in R["leg"][k]]
dr = [c["half_reading"] - c["best_fixed"] for c in R["ribbon"]["0.31|0"]]
rd = lambda k, a: rib(k, a) - rib(k, "best_fixed")
sd_legs = (1.08, 0.873, 0.954)

print("\nOpening")
claim("If it reads ", f"{175} mm", f"{ex:.1f} ms")
claim("nobody tried the eyes-shut catch", "175 mm")
claim("In our simulation that pulled catch is off by", f"off by {err(S, 'catch_to_avg')} ms on average", f"the map by {err(S, 'map')} ms",
      f"average time” by {err(S, 'average')} ms", bounds=[("the map is no better than the average (same to 0.1 ms)", abs(tot(S, "map", 2) - tot(S, "average", 2)) < 0.1)])
claim("measure all four stretches and compare", f"right in {f(M, 'four_raw')}% of cases with no map")
claim("One measurement there is right in", f"right in {f(M, 'one_map_pick')}% of cases", f"combined with the map ({f(M, 'four_blended')}%)",
      f"reaches {f(M, 'one_random')}%, but only while", "right to within about 2 ms",
      bounds=[("“about 2 ms”: the single reading leads four raw readings at 1.5 ms longer and trails at 2 ms", curve(1.5) > 0 > curve(2.0)),
              ("“as good as four”: within 3 points of four combined readings in every cell and seed with the map right", min(blend) >= -0.03)])
claim("how deep a point must lie", bounds=[("the tolerance (0.417 mm) is under half a millimetre", tol_r < 0.5),
                                                       ("the reading leads at 0.5 mm off and trails at 0.6 mm", rd("0.31|0.5", "half_reading") > 0 > rd("0.31|0.6", "half_reading"))])

print("\nSection 1")
claim("where g is the acceleration of gravity", f"{g} m/s²")
claim("the ruler has fallen", f"After 100 ms the ruler has fallen {fall_mm(100):.0f} mm", f"after 150 ms {fall_mm(150):.0f} mm", f"after 200 ms {fall_mm(200):.0f} mm")
claim("the example catch, 175 mm =", f"175 mm = {ex:.1f} ms")
claim("At the example catch of", f"catch of {ex:.1f} ms", f"moving {speed:.2f} mm in every millisecond")
claim("So one more millisecond of delay is", f"{speed:.2f} mm further down", f"ruler is {1 / speed:.2f} ms")
claim("wobbles by a standard deviation of", f"{catch_sd:.0f} ms")
claim("seeing a real difference of 5 ms", f"5 ms between two conditions takes about {need(5)} catches", f"10 ms takes {need(10)}", f"20 ms takes {need(20)}")

print("\nSection 2")
claim("the control group of 50 healthy people", "group of 50 healthy", "plexus after 9.77 ms", "neck after 13.14 ms", "cortex after 19.27 ms",
      literal=["average height 170 cm"])
claim("People differed at the last station", "SD of 1.08 ms")
claim("So the first leg of our ladder is", "19.27 ms")
D2 = SRC["dz20"]
claim("The same laboratory’s study of another disease had", f"{D2['controls']} other healthy controls", f"after {D2['cortex']} ± {D2['cortexSd']} ms",
      bounds=[("a hundredth of a millisecond apart (19.27 against 19.26, unrounded)", abs(19.27 - D2["cortex"]) <= 0.01 + 1e-9)])
claim("A second study timed the way out in", "587 people", "145 to 197 cm tall", "18 to 87 years old")
claim("For a person of 170 cm and 30 years, coded female", "170 cm and 30 years", f"give {cm:.2f} ms", f"and {pm:.2f} ms")
claim("The three timed legs of the catch, for a person of", "170 cm and 30 years")
table("The three timed legs of the catch", ["leg", "time", "SD between people", "where the number comes from"], [
    ["stimulus on the median nerve → sensory cortex", "19.27 ms", "1.08 ms", "[source: Dziadkowiak et al. 2021] 50 healthy controls"],
    ["motor cortex → roots in the neck", f"{cm:.2f} ms", "0.873 ms", "[source: Cantone et al. 2023] formula fitted to 587 people"],
    ["roots → hand muscle", f"{pm:.2f} ms", "0.954 ms", "[source: Cantone et al. 2023] formula fitted to 587 people"],
    ["the three together", f"{three:.1f} ms", "not stated: two studies, two groups", "[ours] a sum"]])
claim("For our person the two parts add to", f"add to {cm + pm:.2f} ms", f"gives {whole:.2f} ms")
claim("They agree to under a tenth", bounds=[("the two differ by under 0.1 ms", abs(cm + pm - whole) < 0.1)])
claim("That check caught a fault of ours", literal=["more than 2 ms"])   # our own copying fault, told as history

print("\nSection 3")
claim("Four instruments watched it while", f"{B['people']} young men", f"knee bent {B['knee']}°")
claim("The electrical signal starts at", literal=["at 0"])
claim("The fibres are first seen to move", f"move {B['emgUs']:.2f} ± {B['emgUsSd']:.2f} ms later", f"starts {B['emgMmg']:.1f} ± {B['emgMmgSd']:.2f} ms later")
claim("The force starts", f"starts {B['usForce']:.2f} ± {B['usForceSd']:.2f} ms after the fibres move", f"{B['emgForce']:.2f} ± {B['emgForceSd']:.2f} ms after the electrical signal")
claim("So the muscle leg of this thigh muscle is about", "about 50 ms", "about its first 20 ms",
      bounds=[("about 50 ms: 49.73 rounds to 50", round(B["emgForce"] / 10) * 10 == 50), ("about its first 20 ms: fibres seen at 19.21 ms, vibration at 20.5 ms", abs(B["emgUs"] - 20) < 1 and abs(B["emgMmg"] - 20) < 1)])
claim("The same paper lists values from", f"from {B['cited'][0]} ms", f"to {B['cited'][1]} ms")
check("the page says that no source read times a hand muscle's muscle leg", "The time from a hand muscle’s electrical signal to its pull is timed by no source we read" in page)
claim("a range that holds the thigh’s", f"thigh’s {B['emgForce']:.2f} ms", bounds=[("10 to 60 ms holds 49.73 ms", 10 <= B["emgForce"] <= 60)])
claim("the muscle leg of this thigh muscle:", f"{B['emgForce']:.2f} ms")
claim("ultrasound: the fibres are first seen to move", f"{B['emgUs']:.2f} ms")
claim("MMG: the vibration starts", f"{B['emgMmg']:.1f} ms")
claim("Schematic muscle, instruments and waveforms", f"means of {B['people']} young men", f"knee bent {B['knee']}°")
claim("the example catch, 188.9 ms: the mark", f"{ex:.1f} ms")
claim("The drawing shows the example catch with a muscle leg chosen between", literal=["between 10 and 60 ms"])
check("the drawing of section 3 is drawn with that range", "<LadderFigure range={[10, 60]} />" in src)
claim("An example catch of ", f"catch of {ex:.1f} ms")
table("An example catch of ", ["if the muscle leg were", "the four legs together", "unaccounted part of the catch", "the longest leg would be"],
      [[f"{m} ms", f"{three + m:.1f} ms", f"{ex - three - m:.1f} ms ({fx(100 * (ex - three - m) / ex, 0)}% of the catch)", "the muscle leg" if m > 19.27 else "the way in"]
       for m in (10, 20, 30, 60, 120)])
for m in (10, 20, 30, 60, 120):
    check(f"muscle leg {m} ms: the unaccounted part is not negative", ex - three - m >= 0)
claim("has no answer from the map", f"below about {round(19.27)} ms")
claim("the muscle leg and the unaccounted part together are", f"{ex:.1f} − {three:.1f} = {rest:.1f} ms")
claim("Neither part can be less than nothing", f"at most {rest:.1f} ms", bounds=[("the cap is not above the printed value", rest <= float(f"{rest:.1f}") + 0.05)])
check("the ladder lab cannot show a negative remainder: its shortest catch exceeds the longest three legs",
      fall_ms(20) > 19.27 + (4.707 + 0.009 * 197 - 0.005 * 18) + (2.145 + 0.794 + 0.059 * 197 + 0.028 * 87))

print("\nSection 4: one person's total")
med_s, gsd_s = S.split("|")
claim("A person’s total is the three nerve legs", f"around {total.G_MUS:.0f} ms", f"below {float(med_s):.0f} ms", f"geometric SD of {gsd_s}",
      f"between {float(med_s):.0f} ÷ {gsd_s} and {float(med_s):.0f} × {gsd_s} ms")
claim("A separate group of", f"{R['cases']:,} past people")
claim("scored people are never used", f"The {R['cases']:,} scored")
claim("it is the slope of their second catch", f"{mean(R['total'][S]['pull']):.2f} at this setting")
# walk-through sentences beside the drawings (added with the diagrams, 27 December 2026)
claim("the pulled reading keeps", f"{mean(R['total'][S]['pull']):.2f} of the gap")
claim("is caught at the example’s", literal=["175 mm"])
claim("both tips are", literal=["1.25 mm", "3.5 mm", "1.5 mm"])
claim("One person’s total: mean error over", f"{R['cases']:,} scored people", "(100, 101, 102)")
NAMES = [("average", "the average for everybody"), ("map", "the map"), ("catch", "one catch, as read"),
         ("catch_to_avg", "catch pulled to the average"), ("catch_to_map", "catch pulled to the map")]
table("One person’s total: mean error over", ["way of answering", "mean error", "the three seeds", "right side of the 90th-percentile deadline", "right side of the median deadline"],
      [[n, f"{err(S, a)} ms", ", ".join(fx(v) for v in totseeds(S, a, 2)), f"{pct(tot(S, a, 1))}%", f"{pct(tot(S, a, 0))}%"] for a, n in NAMES])
claim("The map is off by", f"off by {err(S, 'map')} ms", f"average ({err(S, 'average')} ms) to a tenth of a millisecond",
      bounds=[("map and average equal to a tenth of a millisecond", err(S, "map") == err(S, "average"))])
claim("One catch is off by", f"{err(S, 'catch')} ms")
claim("The catch pulled towards the average is off by", f"off by {err(S, 'catch_to_avg')} ms", f"by less than {up1(abs(mean(de)) + 0.04)} ms",
      bounds=[("pulling to the map changes the mean error by less than the printed bound", abs(mean(de)) < float(up1(abs(mean(de)) + 0.04)))])
claim("People here differ by an SD of", f"SD of {mean(R['total'][S]['sdBetween']):.0f} ms", "under 1 ms",
      bounds=[("height and age: the map's error equals the average's to 0.1 ms", abs(tot(S, "map", 2) - tot(S, "average", 2)) < 0.1)])
claim("A rule that gives everybody one number scores", f"scores {pct(tot(S, 'average', 0))}% and {pct(tot(S, 'average', 1))}% there",
      f"map’s {pct(tot(S, 'map', 0))}% and {pct(tot(S, 'map', 1))}% are")
claim("For the catch pulled to the map against", f"{sgn(mean(dm), 2)} ± {fx(100 * half(dm), 2)} points at the median", f"and {sgn(mean(d9), 2)} ± {fx(100 * half(d9), 2)} at the other")
rows9 = []
for k in R["total"]:
    m, s = k.split("|")
    name = f"{m} ms, {float(s):.2f}" + (" (main)" if k == S else "")
    rows9.append([name, f"{mean(R['total'][k]['sdBetween']):.1f} ms"] + [err(k, a) for a in ("average", "map", "catch", "catch_to_avg", "catch_to_map")]
                 + [f"{pct(tot(k, 'catch', 1))}%", f"{pct(tot(k, 'catch_to_avg', 1))}%"])
i9 = find_one("One person’s total at nine settings")
if i9 is not None:
    head9, body9 = i9 + 1, [k for k in range(i9 + 2, i9 + 2 + len(rows9))]
    covered[head9].append((0, len(units[head9])))
    check("nine-settings table: header names every column", units[head9].count("\t") == 8 and "deadline: catch pulled to the average" in units[head9])
    for want in rows9:
        hit = [k for k in body9 if units[k].split("\t")[0] == want[0]]
        got = units[hit[0]].split("\t") if hit else None
        check(f"nine-settings row “{want[0]}”: {' | '.join(want[1:])}", got == want, f"page: {got}")
        if got == want:
            covered[hit[0]].append((0, len(units[hit[0]])))
raw_low = [tot(k, "catch", 1) for k in low]
map_low = [tot(k, "map", 0) for k in low]
claim("Where people differ by less than a catch wobbles", f"wobbles ({catch_sd:.0f} ms)", f"only {pct(min(raw_low))} to {pct(max(raw_low))}% of people",
      f"against {pct(tot(S, 'average', 1))}% for the dullest rule",
      bounds=[("the average has the smaller error exactly where the SD between people is under the catch's wobble",
               all((tot(k, "average", 2) < tot(k, "catch", 2)) == (mean(R["total"][k]["sdBetween"]) < catch_sd) for k in R["total"]))])
claim("It has the smallest error of the ways that do not use the map", f"by at most {up2(gap_ms)} ms",
      bounds=[("pulled catch below the average and the raw catch in every setting and seed",
               all(s["catch_to_avg"][2] < min(s["average"][2], s["catch"][2]) for v in R["total"].values() for s in v["arms"])),
              ("pulling to the map changes the error by at most the printed bound, every setting and seed (unrounded)", gap_ms <= float(up2(gap_ms)))])
claim("At the 90th-percentile deadline it is equal to the dullest rule", "never below by more than 0.2 point",
      bounds=[("equal at the lowest spread: within 1 point of 90 % at 60, 100 and 150 ms, geometric SD 1.10", all(abs(tot(k, "catch_to_avg", 1) - 0.9) < 0.01 for k in low)),
              ("ahead elsewhere at the 90th-percentile deadline (by more than half a point)", all(tot(k, "catch_to_avg", 1) > 0.905 for k in elsewhere)),
              ("ahead everywhere at the median deadline (by more than 10 points)", all(tot(k, "catch_to_avg", 0) > 0.6 for k in R["total"])),
              ("never below by more than 0.2 point, 9 settings x 3 seeds x 2 deadlines", min(dead) >= -0.002),
              ("“never below at all”", min(dead) >= 0 and "never below at all" in units[find_one("never below by more than 0.2 point") or 0])])
claim("The map alone beats the average only on the median deadline", f"({pct(min(map_low))} to {pct(max(map_low))}% against 50.0;",
      f"{pct(min(tot(k, 'map', 0) for k in elsewhere))} to {pct(max(tot(k, 'map', 0) for k in elsewhere))}% elsewhere",
      bounds=[("the map never beats the average at the 90th-percentile deadline (at most 90.0 % everywhere)", all(tot(k, "map", 1) <= 0.9 + 1e-9 for k in R["total"])),
              ("clearly only at the smallest spread: every low-spread value above every other", min(map_low) > max(tot(k, "map", 0) for k in elsewhere))])
claim("pulling towards the map and pulling towards the average differ by at most", f"at most {up1(100 * max(gap))} points",
      bounds=[("the largest difference is not above the printed bound (unrounded)", 100 * max(gap) <= float(up1(100 * max(gap))))])

print("\nSection 5: which leg to read")
lo, hi, e, _ = (float(x) for x in M.split("|"))
claim("Suppose one leg could be made", literal=["20% shorter"])
claim("the main range is", f"{lo:.0f} to {hi:.0f} ms")
claim("A person’s own muscle leg lies around that value", f"SD of {100 * R['cv']:.0f}% of it")
claim("A reading has an error with an SD of", f"{e:.0f} ms")
claim("Which leg is the longest: share of", f"{R['cases']:,} cases right", f"between {lo:.0f} and {hi:.0f} ms", f"reading error {e:.0f} ms")
LEG_NAMES = [("names", "named parts, no sizes"), ("order", "the map’s order, no reading"), ("one_random", "one reading, a random leg"),
             ("one_afferent", "one reading, the way in"), ("one_map_pick", "one reading, where the map says"), ("two", "two readings: muscle, way in"),
             ("four_raw", "four readings, no map"), ("four_blended", "four readings, with the map")]
table("Which leg is the longest: share of", ["way of answering", "mean of three seeds", "seeds 100, 101, 102"],
      [[n, f"{f(M, a)}%", ", ".join(pct(v) for v in legseeds(M, a))] for a, n in LEG_NAMES])
claim("The diagram of named parts scores", f"{f(M, 'names')}%", bounds=[("chance for four legs: within 2 points of 25 %", abs(leg(M, "names") - 0.25) < 0.02)])
claim("The map’s order alone scores", f"{f(M, 'order')}%")
claim("One reading where the map says scores", f"scores {f(M, 'one_map_pick')}%, against {f(M, 'one_random')}%")
claim("And it is level with four readings combined with the map", f"({f(M, 'four_blended')}%; the difference is {sgn(mean(pb))} ± {pts(half(pb))} points)",
      bounds=[("level: the interval of the difference holds 0", abs(mean(pb)) <= half(pb))])
claim("One reading at the right place is as good as four", "while the map’s well-known legs are right", "by construction",
      bounds=[("as good as four with the map right: within 3 points in every cell and seed", min(blend) >= -0.03)])
claim("Over all three ranges and three reading errors the single reading lies between",
      f"between {up1(-100 * min(blend))} points below and {up1(100 * max(blend))} above",
      bounds=[("the printed bounds hold unrounded", -100 * min(blend) <= float(up1(-100 * min(blend))) and 100 * max(blend) <= float(up1(100 * max(blend))))])
claim("The rival with no map, four raw readings, scores", f"scores {f(M, 'four_raw')}%: {pts(abs(mean(pr)))} points {ahead(-mean(pr))} the single reading")
claim("It falls behind because it replaces three values", "within about 1 ms", f"off by {e:.0f} ms",
      bounds=[("the three known legs vary by about 1 ms between people (SD 1.08, 0.873, 0.954)", max(sd_legs) < 1.15 and min(sd_legs) > 0.85),
              ("and the raw readings do fall behind", mean(pr) > 0)])
claim("Reading the way in, the longest leg that the map knows well, scores", f"scores {f(M, 'one_afferent')}% at this setting",
      bounds=[("the same as reading nothing: equal to the map's order to 0.1 point", abs(leg(M, "one_afferent") - leg(M, "order")) < 0.001)])
claim("The map made wrong: share of cases right", f"muscle leg {lo:.0f} to {hi:.0f} ms", f"reading error {e:.0f} ms", f"from {R['big']:,} cases a row")
rows_wrong = []
for s in (-3, 0, 1, 2, 3, 6):
    k = f"10|60|2|{s}"
    name = "as the map says" if s == 0 else f"{-s} ms shorter" if s < 0 else f"{s} ms longer"
    rows_wrong.append([name] + [f"{f(k, a)}%" for a in ("order", "one_map_pick", "two", "four_raw", "four_blended")] + [f"{sgn(curve(s))} points"])
table("The map made wrong: share of cases right", ["true way in, against the map", "the map’s order, no reading", "one reading, where the map says", "two readings",
                                                   "four readings, no map", "four readings, with the map", "lead of one reading over four with no map"], rows_wrong)
claim("The single reading leads the four raw readings by", f"{'leads' if curve(0) > 0 else 'trails'} the four raw readings by {pts(abs(curve(0)))} points when the map is right",
      f"by {pts(curve(1.5))} at 1.5 ms", f"{pts(abs(curve(2)))} points {ahead(curve(2))} at 2 ms", f"{pts(abs(curve(3)))} {ahead(curve(3))} at 3 ms",
      f"{pts(abs(curve(6)))} {ahead(curve(6))} at 6 ms", bounds=[("“by … at 1.5 ms” continues “leads”: the lead at 1.5 ms is positive", curve(1.5) > 0)])
claim("With the way in 3 ms shorter than the map says", f"{pts(abs(curve(-3)))} points {ahead(curve(-3))}", literal=["3 ms shorter"])
claim("Two readings stay between", f"between {pct(min(table_two))} and {pct(max(table_two))}% across the table",
      f"({pct(min(curve_two))} to {pct(max(curve_two))}% on the large samples", f"cost {pts(leg(M, 'one_map_pick') - leg(M, 'two'))} point when the map is right")
claim("Take one reading where the map says, if the map’s well-known legs", "trusted to about 2 ms", bounds=[("about 2 ms: lead positive at 1.5 ms, negative at 2 ms", curve(1.5) > 0 > curve(2))])
claim("About 2 ms is under two SDs", literal=["About 2 ms"], bounds=[("2 ms is under two SDs of the way in between people (2 × 1.08)", 2 < 2 * 1.08)])
claim("Whether it is under 2 ms is exactly the open point", literal=["under 2 ms"])

print("\nSection 5, deeper part")
claim("Other ranges and reading errors: share of cases right")
rows_other = []
for name, key in (("10 to 120 ms, 2 ms", WIDE), ("10 to 60 ms, 2 ms (main)", M), ("10 to 30 ms, 2 ms", NARROW), ("10 to 60 ms, 1 ms", "10|60|1|0"),
                  ("10 to 30 ms, 1 ms", "10|30|1|0"), ("10 to 60 ms, 5 ms", "10|60|5|0"), ("10 to 30 ms, 5 ms", "10|30|5|0")):
    rows_other.append([name] + [f"{f(key, a)}%" for a in ("order", "one_random", "one_map_pick", "two", "four_raw", "four_blended")])
table("Other ranges and reading errors: share of cases right", ["muscle leg’s range, reading error", "the map’s order, no reading", "one reading, a random leg",
                                                                "one reading, where the map says", "two readings", "four readings, no map", "four readings, with the map"], rows_other)
bw = R["bigWide"]["one_map_pick"][0] - R["bigWide"]["one_random"][0]
claim("the single reading beats a random leg by", f"by {pts(mean(prand(WIDE)))} points at 10 to 120 ms", f"seed by seed {', '.join(pts(v) for v in prand(WIDE))};",
      f"{pts(bw)} on {R['big']:,} cases", f"by {pts(mean(prand(M)))} at 10 to 60 ms", f"by {pts(mean(prand(NARROW)))} at 10 to 30 ms")
claim("With a coarse reading, error 5 ms", "error 5 ms", f"fall {pts(leg('10|30|5|0', 'one_map_pick') - leg('10|30|5|0', 'four_raw'))} points behind", "1 ms, they are level",
      bounds=[("level at 1 ms, narrow range: under half a point apart", abs(leg("10|30|1|0", "one_map_pick") - leg("10|30|1|0", "four_raw")) < 0.005),
              ("behind at 5 ms", leg("10|30|5|0", "one_map_pick") > leg("10|30|5|0", "four_raw"))])
claim("Drawn evenly on the logarithmic scale instead", f"falls to {pct(lg('10|60', 'order'))}% at 10 to 60 ms", f"keeps {pct(lg('10|60', 'one_map_pick'))}%",
      f"readings {pct(lg('10|60', 'four_blended'))}%")
claim("a reading at the way in does help, by", f"by {pts(lg('10|30', 'one_afferent') - lg('10|30', 'order'))} points over reading nothing",
      f"({pct(lg('10|30', 'one_afferent'))} against {pct(lg('10|30', 'order'))}%)")
claim("Averaged over the range it gives", f"{pct(R['closedForm']['10|120'])}%, {pct(R['closedForm']['10|60'])}% and {pct(R['closedForm']['10|30'])}% for the three",
      f"against {f(WIDE, 'order')}%, {f(M, 'order')}% and {f(NARROW, 'order')}% in the simulation",
      bounds=[("closed form within 1.5 points of the simulation at every range", all(abs(R["closedForm"][k] - leg(k + "|2|0", "order")) < 0.015 for k in ("10|120", "10|60", "10|30")))])

print("\nSection 6")
claim("grows with body height [source", "0.059 ms per centimetre for the leg below", "0.009 for the leg above", f"{slope:.3f} ms per centimetre together",
      f"{100 * 0.059 / slope:.0f}% of the effect")
claim("For a muscle of the shin the figure is", f"{fslope:.3f} ms per centimetre", f"{100 * 0.067 / fslope:.0f}% of it below")
claim("The body needs", f"{10 / slope:.0f} mm of height")
claim("The ruler needs", f"{speed:.2f} mm")
claim("The two differ by a factor of", f"factor of {10 / slope / speed:.0f}", f"worth {1 / speed / slope:.1f} cm of person")
claim("microseconds per millimetre of body height", f"{slope:.3f} ms per centimetre is {slope * 100:.1f} microseconds")
claim("A signal at 50 to 70 metres per second", "50 to 70 metres per second", f"takes {1000 / 70:.0f} to {1000 / 50:.0f} microseconds")
H6 = SRC["hursh"]
claim("Comparing the nerves of mammals, Hursh found", f"close to {H6['slope']} times", f"from {H6['range'][0]} to {H6['range'][1]} m/s")
claim("By that factor our two speeds belong", f"about {fx(50 / H6['slope'], 0)} to {fx(70 / H6['slope'], 0)} µm thick")
claim("For timing, take as the room one SD", "1.115 ms")
claim("That table row has a slope of", "slope of 0.072 ms", f"1.115 ÷ 0.072 = {tol_t / 10:.1f} cm: {tol_t:.0f} mm")
claim("Measured on MRI scans of", f"{FD['subjects']} adults", f"averaged {FD['mean']} ± {FD['sd']} mm", "over 99%", f"between {FD['within'][0]} and {FD['within'][1]} mm")
claim("The paper does not say over what the", f"the {FD['sd']} mm")
claim("We take a ribbon", f"ribbon {ribbon.MEAN} mm thick", f"spread of {ribbon.SD} mm", f"under {ribbon.LO:.0f} mm or over {ribbon.HI} mm")
check("the ribbon's spread is said to be a choice as one between sites, and the paper's silence on it is stated",
      "treating the whole spread as one between sites is our choice [choice]" in page and "sites, people or both" in page)
claim("In a ribbon 2.5 mm thick the middle third is", f"{ribbon.MEAN} mm thick", f"third is {ribbon.MEAN / 3:.2f} mm wide", f"off by {tol_r:.2f} mm", f"{ribbon.MEAN} ÷ 6")
claim("That is the tolerance:", f"{tol_r:.2f} mm of depth, against {tol_t:.0f} mm of body height")
claim("a point 1.25 mm deep", "1.25 mm")
claim("The drawing shows why one depth for all sites", "1.25 mm is the middle of an average site",
      bounds=[("1.25 mm is the middle of a ribbon of average thickness", abs(ribbon.MEAN / 2 - 1.25) < 1e-12)])
claim("Both are given the same placement error", f"SD of {ribbon.PLACE_SDS[1]} mm [choice]; the reading", f"SD of {ribbon.READ_SD} mm [choice], and")
claim("A point in the middle third: share of", f"{R['sites']:,} sites")
rows_rib = []
for name, k in (("none; reading not off", "0|0"), ("SD 0.31 mm; reading not off", "0.31|0"), ("SD 0.31 mm; off by 0.3 mm", "0.31|0.3"),
                ("SD 0.31 mm; off by 0.5 mm", "0.31|0.5"), ("SD 0.31 mm; off by 0.6 mm", "0.31|0.6"), ("SD 0.31 mm; off by 0.7 mm", "0.31|0.7")):
    rows_rib.append([name, f"{pct(rib(k, 'fixed_125'))}%", f"{pct(rib(k, 'best_fixed'))}% ({mean([c['best_depth'] for c in R['ribbon'][k]]):.2f} mm)",
                     f"{pct(rib(k, 'half_reading'))}%", f"{pct(rib(k, 'half_pulled'))}%"])
table("A point in the middle third: share of", ["placement error for every arm, and how far the reading is off", "one depth, 1.25 mm", "the best single depth",
                                                "half the reading at the site", "half the reading, pulled towards 2.5 mm first"], rows_rib)
claim("With equal placement error, reading the site wins", f"{pct(rib('0.31|0', 'half_reading'))}% against {pct(rib('0.31|0', 'best_fixed'))}%",
      f"({sgn(mean(dr))} ± {pts(half(dr))} points)")
claim("Searching for the best single depth gains almost nothing", "over 1.25 mm",
      bounds=[("under 1 point, with and without placement error", all(abs(rib(k, "best_fixed") - rib(k, "fixed_125")) < 0.01 for k in ("0|0", "0.31|0")))])
claim("It is still ", f"{pts(abs(rd('0.31|0.5', 'half_reading')))} point {ahead(rd('0.31|0.5', 'half_reading'))} when the reading is off by 0.5 mm",
      f"{pts(abs(rd('0.31|0.6', 'half_reading')))} points {ahead(rd('0.31|0.6', 'half_reading'))} at 0.6 mm")
claim("Pulled towards the average thickness first", f"{pts(abs(rd('0.31|0.6', 'half_pulled')))} points {ahead(rd('0.31|0.6', 'half_pulled'))} at 0.6 mm",
      f"{pts(abs(rd('0.31|0.7', 'half_pulled')))} {ahead(rd('0.31|0.7', 'half_pulled'))} at 0.7 mm")
claim("So here too the measurement wins, on a condition", bounds=[("about half a millimetre: ahead at 0.5 mm, behind at 0.6 mm", rd("0.31|0.5", "half_reading") > 0 > rd("0.31|0.6", "half_reading"))])
claim("The same paper found the ribbon thicker on the crowns", f"{ribbon.SITES['thick'][0]} ± {ribbon.SITES['thick'][1]} mm against {ribbon.SITES['thin'][0]} ± {ribbon.SITES['thin'][1]} mm")
claim("At a common depth of 1.25 mm", "1.25 mm", f"at {pct(s2('1.25', 'thick'))}% of the thick", f"and {pct(s2('1.25', 'thin'))}% of the thin")
claim("At 1.10 mm the two are", "1.10 mm", f"{pct(s2('1.10', 'thick'))}% and {pct(s2('1.10', 'thin'))}%")

print("\nSection 7: the answer")
claim("Three legs of the route are timed by our sources", "19.27 ms in", f"{cm:.2f} and {pm:.2f} ms out", f"{three:.1f} ms together", "170 cm")
claim("that leaves ", f"catch of {ex:.1f} ms", f"leaves {rest:.1f} ms")
cell("How long will this person’s loop take?", 0)
cell("How long will this person’s loop take?", 1, f"error {err(S, 'map')} ms", f"average ({err(S, 'average')} ms)")
cell("How long will this person’s loop take?", 2, f"one catch as read: {err(S, 'catch')} ms")
cell("How long will this person’s loop take?", 3, f"average: {err(S, 'catch_to_avg')} ms")
cell("Which leg is the longest?", 0)
cell("Which leg is the longest?", 1, f"named parts: {f(M, 'names')}%", f"order: {f(M, 'order')}%")
cell("Which leg is the longest?", 2, f"no map: {f(M, 'four_raw')}%", f"{f('10|60|2|3', 'four_raw')}% when the map is 3 ms wrong")
cell("Which leg is the longest?", 3, f"({f(M, 'one_map_pick')}%)", "trusted to about 2 ms", f"contender ({f(M, 'two')}%)")
cell("Is a point at this depth in the middle third of the ribbon?", 0)
cell("Is a point at this depth in the middle third of the ribbon?", 1, f"depth: {pct(rib('0.31|0', 'best_fixed'))}%")
cell("Is a point at this depth in the middle third of the ribbon?", 2, f"site: {pct(rib('0.31|0', 'half_reading'))}%", f"{pct(rib('0.31|0.6', 'half_reading'))}% if the reading is off by 0.6 mm")
cell("How precisely must lengths be known?", 0)
cell("How precisely must lengths be known?", 1, f"timing: {tol_t:.0f} mm of body height")
cell("How precisely must lengths be known?", 2, f"depth: {tol_r:.2f} mm")
check("answer table: four rows and a header", units.count("question\twhat the map alone gives\twhat measuring alone gives\twhat to do") == 1)
covered[units.index("question\twhat the map alone gives\twhat measuring alone gives\twhat to do")].append((0, 99)) if "question\twhat the map alone gives\twhat measuring alone gives\twhat to do" in units else None
claim("Rule 1 was close at the widest range", f"on {R['big']:,} cases the margin there is {pts(bw)} points", f"seed of {R['cases']:,} cases can fall under 5",
      bounds=[("the large-sample margin at the widest range is between 5 and 6 points", 0.05 < bw < 0.06)])
claim("with one fixed value for the muscle leg and reported", literal=["100%"])   # the first design's result, told as history

print("\nReferences")
claim("Methods and Table 3, control group of", "group of 50:", "9.77 ms at the plexus", "13.14 ms at the cervical cord", "19.27 ± 1.08 ms at the cortex")
claim("the fitted coefficients for a hand muscle", "587 people", "145 to 197 cm", "18 to 87 years")
claim("Standard acceleration of gravity", f"{g} m/s²")
claim("Its table of evoked potentials, control group of", f"group of {D2['controls']} matched", f"cortex {D2['cortex']} ± {D2['cortexSd']} ms")
claim("Methods and Table 3: 14 healthy young men", f"{B['people']} healthy young men", f"bent {B['knee']}°", f"force {B['emgForce']} ± {B['emgForceSd']} ms",
      f"ultrasound {B['emgUs']} ± {B['emgUsSd']} ms", f"vibration {B['emgMmg']} ± {B['emgMmgSd']} ms")
claim("The range 8.5 to 125 ms is from its introduction", f"range {B['cited'][0]} to {B['cited'][1]} ms")
claim("Results and Table 1: 30 adults", f"{FD['subjects']} adults", f"{FD['mean']} ± {FD['sd']} mm overall", f"{FD['gyri']} ± {FD['gyriSd']} mm in gyri",
      f"{FD['sulci']} ± {FD['sulciSd']} mm in sulci", "over 99%", f"between {FD['within'][0]} and {FD['within'][1]} mm")
claim("Nobel lecture, page 37", f"slope of {H6['slope']}", f"over {H6['range'][0]} to {H6['range'][1]} m/s", literal=["page 37"])

print("\nReadiness")
claim("You can say which simple rival wins which question", f"({err(S, 'catch_to_avg')} ms of error against {err(S, 'map')} ms for the map",
      f"reach {f(M, 'four_raw')}%, and lead when", "2 ms or more longer than the map says, or 3 ms shorter",
      f"({pct(rib('0.31|0', 'half_reading'))}% against {pct(rib('0.31|0', 'best_fixed'))}%)",
      bounds=[("four raw readings lead at 2, 2.5, 3, 4 and 6 ms longer", all(curve(s) < 0 for s in (2, 2.5, 3, 4, 6))),
              ("they lead at 3 ms shorter", curve(-3) < 0),
              ("and do NOT lead at 2 ms or 1 ms shorter", curve(-2) > 0 and curve(-1) > 0),
              ("the map is no better than the average", tot(S, "map", 2) >= tot(S, "average", 2) - 0.05),
              ("the reading leads until it is off by about half a millimetre", rd("0.31|0.5", "half_reading") > 0 > rd("0.31|0.6", "half_reading"))])
claim("And you can state the map’s own part with its condition", f"({f(M, 'one_map_pick')}%, as good as four", "trusted to about 2 ms")

# ------------------------------------------------------------ the condition travels with "as good as four"
print("\nThe condition stands in every sentence that says “as good as four”")
for i, u in enumerate(units):
    if "as good as four" in u:
        check(f"condition in: “{u[:70]}…”", "about 2 ms" in u or "well-known legs are right" in u)
check("the advice carries its condition in section 5, the closing table and Readiness", page.count("trusted to about 2 ms") >= 3)

# ------------------------------------------------------------ practice: answers run here, and not leaked
print("\nPractice")
NEW, OLD = 152, 193
claim("catches the ruler at", literal=[f"{NEW} mm", f"{OLD} mm"])
answers = {f"{fall_ms(OLD):.2f}": f"{OLD} mm is {fall_ms(OLD):.2f} ms", f"{fall_ms(NEW):.2f}": f"{NEW} mm is {fall_ms(NEW):.2f} ms",
           f"{fall_ms(OLD) - fall_ms(NEW):.2f}": f"the change is {fall_ms(OLD) - fall_ms(NEW):.2f} ms",
           f"{(fall_ms(OLD) - fall_ms(NEW)) / slope:.0f}": f"that is {(fall_ms(OLD) - fall_ms(NEW)) / slope:.0f} cm of body height"}
claim(f"{OLD} mm is ", answers[f"{fall_ms(OLD):.2f}"], answers[f"{fall_ms(NEW):.2f}"], answers[f"{fall_ms(OLD) - fall_ms(NEW):.2f}"])
claim("ms per centimetre that is", f"At {slope:.3f} ms per centimetre", answers[f"{(fall_ms(OLD) - fall_ms(NEW)) / slope:.0f}"])
check("practice 1 asks for what the solution prints: 22.33 ms and 328 cm", f"{fall_ms(OLD) - fall_ms(NEW):.2f}" == "22.33" and f"{(fall_ms(OLD) - fall_ms(NEW)) / slope:.0f}" == "328")
claim("has a slope of 0.102 ms per centimetre", "0.102 ms per centimetre", "1.905 ms")
claim("1.905 ÷ 0.102 =", "1.905 ÷ 0.102", f"= {1.905 / 0.102:.1f} cm, so {1.905 / 0.102 * 10:.0f} mm",
      bounds=[("more forgiving than the hand", 1.905 / 0.102 * 10 > tol_t)])
claim("At one site the ribbon is", literal=["2.0 mm"])
claim("The middle third is 2.0 ÷ 3", f"2.0 ÷ 3 = {2.0 / 3:.2f} mm", f"half of that, {2.0 / 6:.2f} mm")
claim("so the reading may be wrong by", f"{2.0 / 3:.2f} mm")
claim("Suppose the muscle leg’s group value lies between", literal=["between 10 and 40 ms"])
claim("from which group value on is that rule right for", literal=["95% of people"])
z95 = NormalDist().inv_cdf(0.95)
claim("the bell curve has 95% of its area below", "95% of its area", f"{z95:.3f} SDs")
lo_, hi_ = 19.27, 60.0
for _ in range(60):
    mid = (lo_ + hi_) / 2
    lo_, hi_ = (mid, hi_) if (mid - 19.27) / math.sqrt(1.08 ** 2 + (which_leg.CV * mid) ** 2) < z95 else (lo_, mid)
claim("Averaging the formula over 10 to 40 ms gives", "10 to 40 ms", f"{pct(which_leg.closed_form_order(10, 40))}%")
claim("The rule is right for 95% of people once", "95% of people", f"passes {lo_:.1f} ms", f"equals {z95:.3f} times")
leak = [f"{fall_ms(OLD):.2f}", f"{fall_ms(NEW):.2f}", f"{fall_ms(OLD) - fall_ms(NEW):.2f}", f"{fall_ms(OLD) - fall_ms(NEW):.1f}",
        f"{(fall_ms(OLD) - fall_ms(NEW)) / slope:.0f}", f"{1.905 / 0.102 * 10:.0f}", f"{1.905 / 0.102:.1f}", f"{2.0 / 6:.2f}", f"{2.0 / 3:.2f}",
        pct(which_leg.closed_form_order(10, 40)), f"{lo_:.1f}"]
cut = re.search(r"Practice\s+All four need", page).start()
body = page[:cut]
solution_free = re.sub(r"Solution\s.*?(?=\n\d\. |\nFurther learning)", "", page[cut:], flags=re.S)
outputs = lad + fin + read(os.path.join(CODE, "README.md"))
# the labs: the ruler slider's grid, and every readout of the ladder lab at every slider state
lab_src = read(LABS)
m = re.search(r'name="Ruler caught at \(mm\)" value=\{mm\} min=\{(\d+)\} max=\{(\d+)\} step=\{(\d+)\}', lab_src)
grid = range(int(m.group(1)), int(m.group(2)) + 1, int(m.group(3))) if m else range(0)
check("the ruler slider was found in the lab source", bool(m))
check(f"practice 1's two distances ({NEW} and {OLD} mm) cannot be set on the ruler slider ({m.group(1)} to {m.group(2)} mm, step {m.group(3)})" if m else "slider",
      bool(m) and NEW not in grid and OLD not in grid)
lab_text = set()
for h in range(145, 198):
    for a in range(18, 88):
        for male in (0, 1):
            down = 2.145 + 0.794 * male + 0.059 * h + 0.028 * a
            up = 4.707 + 0.009 * h - 0.005 * a
            th = 19.27 + up + down
            for mm in grid:
                t = fall_ms(mm)
                row = (f"{up:.1f}", f"{down:.1f}", f"{th:.1f}", str(mm), f"{t:.1f}", f"{g * t / 1000:.2f}", f"{t - th:.1f}")  # plain rounding: fast, and enough to find a coincidence
                lab_text.add(" ".join(row))
lab_all = "\n".join(lab_text)
mod = read(MODULE)
word = lambda x: rf"(?<![\d.]){re.escape(x)}(?!\d|\.\d)"
for printed in leak:
    hit = [w for w, text in (("the body", body), ("drawing labels", labels), ("programs' output", outputs), ("the tasks outside their solutions", solution_free))
           if re.search(word(printed), text)]
    check(f"practice answer {printed} appears nowhere outside its solution", not hit, str(hit))
# The ladder lab prints times of ONE catch and its remainder, to one decimal: it has no field for a
# change between two catches, a tolerance, a share or a group value.  Its coincidences are listed.
for printed in leak:
    n = sum(1 for r in lab_text if re.search(word(printed), r))
    if n:
        print(f"  note  {printed} appears in {n} of {len(lab_text):,} distinct ladder-lab readouts, as the time of one catch or what it leaves over")
print(f"  note  {fx(fall_ms(OLD) - fall_ms(NEW))} ms there is what a catch of 20 mm leaves over (tall, old, coded male): a remainder of one catch, "
      "not the change between two catches that practice 1 asks for")
check("the leg and depth labs show only cells of the final run (no practice answer is a two-decimal share)", all(re.search(rf"(?<![\d.]){re.escape(x)}(?![\d])", mod) is None for x in ("22.33", "198.40", "176.07")))

# ------------------------------------------------------------ words the module rules out
print("\nWords and sources")
for word in ("segment", "88.1", "14%", "14 %", "wrist", "ISCEV", "Not used as sources", "second route",
             "device could", "L0", "L4", "knowable", "measured ribbon"):
    check(f"the page does not say “{word}”", word not in page and word not in labels)
check("“decision” appears only where the page says the unaccounted part is not one, and where it reports its own first design",
      page.count("decision") == 2 and "it is not “the decision”" in page and "called what was left over “a decision step”" in page)
check("“device” appears only in disclaimers", all("claim about" in s or "Nothing" in s or "nothing is said about" in s.lower() or "No figure" in s
                                                    for s in re.findall(r"[^.]*\bdevice\b[^.]*\.", page)))
for mark in ("[source: ", "[choice]", "[ours]"):
    check(f"the page uses the marker {mark}", mark in page)
check("no bare [source] tag is left: every source is named at its claim", "[source]" not in page and "[source]" not in labels)
for ref in ("dziadkowiak21", "dziadkowiak20", "cantone", "begovic", "fischl", "gasser"):
    check(f"the reference #{ref} is listed and linked from a claim", f'<li id="ref-{ref}">' in src and (f'"#ref-{ref}"' in src or f'id="{ref}"' in src))
check("the page says no catch was timed by us", "We timed no catch ourselves" in page)
check("the page says “by construction” for both simulations", page.count("by construction") >= 2)

# ------------------------------------------------------------ coverage: no number left unclaimed
print("\nCoverage: every number in every sentence and row is claimed by a check above")
loose = []
for i, u in enumerate(units):
    if readout[i] or kinds[i] == "short":
        continue
    masked = u
    for pat in STRUCTURAL:
        masked = re.sub(pat, lambda mm: " " * len(mm.group(0)), masked)
    for mm in NUM.finditer(masked):
        a, b = mm.span()
        if not any(x <= a and b <= y for x, y in covered[i]):
            loose.append(f"“{mm.group(0)}” in: {u[:110]}")
check(f"no unclaimed number ({len(loose)} found)", not loose, "\n          ".join(loose[:40]))

print(f"\n{checks} checks, {len(failures)} failed")
for name in failures:
    print("  FAILED:", name)
sys.exit(1 if failures else 0)
