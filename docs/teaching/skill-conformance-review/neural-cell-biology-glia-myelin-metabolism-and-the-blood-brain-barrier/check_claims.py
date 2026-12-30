"""Check every number the lesson prints against the raw results that produced it.

Runs on a plain Windows console, writes nothing into the repository (the two quick programs
are run in a temporary folder), and needs no scratchpad.  It reads
  public/learn-code/glia-myelin/        programs, their printed outputs, the three raw JSON files
  src/learn/data/glia-results.js        the module the page imports (built by make_results.py)
  src/learn/data/glia-models.js         the arithmetic of the two computing labs
  src/learn/data/topics/glia-myelin.jsx
  evidence/page-text.txt, page-labels.txt   the text of the BUILT page, saved by check_page.mjs
and works every printed number out again from the raw JSON files with its own arithmetic and
its own rounding, then looks for it in the built page's text.  Every "within / under / at most /
lowest" sentence is registered below with its sentence and checked against the UNROUNDED value.

    python check_claims.py             exit code 0 if every claim holds
    python check_claims.py --break     alters one raw value in memory; the run must then FAIL

fibre.py is not run again (minutes of processor time): its stored speeds are the raw data.
"""
import io
import json
import math
import os
import re
import shutil
import subprocess
import sys
import tempfile
from decimal import Decimal, ROUND_HALF_UP

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
CODE = os.path.join(ROOT, "public", "learn-code", "glia-myelin")
PAGE = os.path.join(ROOT, "src", "learn", "data", "topics", "glia-myelin.jsx")
MODULE = os.path.join(ROOT, "src", "learn", "data", "glia-results.js")
MODELS = os.path.join(ROOT, "src", "learn", "data", "glia-models.js")
TEXT = os.path.join(HERE, "evidence", "page-text.txt")
LABELS = os.path.join(HERE, "evidence", "page-labels.txt")
ENV = {**os.environ, "OMP_NUM_THREADS": "1", "PYTHONDONTWRITEBYTECODE": "1"}
BREAK = "--break" in sys.argv

failures, checks = [], 0


def check(name, ok, detail=""):
    global checks
    checks += 1
    print(f"  {'ok   ' if ok else 'FAIL '} {name}" + (f"   {detail}" if detail and not ok else ""))
    if not ok:
        failures.append(name)


def read(path):
    return io.open(path, encoding="utf-8").read()


def fx(value, digits=1):
    """Rounds as JavaScript's toFixed does: the exact binary value, halves upwards."""
    q = Decimal(value).quantize(Decimal(1).scaleb(-digits), rounding=ROUND_HALF_UP)
    return f"{q:.{digits}f}"


def sig(value, digits=3):
    """As Number(v.toPrecision(digits)).toString() in JavaScript, for the sizes used here."""
    if value == 0:
        return "0"
    e = math.floor(math.log10(abs(value)))
    q = Decimal(value).quantize(Decimal(1).scaleb(e - digits + 1), rounding=ROUND_HALF_UP)
    s = format(q.normalize(), "f")
    return s


speeds = json.load(open(os.path.join(CODE, "fibre_speeds.json"), encoding="utf-8"))["speeds"]
aud = json.load(open(os.path.join(CODE, "audible_results.json"), encoding="utf-8"))
bud = json.load(open(os.path.join(CODE, "budget_results.json"), encoding="utf-8"))
if BREAK:   # a deliberately wrong raw value: the run must fail
    speeds["axon2.6_ratio0.62_L479_load40_switch1_seg4_dt20"] *= 1.2
    bud["heat"]["fast"]["sink_mw_g_k"] += 5
page = read(TEXT).replace("\u00a0", " ")
labels = read(LABELS)
src = read(PAGE)


def on_page(name, text, where=None):
    check(f"{name}: “{text}”", text in (where if where is not None else page))


# ------------------------------------------------------------ shipped files against the programs
print("\nShipped files against the programs")
if not BREAK:
    built = subprocess.run([sys.executable, os.path.join(HERE, "make_results.py"), "--print"], capture_output=True,
                           text=True, encoding="utf-8", env=ENV, cwd=HERE)
    check("glia-results.js is what make_results.py builds from the three raw files", built.stdout == read(MODULE))
    with tempfile.TemporaryDirectory() as tmp:
        for name in ("budget.py", "audible.py"):
            shutil.copy(os.path.join(CODE, name), tmp)
            out = subprocess.run([sys.executable, name], capture_output=True, text=True, encoding="utf-8", env=ENV, cwd=tmp)
            stem = name[:-3]
            strip = lambda t: "\n".join(line for line in t.splitlines() if not line.startswith("[processor time"))
            check(f"{stem}.stdout.txt is what {name} prints", strip(out.stdout) == strip(read(os.path.join(CODE, stem + ".stdout.txt"))))
            fresh = json.load(open(os.path.join(tmp, stem + "_results.json"), encoding="utf-8"))
            kept = json.load(open(os.path.join(CODE, stem + "_results.json"), encoding="utf-8"))
            fresh.pop("cpu_seconds", None)
            kept.pop("cpu_seconds", None)
            check(f"{stem}_results.json is what {name} writes", fresh == kept)
    node = shutil.which("node")
    if node:
        script = ("import('file:///' + process.argv[1].replace(/\\\\/g, '/')).then(m => console.log(JSON.stringify({"
                  "a: m.riseBoth(1e-3, 1e-4, 0.0097), b: m.riseConductionOnly(1e-3, 5e-3), c: m.riseBloodOnly(1e-3, 1e-2, 0.003),"
                  "d: m.onePass(1.1e-6, 100), e: m.sink(0.0154), f: m.bloodLength(0.003)})))")
        got = json.loads(subprocess.run([node, "-e", script, MODELS], capture_output=True, text=True, encoding="utf-8").stdout)
        scale = {r["radius_mm"]: r for r in bud["size_scale"]}
        want = {"a": scale[0.1]["both"]["middle"], "b": scale[5]["conduction_only"], "c": scale[10]["blood_only"]["slow"],
                "d": bud["barrier"]["rows"][2]["share"][0], "e": bud["heat"]["fast"]["sink_mw_g_k"] / 1e3,
                "f": bud["heat"]["slow"]["blood_length_mm"] / 1e3}
        check("glia-models.js (the labs) gives the same six values as budget.py",
              all(abs(got[k] / want[k] - 1) < 1e-9 for k in want), f"{got} {want}")
    else:
        print("  (node not found: the lab arithmetic was not compared)")


# ------------------------------------------------------------ section 2: hops and the fibre model
print("\nSection 2: speed")
for who, spacing, speed in (("mutant 3 weeks", 328.7, 8.5), ("periaxin-null 3 weeks", 302.7, 12.6), ("mutant 16 weeks", 479.0, 41.6)):
    on_page(f"time per hop, {who}", f"{fx(spacing / speed)} µs")


def v(axon, ratio, L, ld=1, sw=1, seg=4, dt=20):
    return speeds[f"axon{axon:g}_ratio{ratio:g}_L{L:g}_load{ld:g}_switch{sw:g}_seg{seg}_dt{dt:g}"]


SPACINGS = [479, 600, 700, 1000]
ratios = {(ld, sw): [v(2.6, 0.62, 329, ld, sw) / v(2.6, 0.62, L, ld, sw) for L in SPACINGS] for ld in (1, 10, 40) for sw in (1, 8)}
for ld, name in ((1, "bare node"), (10, "node loaded × 10"), (40, "node loaded × 40")):
    row = "\t".join([name] + [fx(x, 2) for x in ratios[(ld, 1)]])
    check(f"table of ratios, {name}: {row!r}", row in page or all(fx(x, 2) in page for x in ratios[(ld, 1)]))
hops = [100 * d / v(d, 0.69, 100 * d) for d in (0.5, 1, 2, 5, 10, 20)]
spread = max(hops) / min(hops) - 1
on_page("spread of the time per hop over six sizes", f"by {fx(100 * spread)}% from the smallest to the largest")
on_page("bare node against 479 µm", f"by {fx(100 * (ratios[(1, 1)][0] - 1), 0)}% against 479 µm")
on_page("loaded × 40 against 479 µm", f"it makes it slower, by {fx(100 * (1 - ratios[(40, 1)][0]), 0)}%")
lowest = min(x for r in ratios.values() for x in r)
on_page("lowest ratio over every form", f"the lowest ratio is {fx(lowest, 2)}")
worst, where = 0.0, None
for ld in (1, 10, 40):
    for seg, dt in ((8, 20), (4, 10)):
        for i, L in enumerate(SPACINGS):
            change = abs(v(2.6, 0.62, 329, ld, 1, seg, dt) / v(2.6, 0.62, L, ld, 1, seg, dt) / ratios[(ld, 1)][i] - 1)
            if change > worst:
                worst, where = change, (ld, seg, dt, L)
on_page("the failed line A7", f"moves by {fx(100 * worst, 2)}%")
check("A7's worst change is the bare node at 1,000 µm with eight compartments", where == (1, 8, 20, 1000), str(where))
others = [abs(v(2.6, 0.62, 329, ld, 1, seg, dt) / v(2.6, 0.62, L, ld, 1, seg, dt) / ratios[(ld, 1)][i] - 1)
          for ld in (1, 10, 40) for seg, dt in ((8, 20), (4, 10)) for i, L in enumerate(SPACINGS) if (ld, seg, dt, L) != where]
on_page("multiplier range", "from 0.83 to 1.21 times that diameter")

# ------------------------------------------------------------ section 3: heat
print("\nSection 3: power and heat")
H = bud["heat"]
kappa, rho_b, c_b, rho_t = 0.528, 1060.0, 3840.0, 1041.0
for name, flow in (("slow", 0.003), ("middle", 0.0097), ("fast", 0.0154)):
    length = math.sqrt(kappa / (rho_b * c_b * flow)) * 1e3
    sink = rho_b * c_b * flow / rho_t          # mW per gram per kelvin
    check(f"{name} flow: blood length and sink recomputed here agree with budget_results.json",
          abs(length / H[name]["blood_length_mm"] - 1) < 1e-9 and abs(sink / H[name]["sink_mw_g_k"] - 1) < 1e-9)
    on_page(f"blood length, {name}", f"{fx(length, 2)} mm")
own = {n: 11.6 / H[n]["sink_mw_g_k"] for n in H}
on_page("own power above arterial blood", f"{fx(own['fast'], 2)} to {fx(own['slow'], 2)} K above arterial blood on that range of flow, and {fx(own['middle'], 2)} K at the middle flow")
on_page("the sink's range", f"the sink is {fx(H['slow']['sink_mw_g_k'], 1)} to {fx(H['fast']['sink_mw_g_k'], 1)} mW per gram per kelvin")
on_page("Marblestone's three numbers", f"give {fx(1.05e6 * 3.9 * 9.3e-9 * 1e3, 1)} mW per gram per kelvin")
on_page("W/kg", f"{fx(15 / 1.5, 1)} to {fx(20 / 1.5, 1)} W/kg")
for mm in (0.1, 0.5, 2.5, 10, 50):
    a = mm / 1e3
    lb = math.sqrt(kappa / (rho_b * c_b * 0.0097))
    both = 1e-3 / (4 * math.pi * kappa * a * (1 + a / lb))
    cond = 1e-3 / (4 * math.pi * kappa * a)
    blood = 1e-3 / (rho_b * c_b * 0.0097 * 4 / 3 * math.pi * a ** 3)
    on_page(f"size scale at {mm} mm", f"{sig(both)} K\t{sig(cond)} K\t{sig(blood)} K")
a_h = 1e-3 / (4 * math.pi * kappa * 1.732)
on_page("Hong's equivalent radius", f"a sphere of radius {fx(a_h * 1e6, 0)} µm")

# ------------------------------------------------------------ section 4: the barrier
print("\nSection 4: the barrier")
F = 800 / 1500
share = lambda perm, area: 1 - math.exp(-perm * area * 60 / F)
for name, perm in (("sucrose low end", 1e-8), ("morphine", 1.1e-6), ("glucose", 1e-5), ("fat-soluble top", 1e-4)):
    on_page(f"one-pass share, {name}", f"{sig(100 * share(perm, 100), 2)} to {sig(100 * share(perm, 200), 2)}%")
on_page("flow per gram", f"{fx(F, 3)} mL per gram per minute")
lv = 600e6 / 1.2e6
on_page("vessel length per volume", f"{fx(lv, 0)} mm of vessel in every cubic millimetre")
on_page("vessels across the broad face", f"meets about {fx(lv / 2 * 0.8, 0)} vessels")
surface = 2 * (0.1 * 8) + 2 * (0.05 * 8) + 2 * (0.05 * 0.1)
on_page("vessels through the whole surface", f"gives about {fx(lv * surface / 4, 0)}")

# ------------------------------------------------------------ section 5: the audible set
print("\nSection 5: the count")
T = aud["worlds"]["alpha2"]["by_electrodes"]["32"]
median = lambda xs: sorted(xs)[len(xs) // 2 - 1] / 2 + sorted(xs)[len(xs) // 2] / 2
NAMES = {"day one": "day one", "dead zone": "a dead zone", "thinned zone": "a thinned zone inside 50 µm",
         "weaker spikes": "weaker spikes", "higher floor": "a higher floor", "random loss": "random loss"}
for m, name in NAMES.items():
    t = T[m]
    level = f"× {fx(t['threshold'][0] / 120, 2)}" if m == "higher floor" else "unchanged"
    on_page(f"table row, {m}", "\t".join([name, f"{fx(100 * median(t['kept']))}%", level, fx(median(t["median_over_T"]), 2),
                                          fx(median(t["largest"]), 2)]))
T20 = 2.093024


def interval(a, b, what, table=T):
    d = [x - y for x, y in zip(table[a][what], table[b][what])]
    mean = sum(d) / len(d)
    sd = math.sqrt(sum((x - mean) ** 2 for x in d) / (len(d) - 1))
    half = T20 * sd / math.sqrt(len(d))
    return mean, mean - half, mean + half


def iv(t):
    return f"{fx(t[0], 3).replace('-', '−')} [{fx(t[1], 3).replace('-', '−')}, {fx(t[2], 3).replace('-', '−')}]"


dead = interval("dead zone", "weaker spikes", "median_over_T")
on_page("dead zone − weaker spikes", f"the difference is {iv(dead)}")
on_page("thinned zone − weaker spikes", f"(difference {iv(interval('thinned zone', 'weaker spikes', 'median_over_T'))})")
on_page("weaker − random on the largest spike", f"on average {iv(interval('weaker spikes', 'random loss', 'largest'))}")
below = sum(r < w for r, w in zip(T["random loss"]["largest"], T["weaker spikes"]["largest"]))
on_page("single arrays", f"random loss lay below weaker spikes in {below} of 20 arrays")
for alpha in (1, 2, 3):
    t = aud["worlds"][f"alpha{alpha}"]["by_electrodes"]["32"]
    n = sum(d < min(a, b, c) for d, a, b, c in zip(t["dead zone"]["median_over_T"], t["weaker spikes"]["median_over_T"],
                                                   t["higher floor"]["median_over_T"], t["random loss"]["median_over_T"]))
    check(f"dead zone lowest of four in {n} of 20 arrays at power {alpha}: as line B7 says",
          n == aud["lines"]["B7"]["value"][f"alpha{alpha}_electrodes32"]["count"])
for loud in ("0", "0.3", "0.6"):
    on_page(f"total 50 µm zone at spread {loud}", f"{sig(100 * aud['zone_50um']['spread' + loud]['share_left'], 2)}%")
day = [c / 32 for c in T["day one"]["count"]]
on_page("audible cells per electrode on day one", f"{fx(min(day), 0)} to {fx(max(day), 0)} audible cells per electrode")

# ------------------------------------------------------------ bounds, each with its sentence, unrounded
print("\nBounds, against the unrounded values")
bounds = [
    ("“differ in their time per hop by 7.6% … over a 40-fold range” and line A1 (at most 10 %)", spread <= 0.10 and 20 / 0.5 == 40),
    ("“every other ratio moves by under 0.7%”", max(others) < 0.007),
    ("“No form comes near … less than half”: the lowest ratio is above 0.75 (line A5)", lowest >= 0.75),
    ("“within 10% only from 0.83 to 1.21 times that diameter”: sqrt(1.21) = 1.1 exactly at the ends",
     abs(math.sqrt(1.21) - 1.1) < 1e-12 and abs(math.sqrt(1 / 1.21) - 1 / 1.1) < 1e-12),
    ("“within 10% … for a radius under 0.290 mm at the fast flow”: 1 + a/length is at most 1.1 at the unrounded radius",
     1 + (H["fast"]["conduction_only_within_10_percent_below_mm"] / H["fast"]["blood_length_mm"]) <= 1.1 + 1e-12
     and fx(H["fast"]["conduction_only_within_10_percent_below_mm"], 3) == "0.290"),
    ("“… and under 0.658 mm at the slow flow”",
     1 + (H["slow"]["conduction_only_within_10_percent_below_mm"] / H["slow"]["blood_length_mm"]) <= 1.1 + 1e-12
     and fx(H["slow"]["conduction_only_within_10_percent_below_mm"], 3) == "0.658"),
    ("“2.57 times too hot at the fast flow and 1.69 times at the slow flow”",
     fx(1 + 4.55 / H["fast"]["blood_length_mm"], 2) == "2.57" and fx(1 + 4.55 / H["slow"]["blood_length_mm"], 2) == "1.69"),
    ("“moved it from 1.734 to 1.719 °C, under 1%”", (1.734 - 1.719) / 1.734 < 0.01),
    ("“For sucrose it is wrong by a factor of several thousand”", 3000 < 1 / share(1e-8, 200) < 10000),
    ("“200 to 300 vessels in the path”", 199.5 < lv / 2 * 0.8 < 200.5 and 299 < lv * surface / 4 < 302),
    ("“Over the twenty arrays the difference is …”: the interval lies wholly below −0.30 (line B2)", dead[2] < -0.30),
    ("“the higher floor and the weaker spikes are the same number on the same cells”",
     max(abs(a - b) for a, b in zip(T["higher floor"]["median_over_T"], T["weaker spikes"]["median_over_T"])) < 1e-9),
    ("“Fifteen of the sixteen lines hold. One failed”", None),
]
import importlib.util  # noqa: E402
spec = importlib.util.spec_from_file_location("make_results", os.path.join(HERE, "make_results.py"))
mr = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mr)
verdicts = {k: line["pass"] for k, line in mr.build()["lines"].items()}
for sentence, ok in bounds:
    if ok is None:
        ok = len(verdicts) == 16 and sum(verdicts.values()) == 15 and not verdicts["A7"]
    check(sentence, bool(ok))
on_page("the count of lines", "Fifteen of the sixteen lines hold")

# ------------------------------------------------------------ what must NOT be on the page
print("\nWhat must not be on the page")
# The practice section (with its hints and solutions) runs from its heading to "Further learning".
p0, p1 = page.index("\nPractice\n"), page.index("\nFurther learning\n")
practice, outside = page[p0:p1], page[:p0] + page[p1:]
check("the practice section was found, with six hints and six solutions",
      practice.count("\nHint\n") == 6 and practice.count("\nSolution\n") == 6, f"{practice.count(chr(10) + 'Hint' + chr(10))} hints")
everything = outside + "\n" + labels + "\n" + "\n".join(read(os.path.join(CODE, n)) for n in os.listdir(CODE) if n.endswith(".txt"))
lb6 = math.sqrt(kappa / (rho_b * c_b * 0.006)) * 1e3
answers = {"practice 1 (18.0 µs)": [f"{fx(540 / 30)} µs"],
           "practice 2 (blood length and radius at 0.006 per second)": [f"{fx(lb6, 2)} mm", f"{fx(lb6 / 2, 2)} mm"],
           "practice 3 (one-pass share at 250 cm² per gram)": [f"{sig(100 * share(3e-6, 250), 3)}%", f"{sig(100 * share(3e-6, 250), 2)}%"],
           "practice 4 (one eighth)": ["12.5%", "0.125", "one eighth", "1/8"],
           "practice 5 (halved flow, 300 W)": [f"{fx(300 / (0.025 * 4186 + 60), 2)} K", f"{fx(300 / (0.025 * 4186 + 60), 1)} K"]}
for name, texts in answers.items():
    check(f"the answer to {name} appears nowhere outside the practice section, in labels or outputs", not any(t in everything for t in texts), str(texts))
    check(f"the solution to {name} prints the computed answer", any(t in practice for t in texts), str(texts))
check("practice 2's solution prints the radius too", f"{fx(lb6 / 2, 2)} mm" in practice)
check("practice 5's solution prints the old rise beside the new one", f"{fx(300 / (0.05 * 4186 + 60), 2)} K" in practice)

# ------------------------------------------------------------ labs stay inside their frames
print("\nLabs stay inside their frames")
A_ = mr.build()["audible"]
vals = [x for w in ("alpha1", "alpha2", "alpha3") for e in ("e32", "e4") for m in ["day one"] + A_["mechanisms"]
        for x in (A_["worlds"][w][e][m]["medianOverT"][k] for k in ("median", "min", "max"))]
check("every median spike ÷ threshold of the count lab lies inside its axis, 1 to 2.8", 1 <= min(vals) and max(vals) <= 2.8, f"{min(vals)} {max(vals)}")
node = shutil.which("node")
if node:
    script = ("import('file:///' + process.argv[1].replace(/\\\\/g, '/')).then(m => { const v = [];"
              "for (const r of [10 ** -1.3, 10 ** 1.7]) for (const p of [1e-5, 1e-3]) for (const [f] of m.flows) v.push(m.riseBoth(p, r / 1000, f), m.riseConductionOnly(p, r / 1000), m.riseBloodOnly(p, r / 1000, f));"
              "console.log(JSON.stringify(v)); })")
    v = json.loads(subprocess.run([node, "-e", script, MODELS], capture_output=True, text=True, encoding="utf-8").stdout)
    check("every heat lab bar at the slider ends lies inside its axis, 10⁻⁷ to 10⁶ K", 1e-7 <= min(v) and max(v) <= 1e6, f"{min(v)} {max(v)}")
    both_max = max(v[0::3])
    check("the largest computed rise with conduction and blood is under 3 K (“a few kelvin at most”)", both_max < 3, str(both_max))
for word in ("4.6 ×", "20 to 25", "0.76 µm", "8-fold", "flat top", "the chain", "size ladder", "the bill", "14 mm gap conducts", "no measured slope"):
    check(f"“{word}” is not on the page", word not in page)

# ------------------------------------------------------------ sources read on 29 December 2026 (full pass)
print("\nSources read on 29 December 2026")
# Boyd & Kalu 1979 as used by Arbuthnott et al. 1980 (abstract, point 7): 5.7 and 4.6 m/s per um of outer diameter
on_page("the measured slope, groups I and alpha", "about 5.7 m/s for every micrometre of outer fibre diameter")
on_page("the measured slope, groups II, III and gamma", "about 4.6 m/s per µm in groups II, III and gamma")
on_page("the slope is attributed to Boyd and Kalu", "Boyd and Kalu 1979, measured, as used by Arbuthnott and colleagues 1980")
on_page("time per hop at 115 diameters, steeper slope", f"115 ÷ 5.7 = {fx(115 / 5.7, 1)} µs")
on_page("time per hop at 115 diameters, shallower slope", f"115 ÷ 4.6 = {fx(115 / 4.6, 1)} µs")
check("115 fibre diameters is Scurfield and Latimer's 1,150 µm at 10 µm", 1150 / 10 == 115)
on_page("Scurfield and Latimer's fibre, time per hop", f"1,150 ÷ 40.44 = {fx(1150 / 40.44, 1)} µs per hop")
on_page("Scurfield and Latimer's halved internodes", "from 1,150 to 575 µm lowered its speed from 40.44 to 31.91 m/s")
check("“a fall of a fifth, not a half”: 31.91 / 40.44 lies between 0.75 and 0.85", 0.75 < 31.91 / 40.44 < 0.85)
hops3 = [328.7 / 8.5, 302.7 / 12.6, 479 / 41.6]
check("the three hop times (20.2, 25.0, 28.4 µs) lie inside the mouse table's range", all(min(hops3) <= t <= max(hops3) for t in (115 / 5.7, 115 / 4.6, 1150 / 40.44)))
on_page("Waxman and Bennett's slope, as quoted", "a slope of 5.5 m/s per µm")
# Wu et al. 2012 Fig 3, read by eye
on_page("normal mice at 3 weeks, spacing by eye", "about 455 µm, read by eye from a chart")
on_page("normal mice at 3 weeks, speed by eye", "about 21 m/s, read by eye from a chart")
check("normal mice's time per hop, 455 / 21, rounds to 22 µs", round(455 / 21) == 22)
on_page("normal mice's time per hop printed", "about 22 µs")
check("“about a quarter shorter and its speed well under half”: 329/455 and 8.5/21", 0.68 < 328.7 / 455 < 0.78 and 8.5 / 21 < 0.45)
# Chestek et al. 2011
on_page("Chestek: amplitude per month", "fell by 2.4% a month on average")
on_page("Chestek: first two months", "by 37% on average in the first two months")
on_page("Chestek: recording days and implants", "recorded on 382 days over 3.6 to 31.7 months (4 arrays in 3 animals)")
# Wolf 2008 and 47 CFR 1.1310
on_page("Wolf 2008, the trio in its own words", "the limits of a 2 °C temperature increase, of 40 mW/cm2 heat flux, and of 1.6 mW/g of SAR are valid for most tissues in the body")
on_page("47 CFR 1.1310(c)", "sets 1.6 W/kg (which is 1.6 mW/g) averaged over any 1 g of tissue for the general public, between 100 kHz and 6 GHz")
on_page("Hartline and Colman named as unread", "Hartline and Colman (2007)")
banned = [m.start() for m in re.finditer(r"\bsafe\b|safely|the limit\b|allows\b|exceeds\b|without damage", page)]
check("no “safe”, “the limit”, “allows”, “exceeds”, “without damage” in our own words", not banned,
      "; ".join(page[max(0, i - 30):i + 30] for i in banned))
limits = [page[max(0, m.start() - 40):m.end() + 10] for m in re.finditer(r"limits?\b", page)]
allowed = ("the limits of a 2 °C", "is called a limit", "limited neuronal loss", "exposure limits")
check("“limit” appears only inside a paper's quoted words and in the Readiness line",
      all(any(a in s for a in allowed) for s in limits), " | ".join(limits))
check("“measured” is never said of a temperature of ours: the sentence that says so is on the page",
      "We found no measured temperature rise in tissue per milliwatt" in page and "No standard was read by us" in page)

print(f"\n{checks} checks, {len(failures)} failed")
if BREAK:
    print("(--break: a raw value was altered in memory, so this run is expected to fail)")
sys.exit(1 if failures else 0)
