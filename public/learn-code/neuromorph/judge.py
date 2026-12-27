"""Judge the lines written down before the final runs, from the saved runs (runs/finals-*.json).
Prints every arm's accuracy per world and width, means with 95 % t intervals over the ten worlds,
paired differences, and each line as passed / failed. Writes runs/judge.json.
"Settled" means the 95 % t interval of a paired difference excludes 0."""
import json, os, re, sys
import numpy as np
from scipy import stats
import plan as P

sys.stdout.reconfigure(encoding="utf-8")
load = lambda f: json.load(open(os.path.join(P.RUNS, f)))


def interval(v):
    v = np.asarray(v, float)
    m, se = v.mean(), v.std(ddof=1) / np.sqrt(len(v))
    h = stats.t.ppf(0.975, len(v) - 1) * se
    return dict(mean=float(m), lo=float(m - h), hi=float(m + h), values=[float(a) for a in v])


def show(name, v):
    s = interval(v)
    print(f"  {name}: " + " ".join(f"{a:.4f}" for a in v) + f"  mean {s['mean']:.4f} ({s['lo']:.4f} to {s['hi']:.4f})")
    return s


def dshow(name, a, b):
    d = interval(np.asarray(a) - np.asarray(b))
    print(f"  {name}: {d['mean']:+.4f} (95 % t interval {d['lo']:+.4f} to {d['hi']:+.4f}; {'settled' if d['lo'] * d['hi'] > 0 else 'not settled'})")
    return d


spike = {"acc": load("finals-nets-spike-0-5.json")["acc"] + load("finals-nets-spike-5-10.json")["acc"]}
twin = load("finals-nets-twin-0-5.json")
chip, table, onchip = load("finals-chip.json")["rows"], load("finals-table.json")["rows"], load("finals-onchip.json")["rows"]
tune = {b: load(f"finals-tune-{b}.json")["acc"] for b in P.TUNE_WIDTHS if os.path.exists(os.path.join(P.RUNS, f"finals-tune-{b}.json"))}
# fine-tuning at 2 bits was not run in the finals (budget): every settings-world score at 2 bits was at chance
res = {"acc": {}, "summary": {}, "diff": {}, "lines": {}}

# The SNN lesson's own final accuracies, as its judge printed them
ref = {}
for line in open(os.path.join(P.HERE, "..", "snn", "judge.stdout.txt"), encoding="utf-8"):
    m = re.match(r"\s+(SNN \(surrogate\)|non-spiking twin|coincidence table): ((?:[0-9.]+ ){10})", line)
    if m:
        ref[m.group(1)] = [float(v) for v in m.group(2).split()]

print("test accuracy per world (", " ".join(str(w) for w in P.FINAL_WORLDS), ")")
A = res["acc"]
A["float"] = spike["acc"]; A["twin float"] = twin["acc"]; A["table float"] = [r["float"] for r in table]
for k in ("float", "twin float", "table float"):
    res["summary"][k] = show(k, A[k])
arms = ("weights only", "chip B_V 0", "chip B_V 6", "toward zero", "clipped", "B_V 0, decay toward zero", "twin weights only")
for bits in P.WIDTHS:
    b = str(bits)
    print(f"{bits} bits")
    for arm in arms:
        if arm in chip[0]["widths"][b]:
            A[f"{arm}|{b}"] = [r["widths"][b][arm] for r in chip if arm in r["widths"][b]]   # the twin: worlds 3001-3005
            res["summary"][f"{arm}|{b}"] = show(arm, A[f"{arm}|{b}"])
    if bits in tune:
        A[f"fine-tuned|{b}"] = tune[bits]
        res["summary"][f"fine-tuned|{b}"] = show("fine-tuned", tune[bits])
    A[f"table|{b}"] = [r["widths"][b] for r in table]
    res["summary"][f"table|{b}"] = show("coincidence table", A[f"table|{b}"])
    chips = [A[f"{a}|{b}"] for a in ("chip B_V 6", "clipped", "fine-tuned") if f"{a}|{b}" in A]
    A[f"best chip|{b}"] = list(np.max(np.array(chips), axis=0))
    res["summary"][f"best chip|{b}"] = show("best chip arm per world (B_V 6, clipped, fine-tuned where run)", A[f"best chip|{b}"])
    print(f"  hidden spikes per cell, chip B_V 0 / B_V 6: {np.mean([r['widths'][b]['chip B_V 0 spikes'] for r in chip]):.3f} / {np.mean([r['widths'][b]['chip B_V 6 spikes'] for r in chip]):.3f}"
          f" (float {np.mean([r['float_spikes'] for r in chip]):.3f})")
print("learning the readout on the chip")
A["offchip float"] = [r["offchip_float"] for r in onchip]; A["onchip float"] = [r["onchip_float"] for r in onchip]
res["summary"]["offchip float"] = show("off-chip, floating point", A["offchip float"])
res["summary"]["onchip float"] = show("on-chip, no rounding", A["onchip float"])
for bits in P.CHIP_WIDTHS:
    b = str(bits)
    print(f"{bits} bits")
    for arm in ("offchip", "nearest", "stochastic", "nearest at stochastic's rate"):
        A[f"on {arm}|{b}"] = [r["widths"][b][arm] for r in onchip]
        res["summary"][f"on {arm}|{b}"] = show(arm, A[f"on {arm}|{b}"])

print("paired differences over the ten worlds")
D = res["diff"]
D["L1"] = dshow("8 bits: chip B_V 6 - float", A["chip B_V 6|8"], A["float"])
D["L2"] = dshow("3 bits: chip B_V 6 - chip B_V 0", A["chip B_V 6|3"], A["chip B_V 0|3"])
D["L2 at 4"] = dshow("4 bits: chip B_V 6 - chip B_V 0", A["chip B_V 6|4"], A["chip B_V 0|4"])
D["L3"] = dshow("5 bits: chip B_V 6 - toward zero", A["chip B_V 6|5"], A["toward zero|5"])
D["L3 at 4"] = dshow("4 bits: chip B_V 6 - toward zero", A["chip B_V 6|4"], A["toward zero|4"])
nt = len(A["twin weights only|4"])
D["L4"] = dshow(f"4 bits, weights only: SNN - twin (worlds 3001-{3000 + nt})", A["weights only|4"][:nt], A["twin weights only|4"])
for bits in P.WIDTHS:
    D[f"SNN - twin weights only {bits}"] = dshow(f"{bits} bits, weights only: SNN - twin (worlds 3001-{3000 + nt})", A[f"weights only|{bits}"][:nt], A[f"twin weights only|{bits}"])
for bits in P.WIDTHS:
    D[f"L5' {bits}"] = dshow(f"{bits} bits: table - best chip arm", A[f"table|{bits}"], A[f"best chip|{bits}"])
    D[f"table 2 vs chip {bits}"] = dshow(f"table at 2 bits - best chip arm at {bits} bits", A["table|2"], A[f"best chip|{bits}"])
D["L6"] = dshow("3 bits: fine-tuned - chip B_V 6", A["fine-tuned|3"], A["chip B_V 6|3"])
D["L7"] = dshow("3 bits: B_V 0 with decay toward zero - chip B_V 6", A["B_V 0, decay toward zero|3"], A["chip B_V 6|3"])
D["L8"] = dshow("on-chip 8 bits: nearest at stochastic's rate - stochastic", A["on nearest at stochastic's rate|8"], A["on stochastic|8"])
D["L9"] = dshow("on-chip 8 bits: nearest - stochastic (each its own rate)", A["on nearest|8"], A["on stochastic|8"])
D["L10"] = dshow("on-chip 4 bits: stochastic - nearest (each its own rate)", A["on stochastic|4"], A["on nearest|4"])
D["L11"] = dshow("on-chip no rounding - off-chip at 8 bits", A["onchip float"], A["on offchip|8"])
for bits in (6, 3):
    dshow(f"on-chip {bits} bits: nearest - stochastic", A[f"on nearest|{bits}"], A[f"on stochastic|{bits}"])
for bits in (8, 4):
    for mode in ("nearest", "stochastic"):
        D[f"offchip - {mode} {bits}"] = dshow(f"{bits} bits: off-chip download - on-chip {mode}", A[f"on offchip|{bits}"], A[f"on {mode}|{bits}"])

L_ = res["lines"]
L_["L0"] = bool(all(abs(a - b) < 5e-5 for k, mine in (("SNN (surrogate)", A["float"]), ("non-spiking twin", A["twin float"]), ("coincidence table", A["table float"])) for a, b in zip(mine, ref[k])))
L_["L1"] = bool(all(abs(a - b) <= 0.01 for a, b in zip(A["chip B_V 6|8"], A["float"])))
L_["L2"] = bool(D["L2"]["lo"] > 0)
L_["L3"] = bool(D["L3"]["lo"] > 0)
L_["L4"] = bool(D["L4"]["lo"] >= -0.03 and D["L4"]["hi"] <= 0.03)
L_["L5"] = bool(D["L5' 3"]["lo"] > 0)
L_["L5'"] = {str(b): bool(D[f"L5' {b}"]["lo"] > 0) for b in P.WIDTHS}
L_["L6"] = bool(D["L6"]["lo"] > 0)
L_["L7"] = bool(sum(a <= b - 0.10 for a, b in zip(A["B_V 0, decay toward zero|3"], A["chip B_V 6|3"])) >= 9)
L_["L8"] = bool(D["L8"]["mean"] <= -0.20 and D["L8"]["hi"] < 0)
L_["L9"] = bool(D["L9"]["lo"] >= -0.02 and D["L9"]["hi"] <= 0.02)
L_["L10"] = bool(D["L10"]["mean"] <= 0 or D["L10"]["lo"] <= 0)
L_["L11"] = bool(D["L11"]["mean"] >= -0.01)
print("lines")
for k, v in L_.items():
    print(f"  {k}: {v if isinstance(v, dict) else ('passed' if v else 'failed')}")
json.dump(res, open(os.path.join(P.RUNS, "judge.json"), "w"), indent=1)
