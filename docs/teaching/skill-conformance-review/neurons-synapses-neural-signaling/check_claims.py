"""python -B check_claims.py [page.txt]

Reads every number of the lesson back from the raw files.  Writes nothing into the
repository: results are rebuilt into a temporary folder and compared.

  1. finals.txt and signalling-results.js equal what make_results.py builds from runs/
  2. exact.stdout.txt and exact.json equal what exact.py prints now
  3. every final world was run with the frozen settings; frozen.json is what the settings
     search prints
  4. the labs' model (signalling-model.js) equals the Python arithmetic
  5. the success lines, recomputed here from the raw world files by other code
  6. sentences with a bound, checked on unrounded values
  7. with page.txt (the text of the built page): the printed numbers, the practice answers
     that must not be there, and the link targets
"""
import json
import math
import os
import re
import statistics
import subprocess
import sys
import tempfile

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
CODE = os.path.join(ROOT, "public", "learn-code", "signalling")
ENV = dict(os.environ, OMP_NUM_THREADS="1", PYTHONDONTWRITEBYTECODE="1")
faults = []


def check(ok, text):
    print(("  ok    " if ok else "  FAULT ") + text)
    if not ok:
        faults.append(text)


read = lambda *p: open(os.path.join(*p), encoding="utf-8").read()
med = statistics.median

print("1. results rebuilt from the raw runs")
with tempfile.TemporaryDirectory() as tmp:
    subprocess.run([sys.executable, "-B", os.path.join(HERE, "make_results.py"), tmp], check=True, env=ENV)
    check(read(tmp, "finals.txt") == read(CODE, "finals.txt"), "finals.txt is what make_results.py builds")
    check(read(tmp, "signalling-results.js") == read(ROOT, "src", "learn", "data", "signalling-results.js"),
          "signalling-results.js is what make_results.py builds")
R = json.loads(read(ROOT, "src", "learn", "data", "signalling-results.js").split("const results = ", 1)[1].rsplit(";\nexport default", 1)[0])

print("2. the exact arithmetic")
with tempfile.TemporaryDirectory() as tmp:
    for f in ("exact.py", "stairwell.py", "frozen.json"):
        open(os.path.join(tmp, f), "w", encoding="utf-8", newline="\n").write(read(CODE, f))
    out = subprocess.run([sys.executable, "-B", "exact.py"], cwd=tmp, env=ENV, capture_output=True, text=True, encoding="utf-8").stdout
    check(out.replace("\r\n", "\n") == read(CODE, "exact.stdout.txt").replace("\r\n", "\n"), "exact.stdout.txt is what exact.py prints")
    check(json.loads(read(tmp, "exact.json")) == json.loads(read(CODE, "exact.json")), "exact.json is what exact.py writes")
E = R["exact"]

print("3. frozen settings")
frozen = json.loads(read(CODE, "frozen.json"))
check(read(CODE, "settings.stdout.txt").strip().endswith("opposed " + json.dumps(frozen["opposed"])), "frozen.json is what the settings search printed")
worlds = {}
for kind, ws, ne in (("spread", range(3010, 3018), 16), ("aligned", range(3010, 3014), 8), ("opposed", range(3010, 3014), 8)):
    for w in ws:
        worlds[kind, w] = json.loads(read(CODE, "runs", f"world_{w}_{kind}_e{ne}.json"))
check(all(v["frozen"] == frozen[k[0]] for k, v in worlds.items()), f"all {len(worlds)} final worlds carry the frozen settings")
check(all(abs(v["sigma_bg"] - E["sigma_bg"]) < 1e-9 and v["r_stop"] == 15 for v in worlds.values()), "all final worlds: hash 28.95 uV, stop at 15 um")

print("4. the labs' model against the Python arithmetic")
L = json.loads(subprocess.run(["node", os.path.join(HERE, "check_labs.mjs")], capture_output=True, text=True, check=True).stdout)
law = lambda r, a: 60.0 * (50.0 / max(r, 15.0)) ** a
check(all(abs(v - law(r, a)) < 1e-9 for r, a, v in L["law"]), "amplitude law, with its stop")
def radius(t, a):
    return 0.0 if t > law(0, a) else 50.0 * (60.0 / t) ** (1.0 / a)
check(all(abs(v - radius(t, a)) < 1e-9 and abs(c - 4 / 3 * math.pi * radius(t, a) ** 3 * 3e-4) < 1e-9 for t, a, v, c in L["rad"]), "listening radius and cells inside")
for row in E["radius"]:
    for a in ("2", "3"):
        js = [x for x in L["rad"] if x[0] == row["threshold"] and x[1] == int(a)][0]
        check(abs(js[2] - row["radius"][a]) < 1e-9 and abs(js[3] - row["cells"][a]) < 1e-9, f"lab equals exact.py at {row['threshold']:.0f} uV, alpha {a}")
check(all(abs(v - (1 - (1 - p) ** n)) < 1e-12 and all(abs(x - math.comb(n, k) * p ** k * (1 - p) ** (n - k)) < 1e-12 for k, x in enumerate(ks) if k <= n)
          for p, n, v, ks in L["relay"]), "relay: at least one, and exactly k")
check(all(abs(m["ratio"] - (1 - pu ** 2 - (1 - pu) ** 2 / 10)) < 1e-12 and abs(m["chance"] - r * r * 180 * 0.001) < 1e-9
          and abs(m["seen"] - m["chance"] * m["ratio"]) < 1e-9 and abs(m["share"] - r * 0.001 * m["ratio"]) < 1e-12 for pu, r, m in L["merge"]), "merged unit")

print("5. the success lines, recomputed from the raw world files")
sp = [worlds["spread", w] for w in range(3010, 3018)]
pw = lambda runs, ne, arm, key="r2", first=None: [med(r["sweep"][str(ne)][arm][key][:first]) for r in runs]
def tint(v):
    n, m = len(v), sum(v) / len(v)
    sd = math.sqrt(sum((x - m) ** 2 for x in v) / (n - 1))
    h = {8: 2.365, 7: 2.447, 4: 3.182}[n] * sd / math.sqrt(n)
    return med(v), m - h, m + h
close = lambda a, b: abs(a - b) < 1e-9
d1 = [a - b for a, b in zip(pw(sp, 16, "units"), pw(sp, 16, "bands+level"))]
check(all(close(a, b) for a, b in zip(tint(d1), (R["lines"]["1"]["diff"][k] for k in ("median", "lo", "hi")))), f"line 1: {tint(d1)[0]:.4f}, interval {tint(d1)[1]:.4f} to {tint(d1)[2]:.4f}")
check(tint(d1)[0] <= 0.06 and tint(d1)[2] <= 0.10, "line 1 holds; the interval's upper end is not over .10")
d2 = [a - b for a, b in zip(pw(sp, 1, "units"), pw(sp, 1, "level"))]
won = sum(x > y for r in sp for x, y in zip(r["sweep"]["1"]["units"]["r2"], r["sweep"]["1"]["level"]["r2"]))
check(close(tint(d2)[0], R["lines"]["2"]["diff"]["median"]) and tint(d2)[0] >= 0.20 and won / 128 >= 0.9 and won == R["lines"]["2"]["ahead"][0], f"line 2 holds: {tint(d2)[0]:.4f}, ahead on {won} of 128")
d3 = [a - b for a, b in zip(pw(sp, 1, "units"), pw(sp, 1, "depth_split"))]
check(close(tint(d3)[0], R["lines"]["3"]["diff"]["median"]) and tint(d3)[0] > 0.10 and tint(d3)[1] > 0.10, f"line 3 fails, and its whole interval is over .10: {tint(d3)[0]:.4f} ({tint(d3)[1]:.4f} to {tint(d3)[2]:.4f})")
share = [(u - d) / (u - l) for u, d, l in zip(pw(sp, 1, "units"), pw(sp, 1, "depth_split"), pw(sp, 1, "level"))]
check(0.35 < min(share) and max(share) < 0.70 and 0.45 < med(share) < 0.55, f"'about half': shape's share {min(share):.3f} to {max(share):.3f}, median {med(share):.3f}")
ck = {k: pw([worlds[k, w] for w in range(3010, 3014)], 1, "crossings", "cos", 8 if k == "spread" else None) for k in ("spread", "aligned", "opposed")}
d4a, d4b = [a - s for a, s in zip(ck["aligned"], ck["spread"])], [o - s for o, s in zip(ck["opposed"], ck["spread"])]
check(close(tint(d4a)[0], R["lines"]["4a"]["diff"]["median"]) and tint(d4a)[0] >= 0.20, f"line 4a holds: {tint(d4a)[0]:.4f}")
check(close(tint(d4b)[0], R["lines"]["4b"]["diff"]["median"]) and tint(d4b)[0] >= 0.10 and tint(d4b)[1] > 0, f"line 4b fails, the spread world being the worse: {tint(d4b)[0]:.4f} ({tint(d4b)[1]:.4f} to {tint(d4b)[2]:.4f})")
lvl = [a - b for a, b in zip(pw([worlds["aligned", w] for w in range(3010, 3014)], 1, "level", "cos"), pw([worlds["aligned", w] for w in range(3010, 3014)], 1, "units", "cos"))]
check(tint(lvl)[1] > 0, f"aligned world, one electrode: level minus units {tint(lvl)[0]:.4f}, interval above 0 ({tint(lvl)[1]:.4f} to {tint(lvl)[2]:.4f})")
for K, want in (("8", True), ("16", None)):
    per = []
    for r in sp:
        ok = [u for e in r["quality"] for u in e[K] if u["expected"] >= 5]
        imp, pure = [u["short"] / u["expected"] for u in ok if u["purity"] < 0.5], [u["short"] / u["expected"] for u in ok if u["purity"] >= 0.8]
        if imp and pure:
            per.append(med(imp) - med(pure))
    t = tint(per)
    check(close(t[0], R["quality"][K]["diff"]["median"]) and close(t[1], R["quality"][K]["diff"]["lo"]), f"line 5 at K = {K}: {t[0]:.3f} ({t[1]:.3f} to {t[2]:.3f}) over {len(per)} worlds")
    if want:
        check(t[0] >= 0.40 and t[1] >= 0.40, "line 5 holds at K = 8, the whole interval over .40")
    else:
        check(t[1] < 0.40 < t[2], "at K = 16 the interval holds .40: it decides nothing, as the page says")
aud = [e["audible"] for r in sp for e in r["info"]]
A = R["audibility"]
check(med(aud) == A["median"] and 15 <= med(aud) <= 30 and A["caught"]["median"] >= 0.80 and 0.10 <= A["outside"]["median"] <= 0.25, f"line 6 holds: {med(aud)} cells, caught {A['caught']['median']:.3f}, outside {A['outside']['median']:.3f}")

print("6. sentences with a bound, on unrounded values")
b = {x["lo"]: x for x in E["band"]}
check(E["ratio"][3]["ratio"]["2"] > 1000, "'more than a thousand times smaller' at 50 um")
check(max(e["largest_uv"] for r in sp for e in r["info"]) <= 60 * (50 / 15) ** 2 < 667, "'no cell louder than 667 uV'")
check(R["check"]["AB"]["largest"] > 18000, "the spike of 18.5 mV without a stop")
check(R["planted"][-1]["owned_crossing_window"] < 0.5 * R["planted"][-1]["owned_trough_window"], "'less than half': the first window on a large, broad spike")
check(R["quality"]["8"]["under1Impure"] > 0.9, "the 1 % test passes nearly every impure unit")
check(all(x["level"]["2"] < 31 and x["level"]["3"] < 15.2 for x in E["floor"]) and E["floor"][-1]["level"]["1"] > 60, "the floor settles at alpha 2 and 3 and passes 60 uV at alpha 1")
check(abs(E["floor_tenth"] - E["floor"][2]["level"]["2"]) < 1.0 and E["floor"][2]["r_out"] == 400, "a tenth active at alpha 1 is 'close to' the alpha 2 floor at 400 um (within 1 uV)")
tie = R["check"]["alignedCrossTie"]
check(frozen["aligned"]["cross"] == {"1": 3.0, "8": 3.0} and all(0 < tie[n]["2"] - tie[n]["3"] < 0.005 for n in ("1", "8")),
      f"aligned crossing count: 2 x MAD beats the chosen 3 x MAD by {tie['1']['2'] - tie['1']['3']:.4f} and {tie['8']['2'] - tie['8']['3']:.4f}, both under the tie width .005")
LL = R["lines"]
alB, alC, opB = LL["4_aligned_bands+level_minus_units"], LL["4_aligned_crossings_minus_units"], LL["4_opposed_bands+level_minus_units"]
check(alB["lo"] > 0, "aligned: bands with the level ahead of units, interval above 0 ('did better still')")
check(alC["lo"] < 0 < alC["hi"] and opB["lo"] < 0 < opB["hi"], "aligned crossing count and opposed bands with the level: intervals hold 0 ('level with units, not settled')")
check(LL["4_opposed_level_minus_units"]["hi"] < 0 and LL["4_opposed_crossings_minus_units"]["hi"] < 0, "opposed: units 'clearly ahead' of the level and the crossing count (intervals below 0)")
check(LL["2"]["minusBest"]["lo"] > 0, "spread, one electrode: units ahead of the best no-sorting reading, interval above 0")
prov = read(CODE, "data-provenance.md")
z = lambda v, d: ("%.*f" % (d, v))[1:]   # a value under 1, printed without its leading zero
check("scored %s higher than the chosen 3 × MAD at one electrode (%s against %s) and\n%s higher at eight (%s against %s)"
      % (z(tie["1"]["2"] - tie["1"]["3"], 3), z(tie["1"]["2"], 4), z(tie["1"]["3"], 4), z(tie["8"]["2"] - tie["8"]["3"], 3), z(tie["8"]["2"], 4), z(tie["8"]["3"], 4)) in prov,
      "data-provenance.md states the tie at the end of the aligned crossing list, from the settings run")
SHIPPED = [os.path.join(CODE, f) for f in os.listdir(CODE) if os.path.isfile(os.path.join(CODE, f)) and f.endswith((".py", ".md", ".txt", ".json"))]
SHIPPED += [os.path.join(ROOT, "src", "learn", "data", "topics", "signalling.jsx")]
SHIPPED += [os.path.join(ROOT, "src", "learn", "components", "lesson-labs", "signalling-reading-flow", f) for f in ("SignalFigures.jsx", "SignalLabs.jsx", "SignalShared.jsx")]
for f in SHIPPED:
    t = read(f).lower()
    check("first design" not in t and "first_design" not in t and "everything measured" not in t, f"no 'first design' and no 'everything measured' in {os.path.basename(f)}")
check("P_rel" not in read(SHIPPED[-2]), "no raw 'P_rel' in the labs' source")
check(all(pw(sp, 1, "units")[i] > pw(sp, 1, "random_split")[i] + 0.2 for i in range(8)), "random split 'far below' the units in every world")
check(R["lines"]["2"]["ahead"][1] == 128 and R["quality"]["8"]["enough"] < R["quality"]["8"]["units"] / 2, "counts of electrodes and of units with too little expected")

if len(sys.argv) > 1:
    print("7. the built page")
    page = open(sys.argv[1], encoding="utf-8").read().replace("\u2212", "-").replace("\u00a0", " ")
    two = lambda v: ".00" if abs(v) < 0.005 else ("%.2f" % v).replace("0.", ".", 1) if abs(v) < 1 else "%.2f" % v
    s16, s1, c1 = R["sweep"]["16"], R["sweep"]["1"], R["cosine"]["1"]
    L, Q8, Q16 = R["lines"], R["quality"]["8"], R["quality"]["16"]
    sg = lambda v: ("+" if v >= 0.005 else "") + two(v)
    iv = lambda s: "%s to %s" % (two(s["lo"]), two(s["hi"]))
    al, opp, spr = c1["aligned"], c1["opposed"], c1["spread"]
    m = lambda s, a: two(s[a]["median"])
    alB, alC, opB = L["4_aligned_bands+level_minus_units"], L["4_aligned_crossings_minus_units"], L["4_opposed_bands+level_minus_units"]
    edge = round(A["ratioAtEdge"] / 10) * 10
    neg = lambda k, a: " and ".join(("%.3f" % v).replace("0.", ".", 1) for v in c1[k][a]["worlds"] if v < 0)
    tieGap = R["check"]["alignedCrossTie"]["1"]["2"] - R["check"]["alignedCrossTie"]["1"]["3"]
    # Hill, Mehta and Kleinfeld 2011 (read 29 Dec 2026): their worked example solved here, and their ratio 2f(1 - f) at purity .9
    hill_n, hill_t, hill_gap = 10 * 1000, 1000.0, 0.003 - 0.001
    hill_k = 2 * hill_gap * hill_n ** 2 / hill_t           # r = k (1 - f) f
    hill_f = (1 - math.sqrt(1 - 4 * 20 / hill_k)) / 2
    check(abs(hill_f - 0.05) < 0.005, f"Hill's worked example gives f of about 0.05 (solved: {hill_f:.4f})")
    # the connection drawing's response (SignalFigures.jsx connectionShape): peak 6.66 ms after its start, and a fall from
    # 80 % to 20 % of the peak in 16.22 ms, the decay time as Jouhanneau et al. define it. Solved here independently, then
    # the drawn curve exp(-u/td) - exp(-u/tr) is sampled finely and its peak time and fall time are measured.
    def cshape(u, tr, td): return math.exp(-u / td) - math.exp(-u / tr)
    def rise_for(tp, td):
        lo, hi = 0.01, td - 0.01
        for _ in range(80):
            r = (lo + hi) / 2
            lo, hi = (r, hi) if r * td / (td - r) * math.log(td / r) < tp else (lo, r)
        return (lo + hi) / 2
    def fall(tp, tr, td):
        top = cshape(tp, tr, td)
        u = [tp + i * 0.001 for i in range(200000)]
        v = [cshape(t, tr, td) / top for t in u]
        return next(t for t, y in zip(u, v) if y <= 0.2) - next(t for t, y in zip(u, v) if y <= 0.8)
    lo, hi = 4.0, 32.0
    for _ in range(40):
        td = (lo + hi) / 2
        lo, hi = (td, hi) if fall(6.66, rise_for(6.66, td), td) < 16.22 else (lo, td)
    td = (lo + hi) / 2; tr = rise_for(6.66, td)
    grid = [i * 0.001 for i in range(60000)]
    tpeak = max(grid, key=lambda t: cshape(t, tr, td))
    check(abs(tpeak - 6.66) < 0.01, f"connection drawing: peak {tpeak:.3f} ms after the start (6.66 wanted)")
    check(abs(fall(6.66, tr, td) - 16.22) < 0.01, f"connection drawing: 80 % to 20 % fall {fall(6.66, tr, td):.3f} ms (16.22 wanted; td {td:.2f}, tr {tr:.2f})")
    wanted = {
        # sources read on 29 December 2026: Markram 1997, Jouhanneau 2015, Henze 2000, Hill 2011
        "Markram contacts": "a connection had 4 to 8 such contacts, 5.5 on average",
        "Jouhanneau latency": "the response in B began 1.47 ± 0.14 ms later (mean ± SEM over 59 connections), was 0.43 ± 0.07 mV high on average, most of them under 0.5 mV, and 21.91% of A’s spikes gave no response at all",
        "Markram latency": "a latency of 1.7 ± 0.9 ms, a response of 1.3 ± 1.1 mV and failures in 14% of trials on average (means ± SD)",
        "Henze count": "a cylinder of 140 µm radius round the electrode holds about 1,100 neurons, and one of 50 µm, where spikes exceeded 60 µV, about 120 to 140",
        "Hill example": "that shows 20 short intervals has f of about 0.05",
        "connection drawing's shape": "the response is drawn with the measured time to peak, 6.66 ms after its start, and decay time from 80 % to 20 % of the peak, 16.22 ms, of the same study",
        "Jouhanneau decay, as defined there": "decay time, from 80 % to 20 % of the peak, 16.22 ± 1.24 ms",
        "connection failures, reasoning marked": "which several terminals per connection would explain [ours: a reading, not tested here]",
        "Hill ratio": "for a unit of purity .9 that is %s, beside the" % two(2 * 0.1 * 0.9),
        # the opening
        "opening, one electrode": "wins clearly on one electrode (%s against %s for a bare level)" % (m(s1, "units"), m(s1, "level")),
        "opening, best no-sorting reading": "Against the best reading that sorts nothing, the depth bands with the level, the lead is smaller: %s (%s), and units were ahead on %d of %d electrodes"
            % (two(L["2"]["minusBest"]["median"]), m(s1, "bands+level"), *L["2"]["aheadBest"]),
        "opening, sixteen": "trails the units by only %s (%s against %s)" % (two(L["1"]["diff"]["median"]), m(s16, "bands+level"), m(s16, "units")),
        "opening, aligned": "beats units on a single electrode (%s against %s); there the depth bands with the level do better still (%s), and the crossing count is level with units (%s)"
            % (m(al, "level"), m(al, "units"), m(al, "bands+level"), m(al, "crossings")),
        "only results not quoted are a simulation": "Every result on this page that is not quoted from a source is a simulation of ours",
        # sections 1 and 5
        "terms explained in section 5": "The same event inside and outside the cell (the band, the threshold and the edge of earshot are explained in section 5)",
        "audible median": "%g cells in the median, from %d to %d" % (A["median"], A["min"], A["max"]),
        "threshold": "the threshold came to %.0f µV after the band" % A["threshold"]["median"],
        "caught": "Of the audible cells’ own spikes, %.0f%% were detected" % (100 * A["caught"]["median"]),
        "outside": "%.0f%% of all detections belonged to cells outside the audible set" % (100 * A["outside"]["median"]),
        "hash": "the hash is %.1f µV r.m.s. before the band (r.m.s., root mean square" % E["sigma_bg"],
        "listening radius defined": "the distance at which a spike that the band does not shave just equals the threshold",
        "band at 300": "%.1f%% less tissue" % (100 * b[300]["loss2"]),
        "band at 150 and 500": "Put the lower corner at 150 Hz and the loss is %.1f%%; at 500 Hz it is %.1f%%" % (100 * b[150]["loss2"], 100 * b[500]["loss2"]),
        "edge ratio": "about %d to 1" % edge,
        "floor at 1,600": "%.1f µV at 1,600 µm" % E["floor"][-1]["level"]["1"],
        "a tenth active": "gives %.1f µV, close to our α = 2 floor (%.1f µV at 400 µm)" % (E["floor_tenth"], E["floor"][2]["level"]["2"]),
        # section 6
        "line 5": "by %s (95%% t interval over the eight worlds %s)" % (two(Q8["diff"]["median"]), iv(Q8["diff"])),
        "units with enough": "Only %d of %s units had 5 or more" % (Q8["enough"], f"{Q8['units']:,}"),
        "K16 enough": "With 16 units per electrode it was %d of %s, and there the same comparison decides nothing: its interval runs from %s to %s"
            % (Q16["enough"], f"{Q16['units']:,}", two(Q16["diff"]["lo"]), two(Q16["diff"]["hi"])),
        "Yger, cut back to the ledger": "one group reports error rates for its own sorter of 4.8% for large spikes in tissue outside the body (2.7% for a reference classifier), 15.2% for small spikes there (11.1%), and 67.8% for small spikes in the living animal (64.0%) [source: Yger and colleagues 2018, who write that the higher the waveform, the lower the error rate]",
        # section 7
        "settings searched, random split excepted": "Every setting of every reading except the random split, which as a control takes the units’ number of groups, was searched",
        "line 1": "Units minus the depth bands with the level: a median of %s over worlds, 95%% t interval %s" % (two(L["1"]["diff"]["median"]), iv(L["1"]["diff"])),
        "line 2": "Units minus the level: %s (%s), and units were ahead of the level on %d of %d single electrodes" % (two(L["2"]["diff"]["median"]), iv(L["2"]["diff"]), *L["2"]["ahead"]),
        "section 7, best no-sorting reading": "Against the best no-sorting reading the lead is smaller, %s (%s), and units were ahead on %d of %d" % (two(L["2"]["minusBest"]["median"]), iv(L["2"]["minusBest"]), *L["2"]["aheadBest"]),
        "line 3": "The difference is %s (%s)" % (two(L["3"]["diff"]["median"]), iv(L["3"]["diff"])),
        "aligned, level": "In the aligned worlds the level scored %s on a single electrode and units %s: the level ahead by %s (%s, four worlds)"
            % (m(al, "level"), m(al, "units"), two(L["4_aligned_level_minus_units"]["median"]), iv(L["4_aligned_level_minus_units"])),
        "aligned, bands with the level": "The depth bands with the level did better still, %s, ahead of units by %s (95%% t interval %s)" % (m(al, "bands+level"), two(alB["median"]), iv(alB)),
        "aligned, crossing count and line 4a": "The crossing count scored %s there, level with units (%s, %s, not settled), and %s above its own score in the spread worlds"
            % (m(al, "crossings"), sg(alC["median"]), iv(alC), two(L["4a"]["diff"]["median"])),
        "the tie at the list end": "(2 × MAD, the lowest we tried, scored %s higher on the settings world, within our tie width of .005; the list was not widened below 2)" % ("%.3f" % tieGap)[1:],
        "aligned crossing count at 10 x MAD": "10 × MAD it scored %s on that world" % two(R["check"]["alignedCrossAt10"]),
        "line 4b": "the crossing count scored %s in the opposed worlds and %s in the spread ones, a difference of %s (%s) where we had said"
            % (m(opp, "crossings"), m(spr, "crossings"), two(L["4b"]["diff"]["median"]), iv(L["4b"]["diff"])),
        "opposed": "In the opposed worlds units stay clearly ahead of the level and the crossing count on one electrode (%s against %s and %s), but the depth bands with the level are level with them (%s; %s, interval %s, not settled)"
            % (m(opp, "units"), m(opp, "level"), m(opp, "crossings"), m(opp, "bands+level"), sg(opB["median"]), iv(opB)),
        "kinds figure, values drawn at 0": "is drawn at 0 (the spread worlds’ crossing count %s, their level %s and random split %s; the opposed worlds’ random split %s, the last two shown only in the lab below)"
            % (neg("spread", "crossings"), neg("spread", "level"), neg("spread", "random_split"), neg("opposed", "random_split")),
        "kinds figure, colours": "Amber: detections grouped into units or depth groups; blue: readings with no grouping step.",
        "shape's share": "Taken as a share of the units’ lead over the level on one electrode, the depth split reaches about half",
        # the answer's table
        "table, aligned": "one electrode, aligned worlds: level %s, units %s; bands with the level %s; crossing count %s, level with units" % (m(al, "level"), m(al, "units"), m(al, "bands+level"), m(al, "crossings")),
        "table, sixteen": "16 electrodes: %s against %s for units, a gap of %s" % (m(s16, "bands+level"), m(s16, "units"), two(L["1"]["diff"]["median"])),
        "table, one electrode": "units %s, bands with the level %s, level %s, crossing count %s; in the opposed worlds bands with the level %s, level with units at %s"
            % (m(s1, "units"), m(s1, "bands+level"), m(s1, "level"), m(s1, "crossings"), m(opp, "bands+level"), m(opp, "units")),
        # the programs and Readiness
        "re-derived hash, without process words": "With the integral of the 0.35 ms waveform in place of the hash’s own 0.6 ms one, the hash would be %.1f µV; it is %.1f µV" % (E["level_narrow_integral"], E["sigma_bg"]),
        "re-derived edge, with its reason": "not the 182 µV the wrong waveform gave, and the edge of earshot in section 1 is about %d to 1, not 550 to 1" % edge,
        "Readiness": "with sixteen electrodes the depth bands with the level trail sorted units by %s (%s against %s); on one electrode units lead clearly (%s against %s for the bands with the level, %s for the level and %s for the crossing count); and where a neighbourhood moves together the level alone beats units on one electrode (%s against %s), and there the depth bands with the level do better still (%s) while the crossing count is level with units (%s)"
            % (two(L["1"]["diff"]["median"]), m(s16, "bands+level"), m(s16, "units"), m(s1, "units"), m(s1, "bands+level"), m(s1, "level"), m(s1, "crossings"),
               m(al, "level"), m(al, "units"), m(al, "bands+level"), m(al, "crossings")),
    }
    for name, text in wanted.items():
        check(text in page, f"page prints {name}: {text}")
    body = page.split("\nPractice\n")[0]
    for name, text in {"practice 2 radius": "26.6", "practice 2 cells": "23.6 cells", "practice 3 chance": "150 short", "practice 3 ratio": "ratio of .40",
                       "practice 3 second": "0.16", "practice 4": "3.45", "practice 4 chance": ".487"}.items():
        check(text not in page, f"{name} ({text}) is not on the page")
    check("recording" in body and "No recording is used" in body, "the page says that no recording is used")
    for bad in ("review", "coordinator", "version", "draft", "first author", "Users", "AppData"):
        check(bad.lower() not in page.lower(), f"process word or local path absent: {bad}")
    for bad in ("the one failure", "perfect sorting", "counted rival", "uncounted rival", "loudness ladder", "mostly amplitude", "evidence for a steep law"):
        check(bad not in page, f"withdrawn phrase absent: {bad}")
    for bad in ("SpyKING", "retina", "37 cells", "22 cells", "24 cells", "optimal", "visual cortex", "lower spike size", "cut-off in microvolts",
                "Everything measured", "Measured as a share", "first design", "73.1", "-73"):
        check(bad not in page, f"withdrawn detail, process word or practice 6 answer absent: {bad}")
    labels = json.load(open(os.path.join(os.path.dirname(sys.argv[1]), "labels.json"), encoding="utf-8"))
    files = ("choose_settings.py",)   # file names the page shows on purpose
    a, z2 = "The simulation, in one file", "Three things in these programs were wrong"
    check(page.count(a) == 1 and page.count(z2) == 1, "the programs' part of the page is found")
    bare = page.split(a)[0] + "\n" + page.split(z2)[1]   # the programs' own code and outputs are left out
    for f in files:
        bare = bare.replace(f, "")
    raw = re.findall(r"\S*[A-Za-z0-9]_[A-Za-z0-9]\S*", bare + "\n" + "\n".join(labels))
    check(not raw, f"no raw underscore in the page text or the drawings' labels: {raw[:5]}")
    measured = [x for x in re.split(r"(?<=[.!?])\s+|\n", bare + "\n" + "\n".join(labels)) if "measur" in x.lower()]
    # within one clause: words joined by spaces and commas only; two sourced phrases are let through: "a simulation,
    # not a measurement" (Pedreira's assumption) and "a measured pair" (a table cell that the page text runs into the cell before it)
    near = re.compile(r"measur\w*(?:[ ,]+[\w’'-]+){0,6}?[ ,]+(?:simulat|ours\b)|(?:simulat\w*|\bours|\bour|\bwe)(?:[ ,]+[\w’'-]+){0,6}?[ ,]+measur")
    said = [x for x in measured if near.search(x.lower().replace("not a measur", "not a").replace("a measured pair", "a pair"))]
    check(not said, f"'measured' is never said of our simulation ({len(measured)} sentences with the word; flagged: {said[:3]})")
    check(bool(near.search("everything measured on this page is a simulation of ours")), "the 'measured' test catches the withdrawn sentence")
    refs = page.split("Technical references")[1].split("Readiness and next study")[0]
    check(not re.search(r"\d+:e?\d+", refs), "no volume or page number in the references (none was confirmed on an opened page)")
    nav = read(ROOT, "src", "learn", "data", "generated", "navigation.js")
    links = json.load(open(os.path.join(os.path.dirname(sys.argv[1]), "links.json"), encoding="utf-8"))
    for href in links:
        if href.startswith("/learn/topic/"):
            check(f'"id":"{href.split("/")[-1].split("#")[0]}"' in nav, f"link target exists: {href}")
        elif href.startswith("/learn-code/"):
            check(os.path.isfile(os.path.join(ROOT, "public", href.lstrip("/"))), f"file exists: {href}")
print(f"\n{len(faults)} fault(s)")
sys.exit(1 if faults else 0)
