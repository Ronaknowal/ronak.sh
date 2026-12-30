"""Checks of the lesson Action Potential Propagation and Myelinated Axon Conduction.
Run from the repository root:
    python docs/teaching/skill-conformance-review/action-potential-propagation-and-myelinated-axon-conduction/check_claims.py [page-text.txt]
1. hhlib.py equals the Hodgkin-Huxley lesson's copy (checksum).
2. propagation-results.js equals what make_results.py writes now (into a temporary folder).
3. The success lines fixed before the finals, judged from the saved program outputs.
4. Numbers of the page's sentences, recomputed from the raw outputs, found in the rendered text
   (when a rendered page text is given).
5. One speed from each job that ran before the last change to axonsim.py, repeated now.
6. Practice answers recomputed, and searched for in the page text, the outputs and the lab data.
Exits with status 1 on any failure. Writes nothing into the repository."""
import hashlib, json, math, os, re, subprocess, sys, tempfile, glob

sys.stdout.reconfigure(encoding="utf-8")
ROOT = os.getcwd()
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ROOT, "public", "learn-code", "propagation")
fails = []


def check(ok, text):
    print(("PASS " if ok else "FAIL ") + text)
    if not ok:
        fails.append(text)


def J(name):
    return json.load(open(os.path.join(SRC, name), encoding="utf-8"))


# 1 ------------------------------------------------------------------ hhlib copy
ours = open(os.path.join(SRC, "hhlib.py"), "rb").read()
theirs = open(os.path.join(ROOT, "public", "learn-code", "firing", "hhlib.py"), "rb").read()
check(ours == theirs, f"hhlib.py equals public/learn-code/firing/hhlib.py byte for byte (md5 {hashlib.md5(ours).hexdigest()})")

# 2 ------------------------------------------------------------------ results file
with tempfile.TemporaryDirectory() as tmp:
    os.makedirs(os.path.join(tmp, "src", "learn", "data"))
    os.makedirs(os.path.join(tmp, "public", "learn-code"))
    link = os.path.join(tmp, "public", "learn-code", "propagation")
    import shutil
    shutil.copytree(SRC, link)
    subprocess.run([sys.executable, os.path.join(HERE, "make_results.py")], cwd=tmp, check=True, capture_output=True)
    new = open(os.path.join(tmp, "src", "learn", "data", "propagation-results.js"), encoding="utf-8").read()
old = open(os.path.join(ROOT, "src", "learn", "data", "propagation-results.js"), encoding="utf-8").read()
check(new == old, "propagation-results.js is what make_results.py writes from the saved outputs")

# 3 ------------------------------------------------------------------ success lines
e1, e2, wu, maps = J("e1_bare.json"), J("e2_diameter.json"), J("wu.json"), J("maps.json")
e3 = [r for g in range(4) for r in J(f"e3_spacing_{g}.json")["rows"]]
fine = J("e3_fine.json")
cond = [r for r in e3 if r["max_slope"] is not None]
steep = max(r["max_slope"] for r in cond)
for c in ("6.3", "18.5"):
    roots = [r["v_per_root"] for r in e1["diam"][c]]
    check(max(roots) / min(roots) - 1 < 1e-3, f"U1 v/sqrt(D) equal within 0.1 % at {c} C (spread {max(roots)/min(roots)-1:.2e})")
check(e1["passive"]["at_5_lambda"] < 0.01, f"U2 passive peak at 5 lambda_m below 1 % ({e1['passive']['at_5_lambda']:.2e})")
temps = [r for r in e1["temp"]]
last = [r["celsius"] for r in temps if r["v"] is not None][-1]; first = [r["celsius"] for r in temps if r["v"] is None][0]
check(first - last <= 0.5 + 1e-9, f"U3 failure temperature found to 0.5 C (between {last} and {first})")
check(0.85 <= e2["exp_wrapped"] <= 1.15, f"W1 wrapped exponent between 0.85 and 1.15 ({e2['exp_wrapped']:.4f})")
check(e2["crossing_um"] is None and all(r["wrapped"] > r["bare"] for r in e2["rows"]), "E2 wrapped faster at every diameter run, crossing below the grid (page says so)")
check(steep <= 0.50, f"L1 steepest local slope over every conducting fibre at most 0.50 (unrounded {steep!r}; {len(cond)} of {len(e3)} conduct)")
kin = [r["max_slope"] for r in cond if re.search("potassium|fast-sodium", r["cell"]["name"])]
check(len(kin) == 4 and max(kin) <= 0.5, f"L1 on the four kinetics cells ({max(kin):.4f})")
check(max(r["largest_slope_change"] for r in fine["rows"]) < 0.01 and not fine["not_run"], "fine check: every slope moved under 0.01; all four fibres ran")
fam = []
for c in (12, 28):
    for d in (5, 15, 50):
        b = [next(r for r in e3 if r["cell"]["name"] == f"{c} C, channels x{d}, load x{l}")["best_spacing_um"] for l in (2, 5, 20)]
        fam.append(all(x is not None for x in b) and b[0] < b[1] < b[2])
print(f"INFO L2 best spacing moves outward in {sum(fam)} of {len(fam)} families (the page prints this line as failed)")
check(sum(fam) == 4, "L2 count as printed on the page: 4 of 6")
SP = e3[0]["spacings_um"]; i50, i1131 = SP.index(50), SP.index(1131)
check(SP[:4] == [25, 50, 100, 141], f"the spacing grid starts 25, 50, 100, then steps of sqrt 2 ({SP})")
ht = [(1131 / r["v"][i1131]) / (50 / r["v"][i50]) for r in cond if r["v"][i50] and r["v"][i1131]]
check(min(ht) > 5, f"L3 time per hop grows more than 5-fold from 50 to 1,131 um in every fibre conducting at both ({len(ht)} fibres, smallest {min(ht):.4f})")
check(all(r["slopes"][0] == r["max_slope"] for r in cond), "the steepest slope is the first interval (25 to 50 um) in every conducting fibre")
m = {r["L"]: r for r in maps["rows"]}
check(m[1316]["hop_us"] / m[50]["hop_us"] > 5, f"L3 default fibre 50 to 1,316 um: {m[50]['hop_us']:.1f} to {m[1316]['hop_us']:.1f} us")
allr = [(x, row["celsius"], row["load"], L) for row in wu["rows"] for x, L in zip(row["ratio"], wu["L_c"]) if x is not None]
lo = min(allr)
check(all(x >= math.sqrt(329 / L) for x, _, _, L in allr), f"L4 every model ratio above the ceiling; smallest {lo[0]:.4f} at {lo[1]} C, load {lo[2]}, L_c {lo[3]}")
mg = J("e4_margins_0.json")["rows"]
check(all(all(a >= b for a, b in zip(r["margin"], r["margin"][1:])) for r in mg), "M1 channel margin never rises with spacing at 20 C")
th = J("e5_demyelin_0.json")["rows"]
check(all(0.001 <= r["block_share"] <= 0.1 for r in th), "D1 block share between 0.1 % and 10 % in every row: " + ", ".join(f"{r['block_share']:.4f}" for r in th))
ts = J("e5_demyelin_1.json")["rows"]
check(all(r["block_share_short_before"] < r["block_share"] for r in ts), "shortened neighbours lower the block share in every row (page: all)")

# 4 ------------------------------------------------------------------ sentences
if len(sys.argv) > 1:
    text = open(sys.argv[1], encoding="utf-8").read()
    up = lambda v, d=3: f"{math.ceil(v * 10**d - 1e-9) / 10**d:.{d}f}"
    want = [
        f"steepest slope of log speed against log spacing was {up(steep)}",
        f"never above 0.5; the steepest, {up(steep)}",
        f"Halving the grid moved this by less than 0.2 %" if abs(e1["steps"][1]["v"] / e1["steps"][0]["v"] - 1) < 0.002 else "GRID",
        f"{e1['map']['v']:.3f} m/s",
        f"{lo[0]:.3f} (20 °C, load ×{lo[2]:g}",
        f"{m[50]['hop_us']:.1f} µs at 50 µm to {m[1316]['hop_us']:.1f} µs at 1,316 µm",
        f"{e2['exp_wrapped']:.3f}, against {e2['exp_bare']:.3f}",
        f"{len(cond)} fibres",
        f"from {first:.1f} °C no spike reaches the far end",
        f"at least {math.floor(min(ht) * 100 + 1e-9) / 100:.2f}-fold between 50 and 1,131 µm",
        "Two of the lines written down beforehand did not pass as written",
        "Two planned outputs were not made",
        "no result of that paper is quoted from them",  # wording of the full pass (was "are not quoted as its results")
        "could account for a halving",
        "between {:.2f} and {:.2f}, highest at middle spacings".format(min(x["ratio"] for r in J("e4_margins_2.json")["rows"] for x in r["ratio"]), max(x["ratio"] for r in J("e4_margins_2.json")["rows"] for x in r["ratio"])),
        f"the steepest slope was the first interval, 25 to 50 µm",
        # sources read on 29 December 2026 (full pass); each number recomputed or matched to the reading
        "read by eye, it is about 455 µm at 3 weeks, and the normal speed about 21 m/s",
        f"at most √(455 ÷ 329) = {math.sqrt(455 / 329):.2f} times as fast as the mutant",
        f"about 21 against 8.5 m/s, about {21 / 8.5:.1f} times",
        "from 1,150 to 575 µm lowered the speed from 40.44 to 31.91 m/s",
        f"a factor of {40.44 / 31.91:.2f} against the ceiling’s {math.sqrt(2):.2f}",
        "a broad maximum at internodes of 1,000 to 2,000 µm, 100 to 200 fibre diameters",
        "failed before the internodes reached 10,000 µm",
        "35.4 Ω·cm, NEURON's default",
        "they must be scaled with a Q10 of 3",
        "roughly 6 m/s per µm of fibre diameter",
        "Arancibia-Cárcamo and colleagues 2017, Table 1 and Methods; model settings, not measurements",
    ]
    for w in want:
        check(w in text, f"page text holds “{w}”")
    check(1316 / 455 > 2.5 and 455 < 4 * 329, "455 µm (read by eye) is far below the 4 × 329 = 1,316 µm that spacing alone would need")
    check(1000 / 10 == 100 and 2000 / 10 == 200, "Brill: 1,000 to 2,000 µm at 10 µm is 100 to 200 fibre diameters")
    for bad in ("undefined", "NaN", "Infinity", "explains Wu", "explains the", "could explain", "3^((", "4.9-fold", "Four of the lines", "Three of the lines", "no number from it is printed", "a factor √2 apart", "could not open", "is not read and not used"):
        check(bad not in text, f"page text free of “{bad}”")

# 5 ------------------------------------------------------------------ repeats with the final program
sys.path.insert(0, SRC)
os.environ["OMP_NUM_THREADS"] = "1"
from axonsim import fibre_speed  # noqa: E402
row = J("e3_spacing_0.json")["rows"][0]
v = fibre_speed(celsius=12.0, L=400.0, dens=5.0, load=2.0)
check(abs(v - row["v"][6]) < 1e-9, f"e3 group 0 repeated now: {v!r} against {row['v'][6]!r}")
row2 = next(r for r in J("e3_spacing_2.json")["rows"] if r["cell"]["name"].startswith("sheath ratio 0.75"))
v2 = fibre_speed(celsius=20.0, L=400.0, dens=25.0, load=3.0, ratio=0.75)
check(abs(v2 - row2["v"][6]) < 1e-9, f"e3 group 2 repeated now: {v2!r} against {row2['v'][6]!r}")
row3 = next(r for r in J("e3_spacing_3.json")["rows"] if r["cell"]["name"] == "node without potassium (20 C, x25, load x3)")
v4 = fibre_speed(celsius=20.0, L=400.0, dens=25.0, load=3.0, k_scale=0.0, leak_scale=10.0, rest=-65.0)
check(abs(v4 - row3["v"][6]) < 1e-9, f"e3 group 3 repeated now: {v4!r} against {row3['v'][6]!r}")
import e5_demyelin  # noqa: E402
ok, hop = e5_demyelin.trial(329.0, 3.0, 0.1)
hsaved = next(r for r in th if r["L"] == 329.0 and r["load"] == 3.0)["hop_us"][3]
check(ok and abs(hop - hsaved) < 1e-9, f"e5 repeated now (329 um, load 3, share 0.1): {hop!r} against {hsaved!r}")
import numpy as np  # noqa: E402
from axonsim import bare, speed  # noqa: E402
D = 2.0; sq = np.sqrt(D); f = bare(D, 2700.0 * sq, 22.4 * sq); N = f.n
rr = f.run(T=8.0, dt=0.01, celsius=6.3, stim_comp=np.arange(max(1, int(round(0.04 * N)))),
           stim_nA=200.0 * np.pi * D * 22.4 * sq * 1e-8 * 1e3, stim_ms=0.3)
v3 = float(speed(f, rr["cross"], int(0.3 * N), int(0.7 * N)))
saved = next(r for r in e1["diam"]["6.3"] if r["D_um"] == 2.0)["v"]
check(abs(v3 - saved) < 1e-9, f"e1 repeated now (2 um, 6.3 C): {v3!r} against {saved!r}")

# 6 ------------------------------------------------------------------ practice
p1v, p1h = 9.0 / 0.45, 600.0 / (9.0 / 0.45)
check(abs(p1v - 20) < 1e-12 and abs(p1h - 30) < 1e-12, "practice 1: 20 m/s and 30 us")
p3 = math.sqrt(300 / 900)
check(abs(p3 - 0.577) < 0.0005 and 0.40 < p3, "practice 3: ceiling ratio 0.577, a 60 % loss is beyond it")
m3 = next(r for r in mg if r["load"] == 3.0)["margin"]
q = [L for L, x in zip([100, 200, 329, 658, 1316, 2000], m3) if x > 10]
check(q == [100, 200, 329], f"practice 4: spacings with margin above 10 at load x3: {q}")
sp = {r["L"]: r["v"] for r in maps["rows"]}
check(abs(1 - sp[329] / sp[658] - 0.05) < 0.01, f"practice 4: 329 um gives up {100*(1-sp[329]/sp[658]):.1f} % of the speed of 658 um")
check(not any(abs(x - 0.04) < 1e-9 for r in th for x in r["shares"]), "practice 5: 4 % is not among the saved shares")
if len(sys.argv) > 1:
    leaks = ["0.577", "57.7 %", "42 %", "30 µs per hop at 600"]
    outs = "".join(open(x, encoding="utf-8").read() for x in glob.glob(os.path.join(SRC, "*.txt")))
    body = text.split("Practice")[0]
    for w in leaks:
        check(w not in body and w not in outs, f"practice answer “{w}” absent from the body and the outputs")

print(f"\n{len(fails)} failure(s)")
sys.exit(1 if fails else 0)
