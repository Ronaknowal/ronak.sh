"""check_claims.py [page-text.txt]

Ties the page's numbers to the saved results and can fail:
  1. recomputes the judged summaries (E1, E2, E3, E4) from raw-runs.json and compares them with results.json;
  2. checks that src/learn/data/spectral-results.js holds exactly what make_results.py makes of results.json;
  3. checks lab C's readings (spectral-model.js, through node) against world.readings on the same exact density;
  4. if a rendered page text is given, checks that each printed number stands in its sentence;
  5. checks the copied spike shape and the exact arithmetic printed in sections 4, 6 and 7.
Writes nothing into the repository.  Exit code 1 on any failure.
"""
import json
import os
import re
import subprocess
import sys

import numpy as np
from scipy.special import polygamma, digamma

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
CODE = os.path.join(ROOT, "public", "learn-code", "spectral")
sys.path.insert(0, CODE)
import world as W  # noqa: E402

FAIL = []


def ok(cond, what):
    print(("ok    " if cond else "FAIL  ") + what)
    if not cond:
        FAIL.append(what)


res = json.load(open(os.path.join(CODE, "results.json"), encoding="utf-8"))
raw = json.load(open(os.path.join(HERE, "raw-runs.json"), encoding="utf-8"))

# ---------------------------------------------------------------- 1. recompute from raw runs
STATS = ["band", "fwhm", "events", "share", "ratio"]
thr = {}
for q in (4.0, 1.0, 0.25):
    rows = [r for s in range(901, 906) for c in raw["e2_reference_%d.json" % s]["cells"] if c["ratio"] == q for r in c["sessions"]]
    thr[q] = {k: (np.quantile([r[k] for r in rows], 0.025), np.quantile([r[k] for r in rows], 0.975)) if k in ("band", "fwhm") else (None, np.quantile([r[k] for r in rows], 0.95)) for k in STATS}
worst = 0
for s, R in zip(range(2601, 2607), (1, 2, 4, 8, 16, 32)):
    for c in raw["e2_finals_%d_%g.json" % (s, R)]["cells"]:
        for k in STATS:
            lo, hi = thr[c["ratio"]][k]
            share = np.mean([(r[k] > hi) or (lo is not None and r[k] < lo) for r in c["sessions"]])
            saved = res["e2"]["cells"]["bursts|%g|%g" % (R, c["ratio"])]["power"][k]["share"]
            worst = max(worst, abs(share - saved))
ok(worst < 1e-12, "E2 powers recomputed from raw-runs.json (largest difference %.1e)" % worst)
# seen after the final runs: which way band power's flagged sessions went
low = high = 0
dirs = {}
for s, R in zip(range(2601, 2607), (1, 2, 4, 8, 16, 32)):
    for c in raw["e2_finals_%d_%g.json" % (s, R)]["cells"]:
        lo, hi = thr[c["ratio"]]["band"]
        n_lo, n_hi = sum(r["band"] < lo for r in c["sessions"]), sum(r["band"] > hi for r in c["sessions"])
        dirs["bursts|%g|%g" % (R, c["ratio"])] = (n_lo, n_hi)
        low, high = low + n_lo, high + n_hi
d = []
for c in raw["e2_controls_2607.json"]["cells"]:
    m = np.mean([r["share"] for r in c["sessions"]])
    d.append(abs(m - res["e2"]["cells"]["%s|%g" % (c["kind"], c["ratio"])]["mean"]["share"]["mean"]))
ok(max(d) < 1e-12, "E2 control shares recomputed")
worlds = [raw["e1_%d.json" % s] for s in range(2611, 2616)]
for arm in ("periodogram, Hann", "multitaper NW 4", "Welch 1 s"):
    m = np.mean([w["backgrounds"]["shallow"][arm]["sd_db"] for w in worlds])
    ok(abs(m - res["e1"]["table"]["shallow"][arm]["sd_db"]["mean"]) < 1e-12, "E1 spread of %s recomputed (%.4f)" % (arm, m))
e3 = [raw["e3_%d.json" % s] for s in range(2616, 2621)]
m = np.mean([np.mean([r["flank alpha"] for r in w["conditions"]["exponent 1.7"]]) - np.mean([r["flank alpha"] for r in w["conditions"]["base"]]) for w in e3])
ok(abs(m - res["e3"]["changes"]["exponent 1.7"]["flank alpha"]["mean"]) < 1e-12, "E3 flank change recomputed (%.4f)" % m)
ok(abs(raw["e4567_coherence_2609.json"]["independent"]["5"]["mean_c2"] - res["extras"]["coherence"]["independent"]["5"]["mean_c2"]) < 1e-15, "E4 value carried")
fails = [l["line"] for l in res["lines"] if not l["passed"]]
ok(fails == ["E1-d", "E2-a", "E5-c"], "failed lines are E1-d, E2-a, E5-c (%s)" % fails)

# ---------------------------------------------------------------- 2. the page's data file
js = open(os.path.join(ROOT, "src", "learn", "data", "spectral-results.js"), encoding="utf-8").read()
page = json.loads(js[js.index("= ") + 2:].rstrip().rstrip(";"))
ok(page["lines"] == res["lines"], "spectral-results.js carries the judged lines unchanged")
ok(abs(page["e1"]["matched"]["multitaper"]["mean"] - res["e1"]["matched"]["multitaper"]["mean"]) < 1e-5, "spectral-results.js carries E1 (rounded to 5 digits)")
bd = page["after"]["band_direction"]
ok(bd["low"] == low and bd["high"] == high and all(tuple((bd["cells"][k]["low"], bd["cells"][k]["high"])) == v for k, v in dirs.items()),
   "band power's low and high counts in spectral-results.js recomputed (%d low, %d high)" % (low, high))
ok(abs(page["e2"]["cells"]["bursts|32|1"]["power"]["share"]["share"] - res["e2"]["cells"]["bursts|32|1"]["power"]["share"]["share"]) < 1e-9, "spectral-results.js carries E2")

# ---------------------------------------------------------------- 3. lab C against the program
out = subprocess.run(["node", os.path.join(HERE, "check_labs.mjs")], capture_output=True, text=True, cwd=HERE)
lab = json.loads(out.stdout)
f = np.arange(0, 251, 0.5)
worst = 0
for row in lab:
    py = W.readings(f, W.aperiodic_target(f, row["chi"], row["off"], row["h"]))
    worst = max(worst, max(abs(py[k] - row["r"][k]) for k in py))
ok(worst < 1e-6, "lab C readings equal world.readings on the exact density (largest difference %.1e)" % worst)

# ---------------------------------------------------------------- 5. exact arithmetic and the copied shape
DB = 10 / np.log(10)
ok(abs(np.pi / np.sqrt(6) * DB - 5.570) < 5e-4 and abs(-np.euler_gamma * DB + 2.507) < 5e-4, "5.57 dB and -2.51 dB")
for k, sd, b in ((3, 2.73, -0.76), (5, 2.04, -0.45), (7, 1.70, -0.32), (15, 1.14, -0.15)):
    ok(abs(DB * np.sqrt(polygamma(1, k)) - sd) < 5e-3 and abs(DB * (digamma(k) - np.log(k)) - b) < 5e-3, "chi-square spread and bias for %d averages: %.2f, %.2f" % (k, sd, b))
sig = 7 / (2 * np.pi * 20)
ok(round(1000 * sig, 1) == 55.7 and round(1000 * sig * 2 * np.sqrt(2 * np.log(2))) == 131 and round(20 / 7, 2) == 2.86, "Morlet at 20 Hz, 7 cycles: 55.7 ms, 131 ms, 2.86 Hz")
ok(abs(2 ** -6 - 1 / 64) < 1e-15 and round(1 / np.log(2), 3) == 1.443, "1/64 and 1.443")
ok(W.test_copy(), "spikeshape.template equals the published function in text and output")
ok(round(W.trough_to_peak(0.6), 3) == 0.565, "trough-to-peak at width 0.6: 0.565 ms")

# ---------------------------------------------------------------- 4. numbers in their sentences
if len(sys.argv) > 1:
    text = open(sys.argv[1], encoding="utf-8").read()
    norm = re.sub(r"\s+", " ", text).replace("−", "-").replace("–", "-")
    E1, E2, E3, X = res["e1"], res["e2"], res["e3"], res["extras"]
    S = E1["table"]["shallow"]
    pc = lambda v: "%d" % round(100 * v)
    claims = [
        ("scattered by %.2f dB with 4 s records and %.2f dB with 16 s records" % (S["periodogram, Hann"]["sd_db"]["mean"], S["periodogram, Hann, 16 s"]["sd_db"]["mean"]), "section 4 spreads"),
        ("multitaper kept the two peaks apart in %s %% of records, Welch in %s %%" % (pc(E1["matched"]["multitaper"]["mean"]), pc(E1["matched"]["Welch"]["mean"])), "section 5 matched spread"),
        ("The smoothed periodogram reached %s %%: worse than Welch" % pc(E1["matched"]["smoothed"]["mean"]), "E1-d failed, said"),
        ("The rectangular window read +%.1f dB above its expected error" % E1["excess"]["periodogram, rectangular"], "leakage"),
        ("Multitaper with all seven tapers read +%.1f dB high" % E1["excess"]["multitaper NW 4"], "multitaper leakage"),
        ("the largest of 19 copies had a median of %.4f, against the reference threshold %.4f" % (E2["surrogate"]["median_max"], E2["surrogate"]["reference"]), "surrogates"),
        ("agreed in %d of %d sessions" % (E2["surrogate"]["agree"], E2["surrogate"]["n"]), "surrogate agreement"),
        ("line E2-a, which expected at most .10 for both rules, failed", "E2-a failed, said"),
        ("moved band power at 8-12 Hz by %+.2f dB" % E3["changes"]["exponent 1.7"]["band alpha 8-12"]["mean"], "opening, band power"),
        ("One line, E5-c, failed: we had asked that no point of the rise stand more than 1.5 times above a smooth curve", "E5-c failed, said"),
        ("the largest point stood %.2f times above" % max(X["spikes"]["peaks"]), "E5-c value"),
        ("trough-to-peak 0.565 ms", "spike width"),
        ("Of 29 lines, 26 passed; E1-d, E2-a, E5-c failed", "line count"),
        ("over all cells %d flagged sessions were too low and %d too high, %d and %d in the cell at %.2f (counts seen after the final runs)"
         % ((low, high) + dirs[max(dirs, key=lambda k: E2["cells"][k]["power"]["band"]["share"])] + (max(E2["cells"][k]["power"]["band"]["share"] for k in dirs),)), "band power directions"),
        ("it stays above it (%s)" % ("%.2f [%.2f, %.2f]" % tuple(E2["cells"]["bursts|32|4"]["power"]["share"][k] for k in ("share", "low", "high"))), "32 per second, ratio 4"),
        ("(%d %% higher)" % round(100 * (E2["surrogate"]["median_max"] / E2["surrogate"]["reference"] - 1)), "surrogate threshold difference"),
        ("the 16 s row: 30 records of 16 s per world, 150 in all", "16 s row count"),
        ("Over 1,000 records of 4 s (200 in each of five worlds)", "lab B record count"),
    ]
    for s, what in claims:
        ok(s.replace("−", "-").replace("–", "-") in norm, "%s: “%s”" % (what, s))
    for bad in ("undefined", "NaN", "Infinity", "[object"):
        ok(bad not in text, "no “%s” in the page text" % bad)

# ---------------------------------------------------------------- 6. full pass (Dec 2026): sources at their claims, new drawings
PAGE = os.path.join(ROOT, "src", "learn", "data", "topics", "spectral.jsx")
FIGB = os.path.join(ROOT, "src", "learn", "components", "lesson-labs", "spectral-reading-flow", "SpxFiguresB.jsx")
src = open(PAGE, encoding="utf-8").read()
figb = open(FIGB, encoding="utf-8").read()
refs = src.split('<H2>{"Technical references"}</H2>')[1].split("</section>")[0]
ok("[source]" not in src, "no bare [source] tag is left on the page")
sids = set(re.findall(r'<Src id="([a-z0-9]+)"', src)); rids = set(re.findall(r'<li id="ref-([a-z0-9]+)"', src))
ok(bool(sids) and sids <= rids, "every named source links to an entry of the technical references (%d sources; missing %s)" % (len(sids), sorted(sids - rids)))
ok("PMC8106550" in refs and "Abstract only" not in refs, "Donoghue et al. read in full and no longer listed as abstract only")
ok(all("href=" in li for li in re.findall(r'<li id="ref-[^"]+">.*?</li>', src, re.S)), "every anchored reference entry has a link to read it")
ok(all(n in refs for n in ("Not read (not in PMC; subscription only): Cohen", "Not read (Europe PMC served an error): Prerau", "Not read (the page only redirected): the FieldTrip tutorial")), "still-unread sources keep a short note in the technical references")
# the four ambiguous changes: recompute the 8-12 Hz change of each drawn spectrum (same formula as the drawing)
def amb(f, chi=2.0, off=0.0, h=0.5, fc=10.0, sd=1.2):
    return (f / 20.0) ** (-chi) * 10 ** (off / 10) * 10 ** (h * np.exp(-((f - fc) ** 2) / (2 * sd * sd)))
fs = 8 + 4 * np.arange(401) / 400
cases = {"peak lower": dict(h=0.3), "peak moved": dict(fc=11.8), "all lower": dict(off=-1.5), "line flatter": dict(chi=1.5)}
chg = {k: 10 * np.log10(amb(fs, **v).mean() / amb(fs).mean()) for k, v in cases.items()}
ok(all(v < -0.5 for v in chg.values()), "every drawn change lowers 8-12 Hz power by more than 0.5 dB: %s" % ", ".join("%s %.2f" % kv for kv in chg.items()))
ok(all(t in figb for t in ("['peak lower', { h: 0.3 }]", "['peak moved', { fc: 11.8 }]", "['all lower', { off: -1.5 }]", "['line flatter', { chi: 1.5 }]")), "the drawing uses the four settings recomputed here")
ok("<AmbiguityFigure />" in src and "<FieldSpreadFigure />" in src, "new drawings stand where the text walks through them")
print("%d failures" % len(FAIL))
sys.exit(1 if FAIL else 0)
