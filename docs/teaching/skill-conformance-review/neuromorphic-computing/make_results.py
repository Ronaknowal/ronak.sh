"""Collect the saved runs into src/learn/data/neuromorph-results.js (the only data file the page reads).
Run after judge.py and energy.py:  python -B make_results.py"""
import json, os, sys
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
RUNS = os.path.join(HERE, "runs")
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "public", "learn-code", "neuromorph"))
import plan as P  # noqa: E402

load = lambda f: json.load(open(os.path.join(RUNS, f)))
judge, energy, chosen = load("judge.json"), load("energy.json"), load("chosen.json")
chip = load("finals-chip.json")["rows"]
onchip = load("finals-onchip.json")["rows"]
W = P.SETTINGS_WORLDS


def r4(x):
    if isinstance(x, float):
        return round(x, 6)
    if isinstance(x, dict):
        return {k: r4(v) for k, v in x.items()}
    if isinstance(x, list):
        return [r4(v) for v in x]
    return x


# settings-world curves for the on-chip lab: mean of the two worlds, at each arm's chosen largest weight
oc = [load(f"settings-onchip-{w}.json") for w in W]
curves = {}
for bits in P.CHIP_WIDTHS:
    for mode in ("nearest", "stochastic"):
        wmax = chosen["onchip"][mode][str(bits)]["wmax"]
        curves[f"{mode}|{bits}"] = dict(wmax=wmax, acc=[float(np.mean([o["scores"][f"{mode}|{bits}|{wmax}|{e}"] for o in oc])) for e in P.ETAS])
clip = load("settings-clip.json")["scores"]
clipmeans = {str(b): {str(fr): float(np.mean([clip[f"{w}|{b}|{fr}"] for w in W])) for fr in P.CLIP_FRACTIONS + P.CLIP_WIDE} for b in P.WIDTHS}
tune = {}
for b in P.TUNE_WIDTHS:
    s = load(f"settings-tune-{b}.json")["scores"]
    if os.path.exists(os.path.join(RUNS, f"settings-tune-{b}-wide.json")):
        s.update(load(f"settings-tune-{b}-wide.json")["scores"])
    tune[str(b)] = {k: v for k, v in s.items()}
spikes = {str(b): {arm: float(np.mean([r["widths"][str(b)][arm + " spikes"] for r in chip])) for arm in ("chip B_V 0", "chip B_V 6", "weights only", "toward zero")} for b in P.WIDTHS}
spikes["float"] = float(np.mean([r["float_spikes"] for r in chip]))
spikes["B_V 0, decay toward zero"] = {str(b): float(np.mean([r["widths"][str(b)]["B_V 0, decay toward zero spikes"] for r in chip])) for b in (4, 3)}
data = dict(worlds=P.FINAL_WORLDS, widths=P.WIDTHS, chipWidths=P.CHIP_WIDTHS, etas=P.ETAS, judge=judge, energy=energy, chosen=chosen,
            curves=curves, clip=clipmeans, tune=tune, spikes=spikes,
            stochasticSeeds={str(b): [r["widths"][str(b)]["stochastic seeds"] for r in onchip] for b in P.CHIP_WIDTHS})
for k in ("acc",):
    pass
out = "/* Saved results of the lesson Neuromorphic Computing, collected by make_results.py from its runs. */\nexport const nm = " + json.dumps(r4(data), separators=(",", ":")) + ";\n"
open(os.path.join(ROOT, "src", "learn", "data", "neuromorph-results.js"), "w", encoding="utf-8", newline="\n").write(out)
print("written", len(out), "characters")
