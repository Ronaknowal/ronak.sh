"""Writes src/learn/data/glia-results.js from the three raw result files in
public/learn-code/glia-myelin/ (fibre_speeds.json, audible_results.json, budget_results.json).

    python make_results.py            writes the module
    python make_results.py --print    prints it instead (check_claims.py compares)

Nothing is rounded here: the page rounds once, where it prints. The success lines A1 to A7,
B1 to B8 and C, fixed in research.md before the final runs, are judged here.
"""
import json
import os
import statistics
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
CODE = os.path.join(ROOT, "public", "learn-code", "glia-myelin")
OUT = os.path.join(ROOT, "src", "learn", "data", "glia-results.js")
SPACINGS = [479, 600, 700, 1000]
LOADS = [1, 10, 40]
MECHANISMS = ["dead zone", "thinned zone", "weaker spikes", "higher floor", "random loss"]


def load(name):
    with open(os.path.join(CODE, name), encoding="utf-8") as f:
        return json.load(f)


def build():
    speeds = load("fibre_speeds.json")["speeds"]
    aud = load("audible_results.json")
    bud = load("budget_results.json")

    def v(axon, ratio, L, ld=1, sw=1, seg=4, dt=20):
        return speeds[f"axon{axon:g}_ratio{ratio:g}_L{L:g}_load{ld:g}_switch{sw:g}_seg{seg}_dt{dt:g}"]

    def ratios(ld, sw=1, seg=4, dt=20):
        return [v(2.6, 0.62, 329, ld, sw, seg, dt) / v(2.6, 0.62, L, ld, sw, seg, dt) for L in SPACINGS]

    hops = {str(d): 100 * d / v(d, 0.69, 100 * d) for d in (0.5, 1, 2, 5, 10, 20)}
    hop_spread = max(hops.values()) / min(hops.values()) - 1
    main = {f"load{ld}": ratios(ld) for ld in LOADS}
    slow = {f"load{ld}": ratios(ld, sw=8) for ld in LOADS}
    refine = {}
    worst = 0.0
    for ld in LOADS:
        for name, seg, dt in (("eight compartments", 8, 20), ("half the step", 4, 10)):
            r = ratios(ld, seg=seg, dt=dt)
            change = [abs(a / b - 1) for a, b in zip(r, main[f"load{ld}"])]
            refine[f"load{ld}|{name}"] = {"ratios": r, "change": change}
            worst = max(worst, max(change))
    grids = {1: [150, 250, 400, 600, 800, 1150], 10: [400, 600, 800, 1150, 1600, 2500]}
    best = {f"load{ld}": max(g, key=lambda L: v(10, 0.69, L, ld)) for ld, g in grids.items()}
    every = [x for t in (main, slow) for r in t.values() for x in r]
    fibre = {"spacings": SPACINGS, "hopUs": hops, "hopSpread": hop_spread, "ratios": main, "slowSwitch": slow,
             "refine": refine, "refineWorst": worst, "bestSpacing": best, "lowestRatio": min(every),
             "highestRatio": max(every)}

    lines = {
        "A1": {"pass": hop_spread <= 0.10, "value": hop_spread},
        "A2": {"pass": min(main["load1"]) >= 1.05, "value": main["load1"]},
        "A3": {"pass": max(main["load40"]) <= 0.95, "value": main["load40"]},
        "A4": {"pass": 0.95 <= min(main["load10"]) and max(main["load10"]) <= 1.12, "value": main["load10"]},
        "A5": {"pass": min(every) >= 0.75, "value": min(every)},
        "A6": {"pass": 250 <= best["load1"] <= 600 and best["load10"] >= 800, "value": best},
        "A7": {"pass": worst < 0.01, "value": worst,
               "note": "the 14 mm gap was not settled: the run was stopped after 208.5 s of processor time"},
    }
    for name, line in aud["lines"].items():
        lines[name] = {"pass": line["pass"], "value": line["value"]}
    heat = bud["heat"]
    c_values = {"radiusFast": heat["fast"]["conduction_only_within_10_percent_below_mm"],
                "radiusSlow": heat["slow"]["conduction_only_within_10_percent_below_mm"],
                "baseFast": heat["fast"]["base_4p55mm_too_hot_factor"],
                "baseSlow": heat["slow"]["base_4p55mm_too_hot_factor"],
                "sinkSlow": heat["slow"]["sink_mw_g_k"], "sinkFast": heat["fast"]["sink_mw_g_k"]}
    targets = {"radiusFast": 0.290, "radiusSlow": 0.658, "baseFast": 2.57, "baseSlow": 1.69,
               "sinkSlow": 11.7, "sinkFast": 60.2}
    digits = {"radiusFast": 3, "radiusSlow": 3, "baseFast": 2, "baseSlow": 2, "sinkSlow": 1, "sinkFast": 1}
    lines["C"] = {"pass": all(round(c_values[k], digits[k]) == targets[k] for k in targets), "value": c_values}

    def summary(values):
        return {"median": statistics.median(values), "min": min(values), "max": max(values)}

    worlds = {}
    for key, world in aud["worlds"].items():
        w = {"dial": world["dial"]}
        for electrodes, table in world["by_electrodes"].items():
            w[f"e{electrodes}"] = {
                m: {"kept": summary(t["kept"]), "threshold": t["threshold"][0],
                    "medianOverT": summary(t["median_over_T"]), "largest": summary(t["largest"])}
                for m, t in table.items()}
        worlds[key] = w
    day = [c / 32 for c in aud["worlds"]["alpha2"]["by_electrodes"]["32"]["day one"]["count"]]
    audible = {"keep": aud["keep"], "dayPerElectrode": [min(day), max(day)], "worlds": worlds,
               "zone": aud["zone_50um"], "mechanisms": MECHANISMS}
    return {"fibre": fibre, "audible": audible, "budget": bud, "lines": lines}


def text():
    r = build()
    head = ("/* Results of the lesson \"Neural Cell Biology: Glia, Myelin, Metabolism and the Blood-Brain\n"
            " * Barrier\".  GENERATED by docs/teaching/skill-conformance-review/<topic id>/make_results.py\n"
            " * from the three result files in public/learn-code/glia-myelin/.  Do not edit by hand.\n"
            " * Nothing is rounded here.  fibre.ratios: speed at 329 um divided by speed at 479, 600, 700\n"
            " * and 1000 um, mouse-sized fibre, node bare (load1) or loaded 10 and 40 times.  audible:\n"
            " * medians, smallest and largest over the 20 arrays 5100-5119.  lines: the success lines. */\n")
    return head + "".join(f"export const {k} = {json.dumps(val, ensure_ascii=False)};\n" for k, val in r.items())


if __name__ == "__main__":
    if "--print" in sys.argv:
        sys.stdout.reconfigure(encoding="utf-8")
        sys.stdout.write(text())
    else:
        with open(OUT, "w", encoding="utf-8", newline="\n") as f:
            f.write(text())
        r = build()
        for name, line in r["lines"].items():
            print(f"{name}: {'holds' if line['pass'] else 'FAILS'}  {json.dumps(line['value'])[:150]}")
