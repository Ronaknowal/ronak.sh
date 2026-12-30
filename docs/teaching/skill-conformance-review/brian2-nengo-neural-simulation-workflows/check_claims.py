"""Ties the page's printed numbers to the saved runs. Run from anywhere:
    python check_claims.py <page-text.txt> [page-labels.txt]
(page-text.txt is written by check_page.mjs in text mode.) Exits 1 on any mismatch.
Writes nothing into the repository: the results file is regenerated into a temporary folder."""
import glob, json, math, os, re, subprocess, sys, tempfile
import numpy as np

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
D = os.path.join(ROOT, "public", "learn-code", "simflow")
text = open(sys.argv[1], encoding="utf-8").read()
labels = open(sys.argv[2], encoding="utf-8").read() if len(sys.argv) > 2 else ""
flat = re.sub(r"\s+", " ", text)
fails = []


def need(s, why):
    if s not in flat:
        fails.append(f"missing: {s!r} ({why})")
    else:
        print(f"ok: {s!r}")


f2 = lambda v, d=2: f"{v:.{d}f}".replace("-", "−")
sg = lambda v, d=3: ("+" if v >= 0 else "") + f2(v, d)

# 1. the generated results file equals a fresh regeneration from the saved runs
tmp = os.path.join(tempfile.mkdtemp(), "simflow-results.js")
subprocess.run([sys.executable, "-B", os.path.join(HERE, "make_results.py"), tmp], check=True, capture_output=True)
if open(tmp, encoding="utf-8").read() != open(os.path.join(ROOT, "src", "learn", "data", "simflow-results.js"), encoding="utf-8").read():
    fails.append("simflow-results.js differs from a fresh regeneration")
else:
    print("ok: simflow-results.js equals a fresh regeneration")

# 2. the opening table and the unit slip
e1 = json.load(open(os.path.join(D, "e1.json")))
O = e1["opening"]
for k in ["formula", "exact-tick|0.1", "exact-tick|1.0", "euler-tick|0.1", "euler-tick|1.0", "exact-inside|0.1", "exact-inside|1.0", "slip|exact-inside|0.1", "slip|exact-tick|0.1"]:
    need(f"{f2(O[k])} Hz", f"opening {k}")
rt = np.array(e1["r_true"]); R = lambda a, dt: np.array(e1["rates"][f"{a}|{dt}"])
eu1 = np.abs((R("euler-tick", 1.0) - rt) / rt).max()
need(f"up to {100*eu1:.1f} % off at others", "Euler's worst current at 1 ms, in the opening table")
need(f"{100*(1 - O['exact-tick|1.0']/O['formula']):.0f} % low at a 1 ms step", "opening")
need("this current only", "Euler's condition")
need("For this linear cell with an exact or fourth-order update", "scope of the tick claim (in brief)")
need("for this linear cell with an exact or fourth-order update", "scope of the tick claim (answer)")
need("our stand-in of Nengo’s", "Nengo claims are about the stand-in")
need("arXiv version", "Brette et al. version")

# 3. E1 numbers
st = lambda a, dt: np.abs((R(a, dt) - rt) / rt)
need(f"at most {100*st('exact-tick',0.1).max():.2f} % off at 0.1 ms and {100*st('exact-tick',1.0).max():.2f} % at 1 ms", "exact-tick worst")
need(f"up to {100*st('euler-tick',1.0).max():.2f} % off at 1 ms, with a mean of {sg(100*((R('euler-tick',1.0)-rt)/rt).mean(), 2)} %", "Euler-tick")
need(f"a smooth {sg(100*((R('euler-interp',1.0)-rt)/rt).mean(), 2)} % high", "Euler-interp mean")
need(f"{rt.min():.0f} to {rt.max():.0f} Hz", "range of the 150 currents")
d1 = max(np.max(np.abs(R("exact-tick", dt) - R("rk4-tick", dt)) / rt) for dt in e1["dts"])
need(f"largest relative difference was {'0' if d1 == 0 else f'{d1:.1e}'}", "exact vs RK4")
true = R("exact-tick", 1.0) - rt; ch = R("exact-tick", 1.0) - R("exact-tick", 0.5)
bad = np.abs(true) / rt > 0.01; passes = np.abs(ch) < 0.005 * R("exact-tick", 1.0)
k, n = int(np.sum(bad & passes)), int(np.sum(bad))
need(f"passed {k} of the {n} currents", "halving count (in brief)")
need(f"<strong>{k} of those {n}</strong>".replace("<strong>", "").replace("</strong>", ""), "halving count (section 5)")
need(f"({100*k/n:.1f} %; 95 % interval about 20 to 38 %)", "halving share and its interval")
z = 1.96; p = k / n; dd = 1 + z * z / n; c = (p + z * z / (2 * n)) / dd; h = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / dd
if not (19.5 <= 100 * (c - h) <= 20.5 and 37.5 <= 100 * (c + h) <= 38.5): fails.append(f"Wilson interval {100*(c-h):.1f} to {100*(c+h):.1f} is not 'about 20 to 38'")
need(f"same rate at {100*np.mean(R('exact-tick',1.0)==R('exact-tick',0.5)):.1f} % of all currents", "identical rates")
f = 2.0
est1 = ((R("exact-tick", 1.0) - R("exact-tick", 0.5)) * 2).mean(); est01 = ((R("exact-tick", 0.1) - R("exact-tick", 0.05)) * 2).mean()
need(f"was {f2(est1, 3)} Hz against a true {f2(true.mean(), 3)} Hz", "averaged halving at 1 ms")
t01 = (R("exact-tick", 0.1) - rt)
need(f"at 0.1 ms {f2(est01, 4)} against {f2(t01.mean(), 4)} Hz", "averaged halving at 0.1 ms")
b01 = int(np.sum(np.abs(t01) / rt > 0.01))
need(f"At 0.1 ms only {b01} current was more than 1 % off", "0.1 ms count")

# 4. E2
seeds = []
for path in sorted(glob.glob(os.path.join(D, "e2_11*_11*.json"))): seeds += json.load(open(path))
ref = np.array([s["exact|0.025"]["rate"] for s in seeds]); ns = len(seeds)
def iv(p):
    d = np.array([s[p]["rate"] for s in seeds]) - ref; hh = 2.093 * d.std(ddof=1) / math.sqrt(ns)
    return d.mean(), d.mean() - hh, d.mean() + hh
for p, word in [("exact|1.0", "not settled"), ("euler|1.0", "settled")]:
    m, lo, hi = iv(p)
    need(f"{sg(m)} Hz, 95 % t interval {sg(lo)} to {sg(hi)} Hz: {word}", p)
    if (lo * hi > 0) != (word == "settled"): fails.append(f"{p}: the word {word} does not fit the interval")
need(f"{f2(ref.mean(), 3)} ± {f2(ref.std(ddof=1), 3)} Hz", "mean and SD at 0.025 ms")
same6 = sum(s["nudge|1e-06"]["identical"] for s in seeds); chg = [s for s in seeds if not s["nudge|1"]["identical"]]
need(f"identical in {same6} of {ns} seeds", "1e-6 nudge")
need(f"moved a spike in {len(chg)} of {ns} seeds", "1 mV nudge")
need(f"at most {100*max(s['nudge|1']['matched_900_1000'] for s in chg):.1f} % of the spikes in the last 100 ms", "matched after a nudge")
need(f"shared at most {100*max(max(s['step_pair_matched'][2:]) for s in seeds):.1f} % of its spikes", "step pair")
sp = json.load(open(os.path.join(D, "e2_spread.json"))); rr = np.array([r["rate"] for r in sp["reruns"]])
need(f"changed the list in {sum(not r['identical'] for r in sp['reruns'])}. Their mean rates had a standard deviation of {f2(rr.std(ddof=1), 3)} Hz", "spread over nudged reruns")
need(f"allows at most {f2(100*ref.mean()/1000/(1+ref.mean()/1000), 2)} %", "tick rule at the network's rate")

# 5. E3
e3 = {int(os.path.basename(p).split("_")[1].split(".")[0]): json.load(open(p)) for p in glob.glob(os.path.join(D, "e3_*.json"))}
get = lambda n, a: np.array([r[a] for r in e3[n]["runs"]])
r100 = (get(100, "tick 1 ms") / get(100, "inside 1 ms")); r1000 = (get(1000, "tick 1 ms") / get(1000, "inside 1 ms"))
need(f"was {f2(r100.min(),1)} to {f2(r1000.max(),1)} times worse", "in brief")
worst = max(np.max(np.abs(get(n, "inside 1 ms") / get(n, "rate read-out") - 1)) for n in e3)
need(f"within {100*worst:.2f} % at every size and seed", "inside vs read-out")
rep30 = get(30, "tick 1 ms, repaired weights") / get(30, "inside 1 ms"); rep1000 = get(1000, "tick 1 ms, repaired weights") / get(1000, "inside 1 ms")
need(f"{f2(rep30.min())} to {f2(rep30.max())} times the error of our stand-in of Nengo’s step at 30 cells and {f2(rep1000.min())} to {f2(rep1000.max())} times at 1,000", "repaired")
need(f"up to {100*(rep30.max()-1):.0f} % worse at 30 cells and up to {100*(1-rep1000.min()):.0f} % better at 1,000", "L12 failure")
med = lambda n, a: float(np.median(get(n, a)))
meds = [med(n, "tick 1 ms") for n in (100, 300, 1000)]
need(f"stay between {f2(min(meds),3)} and {f2(max(meds),3)} from 100 cells on, and are at {f2(med(30,'tick 1 ms'),3)} at 30 cells", "tick plateau by size")
r30 = get(30, "tick 1 ms") / get(30, "inside 1 ms")
need(f"They are {f2(r30.min(),1)} to {f2(r30.max(),1)} times worse at 30 cells, {f2(r100.min(),1)} to {f2(r100.max(),1)} at 100 and {f2(r1000.min(),1)} to {f2(r1000.max(),1)} at 1,000", "tick vs inside by size")
need(f"times worse at 100 to 1,000 cells ({f2(r30.min(),1)} to {f2(r30.max(),1)} times at 30)", "in brief, 30 cells")
need("also need a small step for the spike itself, which this page did not measure", "answer: voltage-gated cells")
need("−49 mV, above the −50 mV mark", "CUBA resting level")
need("0.55 µA/cm²", "CUBA drive")
need(f"come within {f2(med(1000,'tick 0.1 ms')/med(1000,'rate read-out'),1)} times of the limit", "tick 0.1 ms")

# 5b. sources read in the full pass (Dec 2026): Shelley & Tao 2001 abstract gives the steps in seconds; the page prints ms
st = {"fourth": 0.5e-3, "second": 1e-5, "first": 1e-9}   # seconds, as the abstract reads
need(f"six-digit accuracy at a step of {st['fourth'] * 1e3:g} ms", "Shelley & Tao: fourth order")
need(f"second-order scheme needed about {st['second'] * 1e3:g} ms", "Shelley & Tao: second order")
need("first-order one about 10⁻⁶ ms", "Shelley & Tao: first order")
if abs(st["first"] * 1e3 - 1e-6) > 1e-18: fails.append("first-order step conversion")
need("“very small time steps are required to reproduce correctly the synchronization properties”", "Hansel abstract quote")
need("will choose the compiled language target if possible and fall back to Python otherwise", "Brian2 code target default")
if "[source]" in flat: fails.append("a bare [source] tag is left on the page")

# 6. the judge and the processor time
j = open(os.path.join(D, "judge.stdout.txt"), encoding="utf-8").read()
npass = len(re.findall(r": PASSED", j)); nfail = len(re.findall(r": FAILED", j))
if (npass, nfail) != (11, 1) or "L12: FAILED" not in j: fails.append(f"judge says {npass} passed, {nfail} failed")
need("Eleven of the twelve lines passed", "judge")
tot = sum(float(m) for fn in glob.glob(os.path.join(D, "*.stdout.txt")) for m in re.findall(r"^processor s ([0-9.]+)$", open(fn, encoding="utf-8").read(), re.M))
need(f"They used {tot/60:.1f}", "processor minutes")
if tot / 60 > 25: fails.append("processor time over the limit")

# 7. Lab A against the Python runs, and practice leaks over every lab state
js = r"""
import { simulate, currentForRate } from '%s';
const out = {};
for (const R of [25, 50, 100, 150]) for (const dt of [0.01, 0.025, 0.05, 0.1, 0.2, 0.5, 1]) for (const arm of ['exact-tick', 'euler-tick', 'exact-inside'])
  out[`${arm}|${R}|${dt}`] = simulate(arm, currentForRate(R), dt, 4000).rate;
console.log(JSON.stringify(out));
""" % ("file:///" + os.path.join(ROOT, "src", "learn", "data", "simflow-model.js").replace("\\", "/"))
jsf = os.path.join(tempfile.mkdtemp(), "laba.mjs"); open(jsf, "w").write(js)
lab = json.loads(subprocess.run(["node", jsf], capture_output=True, text=True, check=True).stdout)
L = e1["lab"]; worstLab = 0.0
for arm in ["exact-tick", "euler-tick", "exact-inside"]:
    for di, dt in enumerate(L["dts"]):
        py = L[f"{arm}|{dt}"]
        for ri, R_ in enumerate(L["rates_Hz"]):
            jsv = lab[f"{arm}|{R_}|{dt if dt != 1.0 else 1}"]
            worstLab = max(worstLab, abs(jsv - py[ri]) / py[ri])
print(f"Lab A in JavaScript against simlib.py: largest relative difference {worstLab:.2e}")
if worstLab > 1e-9: fails.append("Lab A differs from simlib.py")
lab_strings = set()
for (key, v) in lab.items():
    arm, R_, dt = key.split("|"); fr = float(R_)
    lab_strings.add(f"{v:.2f}"); lab_strings.add(f"{100*(v-fr)/fr:.2f}")
for answer in ["2.9", "0.084", "28.6", "29 %"]:
    hits = [s for s in lab_strings if s.lstrip("+-−").startswith(answer)]
    if answer in ("2.9", "0.084") and any(s.lstrip("+-−") == answer + "0" or s.lstrip("+-−") == answer for s in lab_strings):
        fails.append(f"practice answer {answer} appears in a Lab A state")
body = flat.split("Practice Each answer")[0] if "Practice Each answer" in flat else flat
for answer in ["0.084", "2.9 %", "0.03/1.03", "0.4/1.4", "0.2/1.2", "16.7", "28.6", "29 %", "I/C", "ampere per farad"]:
    if answer in body or answer in labels: fails.append(f"practice answer {answer!r} in the body or a drawing")
print("practice leak search done")

print("\n" + ("ALL CLAIMS MATCH" if not fails else "FAILURES:\n" + "\n".join(fails)))
sys.exit(1 if fails else 0)
