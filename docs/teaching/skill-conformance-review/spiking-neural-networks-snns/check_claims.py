"""Check the page's numbers against the saved runs. Exits 1 on any mismatch.

python check_claims.py [page-text.txt]
- recomputes every mean, interval, paired difference and line from runs/*.json (not from the page's
  data file) and compares with judge.json;
- rebuilds src/learn/data/snn-results.js into a temporary folder and compares it byte for byte;
- runs the labs' JavaScript model (snn-model.js) with node and compares it with demos.py's output;
- checks simlib.py against the Simulation Workflows lesson's copy;
- if the rendered page text is given: finds each quoted number in its sentence, and searches the
  text for practice answers.
Writes nothing in the repository."""
import json, math, os, subprocess, sys, tempfile
import numpy as np
from scipy import stats

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
RUNS = os.path.join(HERE, "runs")
PUB = os.path.join(ROOT, "public", "learn-code", "snn")
fails = []


def check(cond, what):
    print(("ok    " if cond else "FAIL  ") + what)
    if not cond:
        fails.append(what)


load = lambda f: json.load(open(os.path.join(RUNS, f)))
acc = {}
rv = load("finals-rivals.json")
for k in ("count reader", "linear bins", "MLP on bins", "coincidence table", "hand-wired limit"):
    acc[k] = np.array(rv[k])
for m in ("spike", "fixed", "twin"):
    r = load(f"finals-nets-{m}.json")
    acc[r["arm"]] = np.array(r["acc"])
    check(r["worlds"] == list(range(3001, 3011)) and r["steps"] == 3000, f"{r['arm']}: ten final worlds, 3000 steps")


def interval(v):
    m, h = v.mean(), stats.t.ppf(0.975, len(v) - 1) * v.std(ddof=1) / math.sqrt(len(v))
    return m, m - h, m + h


J = load("judge.json")
for k, v in acc.items():
    m, lo, hi = interval(v)
    check(abs(m - J["summary"][k]["mean"]) < 1e-12 and abs(lo - J["summary"][k]["lo"]) < 1e-12, f"{k}: mean {m:.6f} [{lo:.6f}, {hi:.6f}] as in judge.json")
pairs = {"SNN - fixed hidden layer": ("SNN (surrogate)", "fixed hidden layer"), "twin - SNN": ("non-spiking twin", "SNN (surrogate)"),
         "table - SNN": ("coincidence table", "SNN (surrogate)"), "SNN - MLP on bins": ("SNN (surrogate)", "MLP on bins"), "table - twin": ("coincidence table", "non-spiking twin")}
D = {}
for k, (a, b) in pairs.items():
    D[k] = interval(acc[a] - acc[b])
    check(abs(D[k][0] - J["diff"][k]["mean"]) < 1e-12, f"{k}: {D[k][0]:+.6f} [{D[k][1]:+.6f}, {D[k][2]:+.6f}]")
# lines, unrounded
check(all(abs(a - 0.5) <= 0.035 for a in acc["count reader"]) == J["lines"]["L1"], "L1 as judged")
check((D["SNN - fixed hidden layer"][0] >= 0.15 and D["SNN - fixed hidden layer"][1] > 0) == J["lines"]["L3"], "L3 as judged")
check((D["twin - SNN"][1] >= -0.02) == J["lines"]["L5"] == True, f"L5 passed: lower end {D['twin - SNN'][1]:+.6f} >= -0.02")
check(D["twin - SNN"][1] < 0 < D["twin - SNN"][2], "twin - SNN not settled (interval holds 0), as the page says")
check(D["table - SNN"][1] > 0 and D["table - twin"][1] > 0, "the table ahead of SNN and twin, settled, as the page says")
half = np.array(load("finals-nets-spike.json")["acc_dt_half"]) - acc["SNN (surrogate)"]
check(J["lines"]["L8"] is False and np.all(half < -0.02), "L8 failed: every world lost more than 0.02 at dt 0.5 ms")
lib = load("library-route.json")
check(J["lines"]["L9"] is True and max(max(r["rel_W_in"], r["rel_W_out"]) for r in lib) < 1e-10, "L9: gradients equal to 1e-10 relative")
check(J["lines"]["L10"] is None, "L10 not run (budget), as the page says")
# the clipped control
cl = load("finals-clipped.json")
check(cl["linear bins"][0] > acc["linear bins"][0] + 0.05, f"clipped world: linear bins {cl['linear bins'][0]:.4f} above the reflected {acc['linear bins'][0]:.4f}")
# the bins drawing: channels 0-3, class A rises in the middle of the clipped world, class B stays flat
bn = json.load(open(os.path.join(PUB, "demos.json")))["bins"]
mid = lambda v: float(np.mean(v[40:60])); edge5 = lambda v: float(np.mean(v[:5]))
check(mid(bn["clip"]["A"]) - edge5(bn["clip"]["A"]) > 0.005 and abs(mid(bn["clip"]["B"]) - edge5(bn["clip"]["B"])) < 0.001,
      f"bins, clipped world, channels 0-3: class A {mid(bn['clip']['A']):.4f} middle vs {edge5(bn['clip']['A']):.4f} edge; class B {mid(bn['clip']['B']):.4f} vs {edge5(bn['clip']['B']):.4f}")
check(all(abs(mid(bn["reflect"][c]) - edge5(bn["reflect"][c])) < 0.001 for c in "AB"), "bins, reflected world: both classes flat")
# the data file is the merge of the saved runs
with tempfile.TemporaryDirectory() as tmp:
    out = os.path.join(tmp, "snn-results.js")
    subprocess.run([sys.executable, os.path.join(HERE, "make_results.py"), out], check=True, capture_output=True)
    check(open(out, "rb").read() == open(os.path.join(ROOT, "src", "learn", "data", "snn-results.js"), "rb").read(), "snn-results.js equals a fresh merge of the saved runs")
# simlib copied unchanged
check(open(os.path.join(PUB, "simlib.py"), "rb").read() == open(os.path.join(ROOT, "public", "learn-code", "simflow", "simlib.py"), "rb").read(), "simlib.py equals the Simulation Workflows copy")
# the labs' JavaScript against demos.py
demos = json.load(open(os.path.join(PUB, "demos.json")))
js = """import(process.argv[1]).then(m => { const out = {};
  for (const ts of [2, 5, 20]) out[ts] = [0, 1, 2, 4, 6, 8, 10, 12, 16, 20].map(s => [s, m.cell(m.threeInputs(s), m.weightFor(ts), ts).spikes.length]);
  out.peak = m.pspPeak(5).peak; out.conv = [[30, 1000, 'subtract'], [30, 1000, 'rest'], [73, 1000, 'subtract'], [73, 1000, 'rest'], [73, 100, 'subtract']].map(([a, n, r]) => m.convert(a, n, r).rate);
  console.log(JSON.stringify(out)); });"""
model = "file:///" + os.path.join(ROOT, "src", "learn", "data", "snn-model.js").replace("\\", "/")
r = json.loads(subprocess.run(["node", "-e", js, model], check=True, capture_output=True, text=True).stdout)
for ts in ("2", "5", "20"):
    check(r[ts] == demos["coincidence"][ts + ".0"]["rows"], f"Lab A at tau_syn {ts} ms: the JavaScript cell fires as demos.py's ({r[ts]})")
check(abs(r["peak"] - demos["psp"]["peak"]) < 1e-12, "PSP peak: JavaScript formula equals demos.py's")
exact = [c["rate_exact"] for c in demos["conversion"] if (c["a"], c["N"], c["reset"]) in ((0.3, 1000, "subtract"), (0.3, 1000, "rest"), (0.73, 1000, "subtract"), (0.73, 1000, "rest"), (0.73, 100, "subtract"))]
want = {(c["a"], c["N"], c["reset"]): c["rate_exact"] for c in demos["conversion"]}
check(r["conv"] == [want[(0.3, 1000, "subtract")], want[(0.3, 1000, "rest")], want[(0.73, 1000, "subtract")], want[(0.73, 1000, "rest")], want[(0.73, 100, "subtract")]], "Lab D (whole hundredths) equals the exact fractions of demos.py")
check(all(c["tick_rule_low"] - 1e-9 <= c["simulated"] <= c["formula"] + 1e-9 for c in demos["exact_case"]), "exact case: every simulated rate inside the tick rule's band")
# the arithmetic of the step check
area = lambda dt: 5 * (1 - math.exp(-dt / 5)) / (1 - math.exp(-dt / 1))
check(round(100 * (1 - area(0.5) / area(1))) == 16, f"voltage area at dt 0.5 ms smaller by {100 * (1 - area(0.5) / area(1)):.2f} %, printed 16 %")
# budget sentence
cpu = sum(v.get("cpu_s", 0) for v in (load(f) for f in os.listdir(RUNS) if f.endswith(".json")) if isinstance(v, dict)) / 60
check(50 < cpu < 54, f"saved runs used {cpu:.2f} processor minutes")

if len(sys.argv) > 1:
    text = open(sys.argv[1], encoding="utf-8").read()
    f3 = lambda v: f"{v:.3f}".replace("-", "−")
    s3 = lambda v: ("+" if v >= 0 else "") + f3(v)
    sentences = [
        (f"reached {f3(acc['SNN (surrogate)'].mean())}, against {f3(acc['fixed hidden layer'].mean())}", "opening: SNN against fixed hidden layer"),
        (f"reached {f3(acc['non-spiking twin'].mean())}, level with it (difference {s3(D['twin - SNN'][0])} (95 % t interval {s3(D['twin - SNN'][1])} to {s3(D['twin - SNN'][2])}), not settled)", "opening: twin level, not settled"),
        (f"reached {f3(acc['coincidence table'].mean())}, ahead of the spiking network by {s3(D['table - SNN'][0])}", "opening: table ahead"),
        (f"it fell to {f3(np.array(load('finals-nets-spike.json')['acc_dt_half']).mean())} on average", "opening: half step"),
        (f"In the clipped world the linear bins rise from {f3(acc['linear bins'][0])} to {f3(cl['linear bins'][0])}", "clipped sentence"),
        ("We used about 68 to 72, past the limit", "budget sentence"),
        ("about 14 to 18 processor minutes", "stopped runs sentence"),
        ("Their time was not logged", "stopped runs: an estimate"),
        ("3 more minutes were allowed, only for the PyTorch gradient check and the clipped-world control row", "the extra 3 minutes"),
        ("held 0.01 only", "learning-rate lists"),
        ("the MLP's size, the regularisation of the linear bins and the regularisation of the coincidence table", "three choices at list ends"),
        ("(here the third)", "state drawing: one cell fires"),
        ("= 1.665 mV", "practice 1 peak"),
    ]
    for s, what in sentences:
        check(s in text, f"page: {what}")
    # Carr & Konishi 1990 (abstract read 29 Dec 2026 on PMC6570189): the owl's numbers, restored in the full pass
    owl = next((q for q in text.split("\n") if "160 µs" in q and "conduction time" in q), "")
    for phrase in ["160 µs", "700 µm", "4 to 7.5 kHz", "3 to 5 m/s", "about double the response to one ear alone", "Carr & Konishi 1990"]:
        check(phrase in owl, f"page: owl sentence holds {phrase!r} beside its source")
    labs = open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[1])), "rendered-labels.txt"), encoding="utf-8").read() if os.path.exists(os.path.join(os.path.dirname(os.path.abspath(sys.argv[1])), "rendered-labels.txt")) else ""
    check("160 µs of travel" in labs and "700" in labs, "owl drawing labels agree with the sentence (160 µs, 700 µm)")
    check("[source]" not in text, "no bare [source] tag left on the page")
    for leak in ["23.32", "4.708", "seven give", "10a", "0.5552", "1.665", "t_A − t_B"]:
        check(leak not in text.split("Practice")[0], f"no practice answer in the body: {leak}")
    labels = os.path.join(os.path.dirname(os.path.abspath(sys.argv[1])), "rendered-labels.txt")
    shown = text + (open(labels, encoding="utf-8").read() if os.path.exists(labels) else "")
    for raw in ["I_syn", "τ_syn", "τ_m", "k_ψ", "W_in", "W_out", "V_out", "s_tw", "W_j"]:
        check(raw not in shown, f"no raw underscore symbol shown to the learner: {raw}")
print(f"{len(fails)} failures")
sys.exit(1 if fails else 0)
