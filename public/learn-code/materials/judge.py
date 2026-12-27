"""Read runs/<setting>.json, print the tables of the page and judge the success lines.

    python judge.py        prints everything; writes runs/judge.json
"""
import json
import sys
from pathlib import Path

import numpy as np
from scipy import stats

sys.stdout.reconfigure(encoding="utf-8")
HERE = Path(__file__).resolve().parent
DAYS = ["30", "60", "90", "120", "180"]
SETTINGS = ["default", "rough_off", "fmax_2k", "noise_0.01", "noise_0.10", "leak_0.2", "leak_1.0",
            "enc_30k", "enc_300k", "share_0.25", "share_0.75", "label_0.05", "label_0.2", "nfreq_25"]
ONE = ["1 kHz below day one", "1 kHz fall from its own peak", "phase change at 1 kHz",
       "lowest frequency below day one", "highest frequency below day one"]
ARMS = ONE + ["two readings, either", "two readings, logistic", "all frequencies, logistic",
              "calendar", "never failed", "limit: all frequencies and the hidden roughening"]


def ci(x):
    x = np.asarray(x, float)
    m = x.mean()
    h = stats.t.ppf(0.975, len(x) - 1) * x.std(ddof=1) / np.sqrt(len(x)) if len(x) > 1 else float("nan")
    return {"mean": float(m), "half": float(h), "n": int(len(x)), "values": x.tolist()}


def load(s):
    return json.loads((HERE / "runs" / f"{s}.json").read_text(encoding="utf-8"))


def main():
    summary, cpu = {}, 0.0
    edges = []
    for s in SETTINGS:
        data = load(s)
        cpu += data["cpu_seconds"]
        runs = data["runs"]
        assert [r["run"] for r in runs] == list(range(1, 11)), s
        summary[s] = {}
        for d in DAYS:
            cell = {a: ci([r["days"][d]["balanced_accuracy"][a] for r in runs]) for a in ARMS}
            cell["cracked"] = int(sum(r["days"][d]["scored_cracked"] for r in runs))
            cell["intact"] = int(sum(r["days"][d]["scored_intact"] for r in runs))
            cell["left_out"] = int(sum(r["days"][d]["left_out_small"] for r in runs))
            cell["ridges"] = sorted({r["days"][d]["ridge_all"] for r in runs})
            best = max(ONE, key=lambda a: cell[a]["mean"])
            cell["best_one"] = best
            cell["diff_low_vs_1k"] = ci([r["days"][d]["balanced_accuracy"]["lowest frequency below day one"]
                                        - r["days"][d]["balanced_accuracy"]["1 kHz below day one"] for r in runs])
            cell["diff_all_vs_best_one"] = ci([r["days"][d]["balanced_accuracy"]["all frequencies, logistic"]
                                              - r["days"][d]["balanced_accuracy"][best] for r in runs])
            summary[s][d] = cell
            for r in runs:
                for a, i in r["days"][d]["threshold_index"].items():
                    if i is None:
                        continue
                    ii = i if isinstance(i, list) else [i]
                    lim = 40 if isinstance(i, list) else 200
                    if any(v in (0, lim) for v in ii):
                        edges.append((s, d, r["run"], a, i))

    def row(s, a):
        return " | ".join(f"{summary[s][d][a]['mean']:.3f} ± {summary[s][d][a]['half']:.3f}" for d in DAYS)

    for s in SETTINGS:
        print(f"\n== {s}: balanced accuracy, mean ± 95 % t half-width over 10 runs; days {', '.join(DAYS)}")
        print("cracked / intact scored (10 runs): " + ", ".join(f"{summary[s][d]['cracked']}/{summary[s][d]['intact']}" for d in DAYS))
        for a in ARMS:
            print(f"{a} | {row(s, a)}")

    D = summary["default"]
    lines = {}
    lines["L1"] = {"cells": {d: D[d]["diff_low_vs_1k"] for d in DAYS}}
    lines["L1"]["passed"] = all(c["mean"] >= 0.08 and c["mean"] - c["half"] > 0 for c in lines["L1"]["cells"].values())
    lines["L2"] = {"cells": {d: D[d]["diff_all_vs_best_one"] for d in DAYS}, "best_one": {d: D[d]["best_one"] for d in DAYS}}
    lines["L2"]["passed"] = all(c["mean"] >= 0.05 for c in lines["L2"]["cells"].values())
    l3 = {d: summary["rough_off"][d]["lowest frequency below day one"]["mean"] - D[d]["lowest frequency below day one"]["mean"] for d in DAYS}
    lines["L3"] = {"cells": l3, "passed": all(v >= 0.10 for v in l3.values())}
    l4 = {d: D[d]["1 kHz below day one"]["mean"] for d in DAYS}
    lines["L4"] = {"cells": l4, "passed": all(v <= 0.70 for v in l4.values())}
    l5 = {d: summary["fmax_2k"][d]["all frequencies, logistic"]["mean"] - D[d]["all frequencies, logistic"]["mean"] for d in DAYS}
    lines["L5"] = {"cells": l5, "passed": all(v >= -0.03 for v in l5.values())}
    l6 = D["180"]["all frequencies, logistic"]["mean"] - max(D["180"]["two readings, either"]["mean"], D["180"]["two readings, logistic"]["mean"])
    lines["L6"] = {"value": l6, "passed": l6 <= 0.03}
    print("\nSuccess lines")
    print("L1 lowest frequency minus 1 kHz below day one, >= .08 with interval above 0: " +
          ", ".join(f"day {d} {c['mean']:+.3f} ± {c['half']:.3f}" for d, c in lines["L1"]["cells"].items()) + f" -> {'passed' if lines['L1']['passed'] else 'FAILED'}")
    print("L2 all frequencies minus the best one-number reading, >= .05: " +
          ", ".join(f"day {d} {c['mean']:+.3f} ± {c['half']:.3f} (best: {lines['L2']['best_one'][d]})" for d, c in lines["L2"]["cells"].items()) + f" -> {'passed' if lines['L2']['passed'] else 'FAILED'}")
    print("L3 roughening off raises the lowest-frequency reading by >= .10: " + ", ".join(f"day {d} {v:+.3f}" for d, v in l3.items()) + f" -> {'passed' if lines['L3']['passed'] else 'FAILED'}")
    print("L4 1 kHz below day one <= .70: " + ", ".join(f"day {d} {v:.3f}" for d, v in l4.items()) + f" -> {'passed' if lines['L4']['passed'] else 'FAILED'}")
    print("L5 ceiling 2 kHz: all frequencies not lower by more than .03: " + ", ".join(f"day {d} {v:+.3f}" for d, v in l5.items()) + f" -> {'passed' if lines['L5']['passed'] else 'FAILED'}")
    print(f"L6 all frequencies minus the better two-reading rule at day 180, <= .03: {l6:+.3f} -> {'passed' if lines['L6']['passed'] else 'FAILED'}")
    print(f"\nthresholds at an end of their list: {len(edges)}")
    for e in edges[:40]:
        print("  ", e)
    print(f"processor time of the final runs: {cpu / 60:.2f} minutes")
    (HERE / "runs" / "judge.json").write_text(json.dumps({"summary": summary, "lines": lines, "edges": edges, "cpu_seconds": cpu}, indent=1), encoding="utf-8")


if __name__ == "__main__":
    main()
