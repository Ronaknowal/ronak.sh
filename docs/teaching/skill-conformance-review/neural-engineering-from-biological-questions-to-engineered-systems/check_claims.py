"""python -B check_claims.py

Checks every number the lesson prints against the raw scores and the programs.
Runs on a plain Windows console, needs no scratchpad, writes nothing into the
repository (one temporary file, removed again), and takes a few seconds: it
reruns only ladder.py. The finals and sweeps are NOT rerun; their saved outputs
are recomputed from the raw scores of every world.

Reads:
  public/learn-code/neuroeng/      programs, saved outputs, worlds.json, sweeps.json
  src/learn/data/neuroeng-*.js     what the page imports
  src/learn/data/topics/neural-engineering-questions.jsx and the lab components
  rendered-page.txt, rendered-labels.txt   the text of the BUILT page and the
                                   labels of its drawings (written by check_page.mjs)
Bounds ("below", "at least", "within", "about N points") are tested UNROUNDED.
"""
import io
import json
import math
import os
import re
import subprocess
import sys
import tempfile
import numpy as np

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
CODE = os.path.join(ROOT, "public", "learn-code", "neuroeng")
DATA = os.path.join(ROOT, "src", "learn", "data")
LABS = os.path.join(ROOT, "src", "learn", "components", "lesson-labs", "neuroeng-reading-flow")
read = lambda *p: io.open(os.path.join(*p), encoding="utf-8").read()
faults, count = [], 0


def check(name, ok, detail=""):
    global count
    count += 1
    if not ok:
        faults.append(name)
    print(("  ok    " if ok else "  FAIL  ") + name + (f"   [{detail}]" if detail and not ok else ""))


T = {4: 2.776, 19: 2.093}
def stats(v):
    """Computed as the programs compute it (NumPy mean, sample SD, t factor), so that a value which
    lies half-way between two printed digits rounds here as it does in their saved outputs."""
    a = np.asarray(v, dtype=float)
    return float(a.mean()), float(T[len(a) - 1] * a.std(ddof=1) / np.sqrt(len(a))), float(a.min()), float(a.max())
acc = lambda v: f"{abs(v):.3f}".replace("0.", ".", 1)
pm = lambda v: f"{acc(stats(v)[0])} ± {acc(stats(v)[1])}"
def signed(v, d=3):
    return ("−" if v < 0 else "+") + f"{abs(v):.{d}f}".replace("0.", ".", 1)
diffpm = lambda v, d=3: f"{signed(stats(v)[0], d)} ± " + f"{stats(v)[1]:.{d}f}".replace("0.", ".", 1)

rows = json.loads(read(CODE, "worlds.json"))
sweeps = json.loads(read(CODE, "sweeps.json"))
col = lambda k: [r[k] for r in rows]
page = read(DATA, "topics", "neural-engineering-questions.jsx")
text = read(HERE, "rendered-page.txt").replace("\u00a0", " ")
labels = read(HERE, "rendered-labels.txt")
flat = re.sub(r"\s+", " ", text)

# ------------------------------------------------------------------ 1. saved outputs
print("\n1. Saved outputs are what the programs print, and agree with the raw scores")
run = subprocess.run([sys.executable, "-B", os.path.join(CODE, "ladder.py")], capture_output=True, text=True,
                     encoding="utf-8", env={**os.environ, "OMP_NUM_THREADS": "1"})
check("ladder.py runs and prints exactly ladder.stdout.txt", run.returncode == 0 and run.stdout == read(CODE, "ladder.stdout.txt"))

finals = read(CODE, "finals.txt")
check("the finals used seeds 7680 to 7699 and 20 worlds", "FINALS: 20 worlds, seeds 7680-7699" in finals and [r["seed"] for r in rows] == list(range(7680, 7700)))
names = {"no model: tap the muscle, stop": "no_model_{t}", "always the commonest answer (the floor)": "most_common_{t}",
         "chain order + predicted times": "rule_predicted_{t}", "chain order + ONE learned cut": "rival_cut_{t}"}
for n in (100, 400, 1600, 6400):
    names[f"look-up on times, {n} past"] = f"chart_times_{{t}}_{n}"
    names[f"look-up on yes/no only, {n} past"] = f"chart_answered_{{t}}_{n}"
    names[f"LINE fitted to records, {n} past"] = f"rival_line_{{t}}_{n}"
for n in (100, 400, 1600):
    names[f"share look-up refused, {n} past"] = f"refused_{{t}}_{n}"
blocks = finals.split("-- the place the records do NOT hold (link 4) --")
bad = []
for tag, block in (("seen", blocks[0]), ("unseen", blocks[1])):
    for label, key in names.items():
        m, h, lo, hi = stats(col(key.format(t=tag)))
        got = re.search(re.escape(label) + r"\s+([\d.]+) \+/-([\d.]+)\s+\[([\d.]+) \.\. ([\d.]+)\]", block)
        # printed to three places: a printed value may differ from the unrounded one by half a unit of the last place
        if not got or any(abs(float(g) - v) > 0.00050001 for g, v in zip(got.groups(), (m, h, lo, hi))):
            bad.append(label)
check("all 38 rows of finals.txt follow from worlds.json (mean, half-width, range)", not bad, "; ".join(bad[:2]))
d = [a - b for a, b in zip(col("rule_predicted_seen"), col("chart_times_seen_400"))]
m, h, _, _ = stats(d)
check("the paired line of finals.txt follows from worlds.json", f"{m:+.4f} +/-{h:.4f}  ->  [{m - h:+.4f}, {m + h:+.4f}]" in finals)
check("all three rules fixed beforehand passed", "ALL THREE: YES" in finals)
a, b = finals.index("SUCCESS RULES"), finals.index("ALL THREE: YES") + len("ALL THREE: YES")
check("the page shows the judged rules exactly as finals.txt has them", finals[a:b].replace("\r\n", "\n") in page.replace("\r\n", "\n"))

out = read(CODE, "worlds.stdout.txt")
bad = []
for label, key in (("walk the chain, yes/no only, seen", "walk_whether_seen"), ("look-up on yes/no, own neighbours, seen", "chart_answered_own_k_seen_400"),
                   ("walk the chain, yes/no only, unseen", "walk_whether_unseen"), ("LINE fitted to records, 400 past", "rival_line_seen_400")):
    m, h, _, _ = stats(col(key))
    got = re.search("  " + re.escape(label) + r"\s+([\d.]+) \+/-([\d.]+)   ([\d. ]+)\n", out)
    if not got or abs(float(got.group(1)) - m) > 0.00050001 or abs(float(got.group(2)) - h) > 0.00050001 or got.group(3).split() != [f"{x:.3f}" for x in col(key)]:
        bad.append(label)
check("worlds.stdout.txt follows from worlds.json", not bad, "; ".join(bad))
out = read(CODE, "sweeps.stdout.txt")
bad = []
for name in ("share", "speed"):
    for e in sweeps[name]:
        for key, label in (("chart_answered_seen", "look-up, yes/no"), ("chart_times_seen", "look-up, times"),
                           ("rule_predicted_seen", "walk, predicted times"), ("rule_cut_seen", "walk, one learned cut")):
            m, h, _, _ = stats(e[key])
            block = out[out.index(f"{name} {e['setting']:.2f} "):]
            got = re.search("   " + re.escape(label) + r"\s+([\d.]+) \+/-([\d.]+)   ([\d. ]+)\n", block)
            if not got or abs(float(got.group(1)) - m) > 0.00050001 or abs(float(got.group(2)) - h) > 0.00050001 or got.group(3).split() != [f"{x:.3f}" for x in e[key]]:
                bad.append(f"{name} {e['setting']} {label}")
check("sweeps.stdout.txt follows from sweeps.json", not bad, "; ".join(bad[:3]))

fd, tmp = tempfile.mkstemp(suffix=".js")
os.close(fd)
made = subprocess.run([sys.executable, "-B", os.path.join(HERE, "make_results.py"), tmp], capture_output=True, text=True)
same = made.returncode == 0 and io.open(tmp, encoding="utf-8").read() == read(DATA, "neuroeng-results.js")
os.remove(tmp)
check("neuroeng-results.js is exactly what make_results.py builds from the raw scores", same, made.stderr[-200:])

# ------------------------------------------------------------------ 2. the opening and the centre
print("\n2. Familiar arms (section 8.2), the two-by-two and the answer")
S = lambda k: col(k)
walk, chart = S("rule_predicted_seen"), S("chart_times_seen_400")
dw = [a - b for a, b in zip(walk, chart)]
check("8.2: look-up on times " + pm(chart), f"look-up on the times of the replies names the blocked place in {pm(chart)}" in flat)
check("8.2: the model " + pm(walk), f"reaches {pm(walk)}" in flat)
check("8.2: paired " + diffpm(dw), f"World by world the difference is {diffpm(dw)}" in flat)
m, h, _, _ = stats(dw)
check("the whole interval of that difference lies below zero (unrounded)", m + h < 0, f"{m + h:.5f}")
check("the same interval lies inside one point (unrounded)", abs(m - h) < 0.01 and abs(m + h) < 0.01)
tap, floor = S("no_model_seen"), S("most_common_seen")
check("8.2: tapping " + acc(stats(tap)[0]) + " below the floor " + acc(stats(floor)[0]) + " (unrounded)",
      stats(tap)[0] < stats(floor)[0] and f"Tapping the muscle scores {acc(stats(tap)[0])}" in flat and f"below the {acc(stats(floor)[0])}" in flat)
dt = [a - b for a, b in zip(tap, floor)]
m, h, _, _ = stats(dt)
check("8.2: that difference is " + diffpm(dt) + " and its interval reaches zero (unrounded)", f"The paired difference is {diffpm(dt)}, an interval that reaches zero" in flat and m + h >= 0)
whether = S("chart_answered_seen_400")
dc = [a - b for a, b in zip(chart, whether)]
dr = [a - b for a, b in zip(walk, S("walk_whether_seen"))]
do = [a - b for a, b in zip(chart, S("chart_answered_own_k_seen_400"))]
for label, d_, where in (("chart", dc, "points to the chart"), ("rule", dr, "to the rule")):
    n = round(100 * stats(d_)[0])
    check(f"'about {n} points' {where}: within half a point of the unrounded gain", abs(100 * stats(d_)[0] - n) < 0.5 and f"about {n} {where}" in flat.replace("points to the rule", "to the rule") or f"about {n} points {where.replace('points ', '')}" in flat, f"{100 * stats(d_)[0]:.2f}")
check("the page says 12 for the chart and 13 for the rule", round(100 * stats(dc)[0]) == 12 and round(100 * stats(dr)[0]) == 13 and round(100 * stats(do)[0]) == 9)
check("8.2: 12, or 9 with its own search, and 13, the last two marked as scored after the final run",
      "worth about 12 points to the chart, or 9 once the yes/no chart gets its own search of neighbours, and about 13 to the rule; those last two figures were scored after the final run" in flat)
check("answer: 9 and 13 marked as scored after the final run", "(9 once the yes/no chart had its own search) and about 13 to the rule (both scored after the final run)" in flat)
check("closing table: both after-the-finals rows marked, with the yes/no chart's own search",
      f"chart {acc(stats(whether)[0])} ({acc(stats(S('chart_answered_own_k_seen_400'))[0])} with its own search *) to {acc(stats(chart)[0])}; rule {acc(stats(S('walk_whether_seen'))[0])} * to {acc(stats(walk)[0])}; * scored after the final run" in flat)
check("readiness: asking when 'helps a chart as well as a rule', not 'as much as'", "helps a chart as well as a rule" in flat and "as much as a rule" not in flat)
check("the two-by-two prints all four cells and both paired gains", all(x in flat for x in (pm(whether), pm(chart), pm(S("walk_whether_seen")) + " *", pm(walk), diffpm(dc), diffpm(dr) + " *")))
check("the yes/no chart with its own search is printed, with its smaller gain", pm(S("chart_answered_own_k_seen_400")) in flat and diffpm(do) in flat and f"about {round(100 * stats(do)[0])} points and not 12" in flat)
check("the page says which two rows were scored after the finals", "were not in the final run" in flat and "scored after the finals" in flat)
check("the third rule is said to have been judged on the chart alone", "was judged on the chart alone" in flat)
check("100 records serve the chart as well as 6,400 (within half a point, unrounded)", abs(stats(S("chart_times_seen_100"))[0] - stats(S("chart_times_seen_6400"))[0]) < 0.005)
vals = [stats(S(k))[0] for k in ("chart_answered_seen_400", "chart_answered_own_k_seen_400", "walk_whether_seen", "rival_cut_seen")]
check("'between .85 and .91' holds unrounded for the yes/no ways and the learned cut", all(0.85 <= v <= 0.91 for v in vals), str(vals))
check("the fitted line is the lowest way that looks at the whole arm", stats(S("rival_line_seen_400"))[0] < min(vals))

# ------------------------------------------------------------------ 3. the unrecorded place
print("\n3. The place the records do not hold")
zero = [k for k in rows[0] if "unseen" in k and (k.startswith("chart_") and "refuse" not in k or k.startswith(("no_model", "most_common")))]
check(f"every look-up, the tap and the floor score exactly 0 there in every world ({len(zero)} rows)", len(zero) >= 11 and all(r[k] == 0 for r in rows for k in zero))
line, model = S("rival_line_unseen_400"), S("rule_predicted_unseen")
check("the line " + pm(line) + " and the model " + pm(model), f"It reaches {pm(line)}" in flat and f"The walk on predicted times reaches {pm(model)}" in flat)
check("the page says the .000 is true of look-up only", "That .000 is true of look-up only" in flat)
check("'one assumption about structure, not a model'", "one assumption about structure, not a model" in flat)
check("the model's worlds 'stay within' the printed range (unrounded)", f"its worlds stay within {acc(min(model))} to {acc(max(model))}" in flat)
cuts = col("line_cut_400")
high = [v for v, c in zip(line, cuts) if c >= 1.4]
low = [v for v, c in zip(line, cuts) if c < 1.4]
check("the line by its kept cut: the split into 16 and 4 worlds and both ranges",
      set(c for c in cuts if c >= 1.4) == {1.4, 1.6} and max(c for c in cuts if c < 1.4) <= 1.2 and
      f"In the {len(high)} worlds where its search kept a cut of 1.4 or 1.6 ms, the line scores {acc(min(high))} to {acc(max(high))}" in flat and
      f"In the other {len(low)}, where it kept 1.2 ms or less, it scores {acc(min(low))} to {acc(max(low))}" in flat)
check("that observation is marked as made after the finals", "We saw this after the finals; it is an observation, not a test" in flat)
zeros = sum(1 for c in col("cut_best") if c == 0)
check(f"the learned cut was 0 in {zeros} of 20 worlds", f"in {zeros} of 20 worlds its search kept a cut of 0" in flat)
check("the untested explanation is marked untested", "We did not test that explanation" in flat)
check("steadiness is limited to the forms that were run", "a statement about the forms we ran" in flat)
dl = [a - b for a, b in zip(model, line)]
check("paired model minus line there: " + diffpm(dl), diffpm(dl) in flat)
ru, rs = S("refused_unseen_400"), S("refused_seen_400")
check("the refusal: " + pm(ru) + " at a cost of " + pm(rs), f"refuses {pm(ru)} of the arms" in flat and f"also refusing {pm(rs)} of familiar arms" in flat)
check("the refusal at 100 and 1,600 records", all(pm(S(k)) in flat for k in ("refused_unseen_100", "refused_seen_100", "refused_unseen_1600", "refused_seen_1600")))

# ------------------------------------------------------------------ 4. the sweeps
print("\n4. The two sweeps")
sh = {e["setting"]: e for e in sweeps["share"]}
sp = {e["setting"]: e for e in sweeps["speed"]}
mean = lambda v: float(np.mean(v))
check("share sweep: .989 at share 0 and .577 at share 1", acc(mean(sh[0.0]["chart_answered_seen"])) == ".989" and acc(mean(sh[1.0]["chart_answered_seen"])) == ".577"
      and "look-up on yes/no scores .989" in flat and "At a share of 1 it scores .577" in flat)
check("0.35 is said to be picked by hand, in the rules, in the table and in the heading", flat.count("picked by hand") >= 2 and "hand-picked setting" in flat)
check("every row of both sweep tables is on the page", all(pm(e[k]) in flat for name in ("share", "speed") for e in sweeps[name] for k in e if k.endswith("_seen")))
check("the two ways that use the clock 'stay near .99' across the share sweep (unrounded, within .985 to .995)",
      all(0.985 <= mean(e[k]) <= 0.995 for e in sweeps["share"] for k in ("chart_times_seen", "rule_predicted_seen")))
base = mean(sp[0.0]["rule_predicted_seen"])
for spread, n in ((0.1, 14), (0.2, 25)):
    lost = 100 * (base - mean(sp[spread]["rule_predicted_seen"]))
    check(f"predicted times lose {n} points at a spread of {int(spread * 100)}% (unrounded {lost:.2f})", abs(lost - n) < 0.5)
check("the obligation table and the answer both carry 14 and 25", flat.count("14 points") >= 2 and "25 at 20%" in flat)
check("at 10% the predicted times are below look-up on yes/no (unrounded)", mean(sp[0.1]["rule_predicted_seen"]) < mean(sp[0.1]["chart_answered_seen"]))
check("look-up on times 'does not move' in the speed sweep (all within .005, unrounded)", max(mean(e["chart_times_seen"]) for e in sweeps["speed"]) - min(mean(e["chart_times_seen"]) for e in sweeps["speed"]) < 0.005)
check("the sweeps are said to be five other worlds", "five other worlds (seeds 101 to 105" in flat and "25 at 20% (five worlds, seeds 101 to 105)" in flat)
four = [mean(sh[0.0][k]) for k in ("chart_answered_seen", "chart_times_seen", "rule_predicted_seen", "rule_cut_seen")]
check("at share 0 the four ways lie within half a point of one another (unrounded)", max(four) - min(four) < 0.005 and "the four ways lie within half a point of one another" in flat, str(four))
d0 = [a - b for a, b in zip(sh[0.0]["rule_cut_seen"], sh[0.0]["rule_predicted_seen"])]
m0, h0, _, _ = stats(d0)
check("at share 0 asking when costs the rule half a point (cut kept at 0, i.e. yes/no; interval excludes 0; rounds to half a point) and the chart nothing",
      all(c == 0 for c in sh[0.0]["cut_kept"]) and m0 - h0 > 0 and 0.0025 <= m0 < 0.0075 and "worth nothing to the chart and cost the rule half a point" in flat
      and abs(mean(sh[0.0]["chart_times_seen"]) - mean(sh[0.0]["chart_answered_seen"])) < 0.0025, f"{m0:.4f} +/- {h0:.4f}")

# ------------------------------------------------------------------ 5. the decade chart
print("\n5. The decade chart")
e, gamma, t_open, cm = 1.602176634e-19, 20e-12, 1.0e-3, 0.9e-6
q_spike = cm * math.pi * (20e-6 * 100) ** 2 * 80e-3
lad = run.stdout
num = lambda pattern: float(re.search(pattern, lad).group(1))
check("charge of one spike: 0.905 pC in ladder.py, on the page and in the chart", abs(num(r"at least ([\d.]+) pC") - q_spike * 1e12) < 5e-4 and "at least 0.905 pC" in flat and "one spike: a floor, at least 0.9 pC" in labels)
for mv, n in ((20, 2262), (50, 905), (65, 696), (110, 411)):
    got = q_spike / (gamma * mv * 1e-3 * t_open)
    check(f"{n:,} openings at {mv} mV: arithmetic, ladder.py and the page's table", round(got) == n and re.search(rf"drive\s+{mv} mV.*openings\s+{n}\b", lad) is not None and f"{mv} mV" in flat and f"{n:,}" in flat)
spans = {"charge": (math.log10(q_spike / e), "6.75"), "voltage of one spike": (math.log10(80e-3 / 116e-6), "2.84"), "time": (math.log10(185e-3 / 1e-3), "2.27"),
         "distance": (math.log10(0.8 / 1e-9), "8.90"), "across the membrane": (math.log10(80e-3 / 50e-3), "0.20")}
for name, (value, shown) in spans.items():
    check(f"{name}: {shown} decades in the arithmetic, in ladder.py and on the chart", f"{value:.2f}" == shown and shown in lad and f"{name}: {shown} decades" in labels)
check("with the table's 77.58 mV the span is 2.83, and the page says so", f"{math.log10(77.58e-3 / 116e-6):.2f}" == "2.83" and "77.58 mV it is 2.83" in flat)
check("the outside anchor carries 116 µV, 64 units and two mice, on the chart and in the text", "outside: 116 µV (64 units, 2 mice)" in labels and "116 ± 26 µV" in flat and "64 units in two mice" in flat)
check("the across-membrane bar is marked as two choices on the chart itself", "two choices of ours, not a measurement" in labels)
check("'heart cell' stands on the chart itself, twice, and in lab B", "one opening, heart-cell channel: 1 fC" in labels and "one opening: 1 ms (heart cell)" in labels and "heart-cell" in read(LABS, "NeuroLabs.jsx"))
check("the 185 ms carries its condition", "a warning a fixed 1,500 ms before the signal (a fixed foreperiod)" in flat and "185 ± 21 ms in 18 adults" in flat)
check("the spike's amplitude carries its cells and temperature, both kinds of cell", "77.58 ± 2.27 mV from threshold to peak in 17 regular-spiking cells" in flat and "22 to 24 °C" in flat and "88.58 ± 1.37 mV in 21 bursting cells" in flat)
check("rest to peak 98.2 mV follows from the three table values", f"{(-39.76 + 77.58 + 60.35):.1f}" == "98.2" and "98.2 mV" in flat)
OK_FLOOR = r"\bnot\b|never|no floor|as well|Turning|ceiling|at least 411|roughly a thousand"
near = [m.group(0) for m in re.finditer(r"[^.]*\bfloor\b[^.]*", flat) if re.search(r"count|openings", m.group(0))]
check("every sentence that joins 'floor' with the count or the openings denies or separates them", all(re.search(OK_FLOOR, s) for s in near), " | ".join(s.strip()[:70] for s in near if not re.search(OK_FLOOR, s)))
# the zoom drawing (full pass, 29 Dec 2026): its ratios follow from the choices, and the distance bar is its two ends
check("the arm is 40,000 cell bodies and a cell body 20,000 pores (0.8 m, 20 µm, 1 nm)", round(0.8 / 20e-6) == 40000 and round(20e-6 / 1e-9) == 20000
      and "The arm is 40,000 cell bodies long, and a cell body is 20,000 pores across [ours]" in flat)
check("the distance bar's 8.90 decades are pore to arm, the two ends of the zoom", f"{math.log10(0.8 / 1e-9):.2f}" == "8.90" and "the pore and the arm" in flat)
check("the zoom drawing is on the page with its walk-through", '<Figure id="zoom">' in read(LABS, "NeuroFigures.jsx") and "The middle panel enlarges that one cell" in flat)
# Carter and Bean 2009 (read 29 Dec 2026): sodium entry ratios, all above 1, so the capacitive charge is a floor
cb = {"cortical pyramidal": (1.24, 0.29, 8), "Purkinje": (2.00, 0.61, 7), "cortical interneurons": (1.98, 0.55, 5)}
# Caillet et al. 2022 (read 30 Dec 2026), Appendix 1 table 3: cat spinal motor neuron somata 25-90 um; the page's 20 um sphere is smaller
caillet = (25.0, 90.0)
check("Caillet's cat motor neuron somata (25 to 90 µm) are larger than the 20 µm choice, and the page says so with species and table",
      caillet[0] > 20 and "in cats, the studies gathered in one survey measured the cell bodies of spinal motor neurons at 25 to 90 µm across" in flat
      and "Caillet and colleagues 2022, Appendix 1, table 3" in flat and "25 to 90 µm over the reference studies" in flat)
check("Carter and Bean's three ratios all exceed 1", all(m > 1 for m, _, _ in cb.values()))
check("the ratios stand on the page with SD, n, age and temperature",
      "1.24 ± 0.29 times the least that the cell’s own capacitance and swing demand in pyramidal cells of the cortex (mean ± SD, 8 cells)" in flat
      and "2.00 ± 0.61 in Purkinje cells of the cerebellum (7 cells) and 1.98 ± 0.55 in interneurons of the cortex (5 cells)" in flat
      and "mice 14 to 20 days old and recorded at 37 °C" in flat and "we do not multiply its" in flat)
check("every source is named at its claim: no bare [source] tag", "[source]" not in flat and "[source]" not in labels)
check("the unread Friesen paper is named as unread, and nothing rests on it", "Unread, so nothing here rests on it: Friesen" in flat)
scales = read(DATA, "neuroeng-scales.js")
check("the page's spans are computed from their ends, not typed", "Math.log10(high / low)" in scales and not re.search(r"6\.75|2\.84|8\.90|2\.27", page))

# ------------------------------------------------------------------ 6. devices and wording
print("\n6. Devices, obligations and wording")
for needle, why in (("“may be available”", "the implant figure keeps its hedge"), ("“still uncertain”", "the recruitment order is quoted as open"),
                    ("That paper did not itself measure the order", "that paper is said not to have measured the order"),
                    ("“was originally considered to inhibit local neuronal elements”", "DBS: considered to inhibit"),
                    ("“dissociates inputs and outputs”", "DBS: the review's own proposal"), ("“sometimes over 100 ms after the end of stimulation”", "DBS: inhibition outlasting the pulses"),
                    ("Stopping is itself a claim, and it needs a measurement", "stopping is itself a claim"), ("makes no statement about switching off", "the review says nothing about switching off"),
                    ("They are our frame for these lessons, not an established standard", "the obligations are called this module's frame"),
                    ("Nothing on this page is a claim about treatment", "the page disclaims clinical claims")):
    check(why, needle in flat)
for o in ("What the dial really does", "What else could produce the reading", "Where the description stops, with a number", "How it stops, and what remains after"):
    check(f"obligation as worded by the review: {o}", o in flat)
check("the three devices are tabled as assumed / measured / still open", all(h in flat for h in ("assumed", "measured", "still open")) and flat.count("Still open") >= 3)
banned = ["worth trusting", "survive", "defensible", "used for decades", "never been settled", "cost most of", "lost most of", "is safe", "safely", "barely moves” is", "1.96"]
check("no judgement word about a real device, and no 1.96", not [w for w in banned if w in flat], str([w for w in banned if w in flat]))
process = re.compile(r"review|coordinator|\bversions?\b|first author|Users|AppData|scratchpad|(?-i:\bN\d\b)|research\.md|frozen", re.I)
shipped = [("built page", flat), ("page source", page)]
shipped += [(n, read(LABS, n)) for n in sorted(os.listdir(LABS))]
shipped += [(n, read(DATA, n)) for n in ("neuroeng-results.js", "neuroeng-scales.js")]
shipped += [(n, read(CODE, n)) for n in sorted(os.listdir(CODE)) if n.endswith((".py", ".md", ".txt", ".json"))]
hits = [f"{n}: {m.group(0)}" for n, text in shipped for m in [process.search(text)] if m]
check("no process word or local path in the built page or any shipped file", not hits, "; ".join(hits))
check("intervals are named as t intervals", "95% t interval over 20 simulated worlds" in flat and "95% t interval over five" in flat)
check("links are numbered j, and 'station' is not used for them", "numbered j" in flat.replace("  ", " ") or "numbered" in flat and "station" not in flat.lower())
later = "Hodgkin-Huxley & Leaky Integrate-and-Fire Models"
check("Hodgkin is absent from the built page (but for the title of the later lesson, linked twice)", flat.count("Hodgkin") == flat.count(later) <= 2 and "Not read" not in flat, str(flat.count("Hodgkin")))
check("the first program is said to be unchanged but for the first line of its description", "unchanged but for the first line of its description" in flat and read(CODE, "pilot_chain.py").startswith('"""Pilot: can'))
lat = re.search(r"LAT_BASE = ([\d.]+).*\nLAT_STEP = ([\d.]+)", read(CODE, "clinic.py")); win = re.search(r"FIXED_WINDOW = ([\d.]+)", read(CODE, "clinic.py")).group(1)
check("the walk-through of clinic.py carries the program's own base, step and window", f"{lat.group(1)} ms, plus {lat.group(2)} ms for each link beyond the muscle" in flat and f"lies within window, {win} ms, of predicted_time(j)" in flat and "not run here" in flat)
check("the inside spike of the decade chart is drawn as a choice (diamond)", "shape: 'diamond', text: `inside: about" in read(LABS, "NeuroFigures.jsx"))
check("the 21 ms of the reaction is called a spread, not an SD", "spread: 21e-3" in read(DATA, "neuroeng-scales.js") and "sd: 21e-3" not in read(DATA, "neuroeng-scales.js"))
check("the spike cells are of wild-type mice; the implant's music result is a judged quality with active electrodes", "cortex of wild-type mice" in flat and "judged sound quality for music still improving up to 10 active electrodes" in flat)
check("the first, wrong version is shown with its three scores", 'file="pilot_chain.py"' in page and all(x in read(CODE, "pilot_chain.stdout.txt") for x in ("0.938", "0.844", "0.827")) and all(x in flat for x in (".827", ".844", ".938")))
p2 = read(HERE, "pilots", "pilot_chain2.stdout.txt")
check("the second version's numbers (.833, two of five worlds believing every reply) are in the records", "0.833" in p2 and p2.count("99.0") - 1 == 2 or "margin kept: [99.0, 0.6, 99.0, 0.6, 2.4]" in p2)
check("the third version's validation curve stays at 1.0 from 0.6 to 2.4 ms", "np.float64(0.99), np.float64(1.0), np.float64(1.0), np.float64(1.0), np.float64(1.0), np.float64(1.0)]  (on-chain rule)" in read(CODE, "wrong_world_round3.stdout.txt"))
research = read(HERE, "research.md")
check("the reviewer's figures quoted on the page are in the review kept in research.md", all(x in research for x in (".991 ± .002 | .988 ± .002", ".973 ± .003 | .978 ± .003", "refuses 45% ± 18", "1.4%")) and all(x in flat for x in (".991 and .988", ".973 and .978", "45% ± 18", "1.4%")))

# ------------------------------------------------------------------ 7. rivals named, practice not answered
print("\n7. The simple rivals stand wherever the page concludes; practice answers stay in their solutions")
cut = lambda a, b: flat[flat.index(a):flat.index(b)]
parts = {"opening": cut("Start here", "1. The parts you need"), "section 8 in plain words": cut("8. Where does each way win?", "8.1 Reading the results"),
         "section 8.2": cut("8.2 Arms of kinds the records hold", "8.3 A place the records"), "section 8.3": cut("8.3 A place the records", "9. What does an engineered"),
         "section 9": cut("9. What does an engineered", "10. Three real devices"), "answer and closing table": cut("11. The answer", "Run it yourself"),
         "readiness": flat[flat.index("Readiness and next study"):]}
# The opening states the result in plain words; its numbers are printed in section 8.2 (gradual rewrite, Dec 2026).
check("opening: look-up is named, in plain words, as level with working it out on familiar arms",
      "looking up similar past arms in a chart works as well as working the answer out from how the arm is built" in parts["opening"])
check("opening: tapping the muscle is named against always guessing the commonest answer", "Tapping the muscle alone is no better than always guessing the commonest answer" in parts["opening"])
check("opening: the straight line and its one fact about order are named for the unrecorded kind",
      "one plain fact about the arm (its parts lie in a row), given to a straight line drawn through the past cases, does most of the work" in parts["opening"])
check("opening: no measured score is printed before its statistics are explained", re.search(r"\.\d{3}|±", parts["opening"]) is None)
check("section 8 in plain words names look-up, tapping, the floor and the line before any number",
      all(x in parts["section 8 in plain words"] for x in ("look-up on the times does as well as the walk on predicted times", "Tapping the muscle alone does no better than always naming the commonest answer", "a straight line fitted to the records, told only that the links lie in order, gets most of the way", "look-up can never be right")))
for name in ("section 8.2", "section 8.3", "section 9", "answer and closing table", "readiness"):
    check(f"{name}: look-up is named with a score", "look-up" in parts[name].lower() and re.search(r"\.99\d|\.000", parts[name]) is not None)
for name in ("opening", "section 8 in plain words", "section 8.3", "answer and closing table", "readiness"):
    check(f"{name}: the fitted line is named", "line" in parts[name])
for name in ("opening", "section 8 in plain words", "section 8.2", "answer and closing table", "readiness"):
    check(f"{name}: tapping the muscle is named against the floor", "apping the muscle" in parts[name] and ("floor" in parts[name] or "commonest answer" in parts[name]))
body = flat[:flat.index("All five need paper only")]
for answer in ("7.0 ms", "11.0", "14.0 ms", "names link 5", "one more than the number of links"):
    check(f"practice answer '{answer}' appears only inside a solution", answer not in body and answer not in labels and flat.count(answer) >= 1)

# ------------------------------------------------------------------ 8. the gradual-teaching structure (Dec 2026)
print("\n8. One idea at a time: every term defined before use, every section closed, new numbers recomputed")
body_src = page[page.index('<H2>{"Start here"}</H2>'):page.index('<H2>{"Glossary"}</H2>')]
gloss = re.findall(r"^  \['([^']+)', '([^']+)', '", page[page.index("const glossary = ["):page.index("export default")], re.M)
check("the glossary lists every term with its section (at least 50 terms)", len(gloss) >= 50, str(len(gloss)))
def first_use(term):
    """The first use of `term` (plural allowed) in the body source, and its bold definition. Not counted as uses:
    link texts (titles of other lessons), program identifiers (world.records), and a subsection heading whose
    own text defines the term before the next heading ("1.1 A neuron", then "A <strong>neuron</strong> is")."""
    pat = re.escape(term) + r"(?:s|es)?"
    strong = re.search(r"<strong>(?:the |a |an )?" + pat + r"</strong>", body_src, re.I)
    for use in re.finditer(r"(?<![\w.-])" + pat + r"(?![\w-]|\.\w)", body_src, re.I):
        i = use.start()
        if body_src.rfind("<a ", 0, i) > body_src.rfind("</a>", 0, i):
            continue
        h = body_src.rfind("<H3>", 0, i)
        if h > body_src.rfind("</H3>", 0, i) and strong:
            nxt = min([k for k in (body_src.find("<H2>", i), body_src.find("<H3>", i)) if k > 0] or [len(body_src)])
            if i < strong.start() < nxt:
                continue
        return use, strong
    return None, strong
early, missing = [], []
for term, where in gloss:
    use, strong = first_use(term)
    if not strong:
        missing.append(term)
    elif use is not None and use.start() < strong.start():
        early.append(f"{term} @ …{body_src[max(0, use.start() - 40):use.start() + 20]!r}")
check("every glossary term is defined in bold in the body", not missing, ", ".join(missing))
check("no glossary term is used in the body before its bold definition", not early, " | ".join(early[:4]))
heads = [(m.start(), m.group(1)) for m in re.finditer(r'<H2>\{"([^"]+)"\}</H2>', page)]
def section_of(pos):
    name = None
    for at, h in heads:
        if at <= pos:
            name = h
    return name
wrong = []
for term, where in gloss:
    _, strong = first_use(term)
    if strong:
        h = section_of(page.index('<H2>{"Start here"}</H2>') + strong.start())
        want = "Start here" if where == "Start here" else where.split(".")[0] + "."
        if not h.startswith(want):
            wrong.append(f"{term}: defined under {h}, glossary says {where}")
check("the glossary names the section where each term is defined", not wrong, "; ".join(wrong[:3]))
for n in range(1, 11):
    a = page.index(f'<H2>{{"{n}. ')
    b = page.index("<H2>", a + 5)
    part = page[a:b]
    check(f"section {n} has a check-yourself question and a key idea", "<Checkpoint " in part and "<Key>" in part)
check("check-yourself answers use the site's Checkpoint (a native details disclosure)", "<details><summary>Show explanation</summary>" in read(ROOT, "src", "learn", "components", "lesson-labs", "LessonElements.jsx"))
check("the page opens with Start here, a list of goals and the map", page.index('<H2>{"Start here"}</H2>') < page.index("What you will learn:") < page.index("<MapFigure />") < page.index('<H2>{"1. The parts you need"}</H2>'))
primer = page[page.index('<H2>{"1. The parts you need"}</H2>'):page.index('<H2>{"2. ')]
check("the primer has one block, with its drawing, for each of the six parts",
      all(f in primer for f in ("<NeuronFigure />", "<CordFigure />", "<SpikeFigure />", "<NerveFigure />", "<JunctionFigure />", "<MuscleFigure />")) and primer.count("<H3>") == 6)
check("statistics are explained (8.1) before the first ± of a result", flat.index("half of a 95% t interval") < flat.index(pm(S("chart_times_seen_400"))))
check("the recap has five points and comes before the glossary", page.count("<li>", page.index('<H2>{"Recap"}</H2>'), page.index('<H2>{"Glossary"}</H2>')) == 5)
# new numbers of the primer and the first plain sections, recomputed
v, arm = 49.0, 0.8
check("section 2: 0.8 m at 49 m/s is 16.3 ms, 4.9 cm in one millisecond, 8.2 ms at twice the speed",
      f"{1e3 * arm / v:.1f}" == "16.3" and f"{v * 1e-3 * 100:.1f}" == "4.9" and f"{1e3 * arm / (2 * v):.1f}" == "8.2"
      and "0.8 m ÷ 49 m/s = 16.3 ms" in flat and "the spike covers 4.9 cm" in flat and "0.8 m ÷ 98 m/s = 8.2 ms" in flat and "about 16 ms from shoulder to hand" in flat)
check("the travel drawing marks 0.4 m at 8.2 ms and 0.8 m at 16.3 ms", all(x in labels for x in ("8.2 ms", "16.3 ms", "0.4 m", "0.8 m")))
check("section 1.3: 'about 78 mV' is the measured 77.58 mV rounded", round(77.58) == 78 and "the swing from threshold to peak was about 78 mV" in flat)
check("the spike drawing marks rest −60.35, threshold −39.76 and peak 37.82 mV (threshold + amplitude)",
      f"{-39.76 + 77.58:.2f}" == "37.82" and all(x in labels for x in ("−60.35", "−39.76", "37.82")))
check("section 3: 80 mV is 690 times 116 µV, 2.84 decades", f"{80e-3 / 116e-6:.0f}" == "690" and "80 mV is 690 times 116 µV" in flat and "a factor of 690 is 2.84 decades" in flat)
check("section 3: 40,000 is a little over four decades", 4 < math.log10(40000) < 4.7 and "40,000 is a little over four decades" in flat)
check("section 5: the forearm's predicted time is 1.0 + 1.2 × 2 = 3.4 ms", f"{1.0 + 1.2 * 2:.1f}" == "3.4" and "1.0 + 1.2 × 2 = 3.4 ms" in flat)
m, h, _, _ = stats(whether)
check("8.1: the worked reading of look-up on yes/no (mean, half-width, interval ends, per 100)",
      f"Look-up on yes/no scores {pm(whether)}" in flat and f"about {round(100 * m)} of every 100" in flat and f"between {acc(m - h)} and {acc(m + h)}" in flat)
check("the interval drawing shows the same mean, half-width and world range", f"mean {acc(m)}" in labels and f"± {acc(h)}" in labels and f"between {acc(min(whether))} and {acc(max(whether))}" in labels)
check("8.1 check-yourself: +.005 ± .008 runs from −.003 to +.013 and reaches below zero", round(0.005 - 0.008, 3) == -0.003 and round(0.005 + 0.008, 3) == 0.013 and "runs from −.003 to +.013" in flat)
check("section 6 check-yourself: the upper arm's predicted time is 4.6 ms", f"{1.0 + 1.2 * 3:.1f}" == "4.6" and "its predicted time is 4.6 ms" in flat)
check("8.2: at share 1 look-up on yes/no falls to .577 (the sweep), said in the main path", acc(mean(sh[1.0]["chart_answered_seen"])) == ".577" and "at a share of 1 look-up on yes/no falls to .577" in flat)
check("no clinical or patient claim crept into the new sections", not re.search(r"\b(treat(s|ed|ment)? (the|a) patient|cure|diagnos(e|is) (the|a) patient|safe for)\b", flat, re.I))

print(f"\n{count - len(faults)} of {count} checks passed")
if faults:
    print("FAILED:\n  " + "\n  ".join(faults))
    sys.exit(1)
print("All claims hold.")
