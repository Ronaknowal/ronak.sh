"""Writes src/learn/data/jepa-ext-results.js from the saved runs: the page's tables, drawings and labs read it.
usage: python make_results.py   (run report.py first)
"""
import json, os
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "..", "..", "src", "learn", "data", "jepa-ext-results.js")
SEEDS = list(range(9101, 9111))


def rnd(x, d=5):
    if isinstance(x, float):
        return round(x, d)
    if isinstance(x, dict):
        return {k: rnd(v, d) for k, v in x.items()}
    if isinstance(x, list):
        return [rnd(v, d) for v in x]
    return x


def main(runs=os.path.join(HERE, "runs")):
    S = json.load(open(f"{runs}/summary.json")); ex = json.load(open(f"{runs}/extras.json"))
    gate = json.load(open(f"{runs}/gate.json")); sub = json.load(open(f"{runs}/subsets.json")); sharp = json.load(open(f"{runs}/sharp.json"))
    run = json.load(open(f"{runs}/run_9101_draught_between.json"))
    starts = {}
    for h in ("draught", "calm"):
        starts[h] = [json.load(open(f"{runs}/run_{s}_{h}_between.json"))["without_claw"] for s in SEEDS]
    calm_place = {p: [dict(seed=r["seed"], keeps=r["keeps"], claw=r["reads"]["claw"], shares=r["shares"]) for r in gate
                      if r["sigma"] == 0 and r["placement"] == p] for p in ("below", "between", "above")}
    trace = {a: dict(trace=run["arms"][a]["trace"]) for a in ("objective's best, size 2", "hand-made, distance to goal")}
    import claw                                # the goals of those plays: the first draw of study.py's play generator
    trace["goal"] = [float(v) for v in claw.starts(200, np.random.default_rng(9101 + 5000))[2][:3]]
    a2 = run["arms"]["objective's best, size 2"]
    trace["objective's best, size 2"].update(promised_last=a2["promised_last"][:3], seen_after=a2["seen_after"][:3], lamp_part=a2["lamp_part"])
    res = dict(
        seeds=SEEDS, floor=S["floor"], rms=S["rms"], grabs=S["grabs"], trolley=S["trolley"], keeps=S["keeps"],
        reads=S["reads"], shares=S["shares"], loss=S["loss"], predicted=S["predicted"], size1Loss=S["size1_loss"],
        otherLoss=S["other_loss"], withoutPush=S["without_push"], learned=S["learned"], lampRow=S["lamp_row"],
        lines=dict(L0=S["L0"], L1=S["L1"], L1b=S["L1b"], L2=S["L2"], L2b=S["L2b"], L3=S["L3"], L4=S["L4"], L4c=S["L4c"]),
        startsWithoutClaw=starts,
        placements=dict(draught=dict(below=[dict(seed=s, keeps=ex[f"placement_below_{s}"]["keeps"], claw=ex[f"placement_below_{s}"]["reads"]["claw"], shares=ex[f"placement_below_{s}"]["shares"]) for s in SEEDS],
                                     above=[dict(seed=s, keeps=ex[f"placement_above_{s}"]["keeps"], claw=ex[f"placement_above_{s}"]["reads"]["claw"], shares=ex[f"placement_above_{s}"]["shares"]) for s in SEEDS]),
                        calmTuning=calm_place),
        pullback={f"{b}": [ex[f"pullback_{b}_{s}"] for s in (9101, 9102, 9103)] for b in ("0.0", "0.05", "0.2")},
        subsets=sub, sharp=sharp, trace=trace)
    text = ("// Written by public/learn-code/jepa-ext/make_results.py from the saved runs in public/learn-code/jepa-ext/runs/.\n"
            "// Do not edit by hand.\nexport const results = " + json.dumps(rnd(res), separators=(",", ":")) + ";\n")
    open(OUT, "w", encoding="utf-8", newline="\n").write(text)
    print(f"wrote jepa-ext-results.js, {len(text)} characters")


if __name__ == "__main__":
    main()
