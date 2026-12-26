"""Tables and intervals from the saved results in runs/ (no training). python report.py

Every line shows the mean of the ten networks and, in brackets, the smallest and the largest. A difference comes with the
95% t interval over the ten seeds; the two arms of a difference share pictures, labels and start."""
import json
from pathlib import Path

import numpy as np
from scipy import stats

RUNS = Path(__file__).parent / "runs"
MAIN, END = 1000, 4000                 # steps of the main comparison (frozen before the tuning seeds were opened) and of the end (set during tuning, before any score was seen)


def interval(d):
    d = np.asarray(d); half = stats.t.ppf(0.975, len(d) - 1) * d.std(ddof=1) / np.sqrt(len(d))
    return d.mean(), d.mean() - half, d.mean() + half


def show(d):
    return "{:+.3f} [{:+.3f}, {:+.3f}]".format(*interval(d))


def load(what="encoders"):
    """encoders: {(asked, pictures, share, step): {score: one value for each seed}}"""
    out = {}
    for path in sorted(RUNS.glob("encoder_*.json")):
        q = json.loads(path.read_text()); a = q["settings"]
        out[a["target"], a["pictures"], a["r_mask"], q["step"]] = {k: [r[k] for r in q["rows"]] for k in q["rows"][0] if k != "seed"} | dict(seeds=a["seeds"])
    return out


def rivals():
    rows = [json.loads(p.read_text()) for p in sorted(RUNS.glob("rivals_*.json"), key=lambda p: int(p.stem.split("_s")[-1]))]
    return {n: {k: [r[n][k] for r in rows] for k in rows[0][n] if k != "seed"} for n in rows[0]}


def tuned():
    """{start: {probe, tuned: one test score for each seed, the best of six settings on validation mats}}"""
    q = [json.loads(p.read_text()) for p in sorted(RUNS.glob("tuned_*.json"))]
    probe, out = json.loads((RUNS / "same_draw.json").read_text()), {}
    for j, start in enumerate(q[0]["starts"]):
        val = np.array([[s["validation"][j] for s in r["scores"].values()] for r in q]).reshape(-1, len(q[0]["seeds"]))
        test = np.array([[s["test"][j] for s in r["scores"].values()] for r in q]).reshape(-1, len(q[0]["seeds"]))
        best = val.argmax(0)
        out[start] = dict(probe=probe[start], tuned=[float(test[b, i]) for i, b in enumerate(best)],
                          choice=[[r["rate"], int(t)] for r in q for t in r["scores"]], best=best.tolist(),
                          validation={t: np.max([r["scores"][t]["validation"][j] for r in q], 0).tolist() for t in q[0]["scores"]},
                          at_edge=int(sum(q[b // len(q[0]["scores"])]["rate"] in (min(r["rate"] for r in q), max(r["rate"] for r in q)) for b in best)))
    return out


def line(name, r):
    cell = lambda k: "{:.3f} ({:.2f} to {:.2f})".format(np.mean(r[k]), min(r[k]), max(r[k])) if k in r else " " * 21
    print(f"  {name:34s} {cell('weave'):23s} {cell('weave_many'):23s} {cell('lamp'):23s} {max(r['dropped']) if 'dropped' in r else '':>4}")


if __name__ == "__main__":
    e, v = load(), rivals()
    head = f"  {'':34s} {'weave, 10 labels each':23s} {'weave, 500 each':23s} {'lamp side, 10 each':23s} dropped"
    print("WITHOUT MASKED TRAINING\n" + head)
    for n, r in v.items():
        line(n, r)
    print("\nHALF HIDDEN, by training step\n" + head)
    for (target, pictures, share, step), r in sorted(e.items(), key=lambda q: (q[0][1] != "mats", q[0][1], q[0][0], q[0][3])):
        if share == 0.5:
            line(f"{target}{'' if pictures == 'mats' else ' on ' + pictures} after {step}", r)
    at = lambda target, step, share=0.5, pictures="mats": np.array(e[target, pictures, share, step]["weave"])
    print("\nDIFFERENCES, weave, 10 labels each")
    print(f"  (a) evened-out minus brightness: " + ", ".join(f"{s} steps {show(at('evened', s) - at('raw', s))}" for s in (MAIN, END)))
    steps = sorted(s for t, p, q, s in e if (t, p, q) == ("raw", "mats", 0.5))
    first = {t: [next((s for s in steps if at(t, s)[i] >= 0.6), None) for i in range(len(at(t, MAIN)))] for t in ("raw", "evened")}
    print("  (a2) first scored step with 0.6 or more: brightness", first["raw"], "evened-out", first["evened"])
    for t in ("raw", "evened"):
        if (f"words-{t}", "mats", 0.5, MAIN) in e:
            count = next(np.array(r["weave"]) for n, r in v.items() if n.startswith(f"counts-{t}"))
            for s in (MAIN, END):
                print(f"  (b) {t} patches, {s} steps: words minus pixels", show(at(f"words-{t}", s) - at(t, s)), "| words minus word counts", show(at(f"words-{t}", s) - count))
    print("\nAGAINST THE HAND-MADE RULE (stripe strengths, no network), weave, 10 labels each")
    for t in ("words-evened", "evened", "words-raw", "raw", "copy"):
        if (t, "mats", 0.5, MAIN) in e:
            above = next((s for s in steps if at(t, s).mean() > np.mean(v["frequencies"]["weave"])), None)
            print(f"  {t:12s} minus rule: " + ", ".join(f"{s}: {show(at(t, s) - v['frequencies']['weave'])}" for s in steps) + f" | mean first above the rule: {above}")
    if ("copy", "mats", 0.5, END) in e:
        print("\nFEATURES OF A SLOW COPY, minus an untrained encoder on the same pictures")
        for s in steps:
            gain = {p: at("copy", s, 0.5, p) - v[floor]["weave"] for p, floor in (("mats", "untrained"), ("no-lamp", "untrained-no-lamp"), ("evened", "untrained-evened"))}
            print(f"  {s:5d} steps: " + "; ".join(f"{p} {at('copy', s, 0.5, p).mean():.3f}, gain {show(g)}" for p, g in gain.items()) + f"; gain without lamp minus gain on mats {show(gain['no-lamp'] - gain['mats'])}")
        print("  spread of the asked-for features between pictures at one place (0 = collapse), smallest and largest over all networks and steps:",
              *(f"{f([z for (t, p, q, s), r in e.items() if t == 'copy' for z in r['spread']]):.2f}" for f in (min, max)))
    print("\nSHARE HIDDEN, asked for evened-out patches")
    shares = sorted({q for t, p, q, s in e if t == "evened" and p == "mats"})
    for q in shares:
        got = [s for t, p, h, s in e if (t, p, h) == ("evened", "mats", q)]
        print(f"  {q:.0%}: " + ", ".join(f"{s}: {at('evened', s, q).mean():.3f}" for s in sorted(got)) +
              ("" if q == 0.5 else " | minus 50% hidden: " + ", ".join(f"{s} steps {show(at('evened', s, q) - at('evened', s))}" for s in (MAIN, END))))
    if ("raw", "mats", 0.75, MAIN) in e:
        print("  asked for brightness, 75% minus 50% hidden: " + ", ".join(f"{s}: {show(at('raw', s, 0.75) - at('raw', s))}" for s in steps if ("raw", "mats", 0.75, s) in e))
    if list(RUNS.glob("holes_*.json")):
        print("\nINSIDE THE ANSWERS, share of lamp and of weave (0 missing, 1 full strength), mean of ten networks")
        for path in sorted(RUNS.glob("holes_*.json"), key=lambda p: (p.stem.split("_")[1], int(p.stem.split("_t")[-1]))):
            q = json.loads(path.read_text()); m = {k: np.mean([r[k] for r in q["rows"]]) for k in ("lamp", "weave", "miss", "grey")}
            print(f"  {q['settings']['target']:7s} after {q['step']:5d}: lamp {m['lamp']:.2f}, weave {m['weave']:.2f}, miss {m['miss']:.3f} (grey {m['grey']:.3f})")
    if list(RUNS.glob("tuned_*.json")):
        t = tuned()
        print("\nREAD OR TUNE, encoders after 1,000 steps, the same 80 labels")
        for n, r in t.items():
            print(f"  {n:8s} read {np.mean(r['probe']):.3f}, tuned {np.mean(r['tuned']):.3f}", [round(q, 2) for q in r["tuned"]], "settings", [r["choice"][b] for b in r["best"]],
                  "| at the edge of the three rates:", r["at_edge"], "of", len(r["best"]), "| validation, best rate:", ", ".join(f"{t} steps {np.mean(z):.3f}" for t, z in r["validation"].items()),
                  "| later minus earlier", show(np.subtract(*[r["validation"][t] for t in sorted(r["validation"], key=int, reverse=True)])))
        for n in t:
            print(f"  {n} tuned minus the hand-made rule", show(np.subtract(t[n]["tuned"], v["frequencies"]["weave"])))
        for n in t:
            if n != "scratch":
                print(f"  {n} minus untrained start, tuned", show(np.subtract(t[n]["tuned"], t["scratch"]["tuned"])))
