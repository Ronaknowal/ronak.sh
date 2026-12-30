"""Tie the page's numbers to the saved runs.  python -B check_claims.py [page-text.txt]

1. The copied programs equal the spiking-network lesson's files byte for byte.
2. Every number the page prints from a run is recomputed here from runs/*.json and searched for in the
   rendered page text (evidence/page-text.txt by default, written by check_page.mjs ... text).
3. The page's live model (src/learn/data/neuromorph-model.js) gives the same numbers as energy.py.
4. Published constants typed into the programs agree with the values the page quotes.
5. Each "at most / within / below" bound of a line is checked unrounded against the raw value.
Writes nothing in the repository; prints PASS/FAIL per check and exits 1 on any failure."""
import json, math, os, subprocess, sys, tempfile
import numpy as np

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
RUNS = os.path.join(HERE, "runs")
PUB = os.path.join(ROOT, "public", "learn-code")
load = lambda f: json.load(open(os.path.join(RUNS, f)))
fails = 0


def check(name, ok, detail=""):
    global fails
    print(("PASS " if ok else "FAIL ") + name + (f"  [{detail}]" if detail and not ok else ""))
    fails += 0 if ok else 1


# 1. copies
for f in ("snnlib.py", "rivals.py"):
    check(f"{f} equals the SNN lesson's copy", open(os.path.join(PUB, "snn", f), "rb").read() == open(os.path.join(PUB, "neuromorph", f), "rb").read())

# 2. numbers in the page text
page_file = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "evidence", "page-text.txt")
text = open(page_file, encoding="utf-8").read().replace("\u2212", "-")
J, E, CH = load("judge.json"), load("energy.json"), load("chosen.json")
S, D, L = J["summary"], J["diff"], J["lines"]
f3 = lambda v: f"{v:.3f}"
sg = lambda v: ("+" if v >= 0 else "") + f"{v:.3f}"


def on_page(name, s):
    check(f"page shows {name}: {s}", s in text)


for k in ("float", "chip B_V 6|8", "chip B_V 6|3", "chip B_V 0|3", "B_V 0, decay toward zero|3", "clipped|4", "clipped|3", "clipped|2",
          "fine-tuned|4", "fine-tuned|3", "table|8", "table|2", "best chip|4", "best chip|3", "on nearest|8", "on stochastic|8",
          "on nearest|4", "on stochastic|4", "on offchip|8", "on offchip|4", "on offchip|3", "onchip float", "on nearest|3", "on stochastic|3",
          "on nearest at stochastic's rate|8"):
    on_page(f"mean of {k}", f3(S[k]["mean"]))
for k in ("L1", "L2", "L3", "L4", "L6", "L8", "L9", "L10", "L11", "L2 at 4", "L5' 8", "L5' 3", "table 2 vs chip 8", "offchip - nearest 8", "offchip - stochastic 8", "offchip - nearest 4", "offchip - stochastic 4"):
    d = D[k]
    on_page(f"difference {k}", f"{sg(d['mean'])} (95 % t interval {sg(d['lo'])} to {sg(d['hi'])})")
on_page("toward-zero loss at 5 bits", f3(S["chip B_V 6|5"]["mean"] - S["toward zero|5"]["mean"]))
on_page("toward-zero loss at 4 bits", f3(S["chip B_V 6|4"]["mean"] - S["toward zero|4"]["mean"]))
on_page("twin ahead at 6 bits", f"{-D['SNN - twin weights only 6']['mean']:.4f}")
on_page("on-chip float below off-chip", f"{-D['L11']['mean']:.4f}")
on_page("3-bit chip range low", f3(min(S["chip B_V 6|3"]["values"])))
on_page("3-bit chip range high", f3(max(S["chip B_V 6|3"]["values"])))
cnt = sum(a <= b - 0.1 for a, b in zip(S["B_V 0, decay toward zero|3"]["values"], S["chip B_V 6|3"]["values"]))
on_page("L7 count", f"in {cnt} of 10 worlds")
for line in ("L0", "L1", "L2", "L3", "L4", "L5", "L6", "L7", "L8", "L9", "L10", "L11"):
    on_page(f"line {line} as judged in the body", f"{line}, {'passed' if L[line] else 'failed'}") if line not in ("L0", "L5", "L11") else None
on_page("line L11 as judged in the body", f"L11, which allowed a loss of at most 0.01, {'passed' if L['L11'] else 'failed'}")
on_page("line L0 as judged", f"(line L0, {'passed' if L['L0'] else 'failed'})")
on_page("lines L5 and L5' as judged", f"(lines L5 and L5′, {'passed' if L['L5'] else 'failed'})")
# leaks: practice answers that must not appear in the body
body = text.split("Practice")[0] if "Practice" in text else text
for leak in ("10.24", "7 million", "50 million", "0.504", "√(100", "17.3"):
    check(f"practice answer {leak} absent from the body", leak not in body)
check("L5' passed at every width", all(L["L5'"].values()))
# energy numbers
t3 = E["trial_odin"]["3 bits"]
for name, s in (("operations per trial", f"{t3['sops']:.0f} synaptic operations"), ("their energy", f"{t3['dynamic_nJ']:.2f} nJ"),
                ("leakage per trial", f"{t3['leak_realtime_uJ']:.2f} µJ"), ("operations' share", f"{100 * t3['sop_share_realtime']:.1f} %"),
                ("accelerated time", f"{t3['accelerated_us']:.1f} µs"), ("accelerated total", f"{t3['accelerated_total_nJ']:.1f} nJ"),
                ("crossover", f"{E['crossover']:.2f}"), ("dense 32-bit", f"{E['bills']['32']['dense_nJ']:.0f} nJ"),
                ("dense 8-bit", f"{E['bills']['8']['dense_nJ']:.0f} nJ"), ("event 32-bit", f"{E['bills']['32']['event_nJ']:.1f} nJ"),
                ("updates", f"{E['bills']['32']['updates_nJ']:.1f} nJ"), ("checks", f"{E['bills']['32']['skip_checks_nJ']:.2f} nJ"),
                ("CPU/Loihi dynamic", f"{E['kws_ratios']['CPU']['dynamic_mJ']:.1f}"), ("CPU/Loihi running", f"{E['kws_ratios']['CPU']['running_mJ']:.1f}"),
                ("CPU/Loihi real time", f"{E['kws_ratios']['CPU']['realtime_mJ']:.0f}"), ("Movidius/Loihi real time", f"{E['kws_ratios']['Movidius']['realtime_mJ']:.1f}")):
    on_page(name, s)
busy = [o for o in E["odin"] if o["f_mhz"] == 75 and abs(o["rate"] - 37.5e6) < 1][0]
slow = [o for o in E["odin"] if o["f_mhz"] == 1.3][0]
on_page("ODIN busy power", f"{busy['power_uW']:.1f} µW"); on_page("ODIN busy pJ", f"{busy['global_pJ']:.2f} pJ")
on_page("ODIN slow pJ", f"{slow['global_pJ']:.2f} pJ")
check("ODIN model matches the paper's 477 µW and 12.7 pJ", abs(busy["power_uW"] - 477) < 0.5 and abs(busy["global_pJ"] - 12.7) < 0.05)
check("ODIN model matches the paper's 35 µW and 54 pJ", abs(slow["power_uW"] - 35) < 0.5 and abs(slow["global_pJ"] - 54) < 0.5)
for dev, tab in (("GPU", 0.0298), ("CPU", 0.0063), ("Jetson", 0.0056), ("Movidius", 0.0015), ("Loihi", 0.00027)):
    v = E["kws"][dev]["dynamic_mJ"] / 1000
    check(f"Table 1 dynamic energy of {dev} recomputes to its printed value", abs(v - tab) <= 0.5 * 10 ** math.floor(math.log10(tab) - 1) * 2)

# 3. the live model against energy.py
js = os.path.join(ROOT, "src", "learn", "data", "neuromorph-model.js").replace("\\", "/")
code = ("import('file:///" + js + "').then(m => { const o = [[75,37.5e6],[1.3,650e3],[10,5e6],[75,5e6],[10,650e3],[75,650e3]].map(([f,r]) => m.odinPower(f,r).globalPerOp*1e12);"
        " const l = m.layerStep(0.02, 32, 0); console.log(JSON.stringify({o, cross: l.crossoverRaw, dense: l.dense, event: l.event, upd: l.updates})); })")
out = json.loads(subprocess.run(["node", "-e", code], capture_output=True, text=True, check=True).stdout)
check("Lab A model equals energy.py at six points", all(abs(a - b["global_pJ"]) < 1e-9 for a, b in zip(out["o"], E["odin"])))
check("Lab B crossover equals energy.py", abs(out["cross"] - E["crossover"]) < 1e-12)
per_step_dense = E["bills"]["32"]["dense_nJ"] * 1000 / 100
check("Lab B layer of 16 x 32 matches the network's input layer under the table", abs(out["dense"] - 16 * 32 * 13.2) < 1e-9 and out["dense"] < per_step_dense)

# 5. unrounded bounds
check("L1 bound: every world within 0.01 (unrounded)", all(abs(a - b) <= 0.01 for a, b in zip(S["chip B_V 6|8"]["values"], S["float"]["values"])))
check("L4 bound: interval inside ±0.03 (unrounded)", D["L4"]["lo"] >= -0.03 and D["L4"]["hi"] <= 0.03)
check("L9 bound: interval inside ±0.02 (unrounded)", D["L9"]["lo"] >= -0.02 and D["L9"]["hi"] <= 0.02)
check("L11 bound: mean loss at most 0.01 (unrounded)", D["L11"]["mean"] >= -0.01)
check("the page's 'three hundred times' leakage over operations", 250 <= t3["leak_realtime_uJ"] * 1000 / t3["dynamic_nJ"] <= 350)
# practice 4's solution against its run
sp = load("practice-spread.json")["rows"]
base = np.array([r["rounded"] for r in sp])
on_page("practice 4 base", f"rounded networks average {base.mean():.3f}")
for sgm, lossd in (("0.05", 3), ("0.1", 3), ("0.2", 3), ("0.4", 3)):
    a = np.array([r["sigma"][sgm] for r in sp]); loss = base[:, None] - a
    on_page(f"practice 4 loss at {sgm}", f"{loss.mean():.{lossd}f}")
    on_page(f"practice 4 count at {sgm}", f"{int((loss >= 0.02).sum())} of 50" if sgm != "0.4" else "all 50")
check("off-chip beat both rounded on-chip arms at 8 bits, settled", all(D[f"offchip - {m} 8"]["lo"] > 0 for m in ("nearest", "stochastic")))
check("'about 1 point' matches the off-chip margins at 8 bits", all(0.008 <= D[f"offchip - {m} 8"]["mean"] <= 0.013 for m in ("nearest", "stochastic")))
ch = load("chosen.json")
ends = [e for e in ch["edges"] if "largest weight" in e]
check("five rounded on-chip arms and the float arm at a largest-weight list end", len([e for e in ends if "float" not in e]) == 5 and any("float" in e for e in ends))
on_page("largest weight qualified", "largest weight as searched")
on_page("3-bit rate qualified", "fine-tuning's 3-bit rate as searched")
check("the shipped practice program's output equals the page's source",
      open(os.path.join(PUB, "neuromorph", "practice_spread.stdout.txt"), encoding="utf-8").read().strip().endswith("50 of 50"))
# 6. full pass (Dec 2026): numbers added with the new drawings
check("synapse memory: 65,536 synapses x 4 bits = 262,144 bits = 32 KiB", 65536 * 4 == 262144 and 262144 // 8 == 32 * 1024)
on_page("synapse memory size printed", "65,536 synapses of 4 bits are 262,144 bits, 32 KiB")
nmfig = open(os.path.join(ROOT, "src", "learn", "components", "lesson-labs", "neuromorph-reading-flow", "NmFigures.jsx"), encoding="utf-8").read()
page_src = open(os.path.join(ROOT, "src", "learn", "data", "topics", "neuromorph.jsx"), encoding="utf-8").read()
check("ODIN's 0.086 mm² in the caption matches the paper's title in the references", "0.086 mm²" in nmfig and "A 0.086-mm² 12.7-pJ/SOP 64k-synapse 256-neuron" in page_src)
check("no Loihi core count is stated (Davies 2018 unread)", "Loihi" in page_src and not __import__("re").search(r"Loihi[^.]{0,60}\b\d+\s*cores", page_src))
print("failures:", fails)
sys.exit(1 if fails else 0)
