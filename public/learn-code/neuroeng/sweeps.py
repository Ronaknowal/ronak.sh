"""The two sweeps of the page, with every world and a 95% t interval.

clinic.py prints the same sweeps as means only (`python clinic.py share`,
`python clinic.py speed`).  This program runs the same worlds (seeds 101 to 105,
the five worlds of the rebuilt clinic that are NOT the 20 final worlds) with the
same arms and saves every world's score to sweeps.json.

  share   the share of shocks at the forearm or beyond that also twitch the
          muscle directly.  0.35 on the rest of the page, picked by hand.
  speed   how much the delay per link differs between people (standard
          deviation as a share of the population value).  0 on the rest of
          the page.

    OMP_NUM_THREADS=1 python sweeps.py
"""
import json
import os
import sys
import time
import numpy as np
from clinic import run_world, ci95

SEEDS = [101, 102, 103, 104, 105]
ARMS = [("chart_answered_seen", "look-up, yes/no"),
        ("chart_times_seen", "look-up, times"),
        ("rule_predicted_seen", "walk, predicted times"),
        ("rule_cut_seen", "walk, one learned cut")]


def sweep(name, settings, make):
    out = []
    print(f"-- {name} --")
    for value in settings:
        rows = [run_world(s, *make(value)) for s in SEEDS]
        entry = {"setting": value, "cut_kept": [r["cut_best"] for r in rows]}
        print(f"{name} {value:.2f}   cut kept by the walking rule (ms): {entry['cut_kept']}")
        for key, label in ARMS:
            v = [r[key] for r in rows]
            entry[key] = v
            print(f"   {label:24s} {np.mean(v):6.3f} +/-{ci95(v):5.3f}   "
                  + " ".join(f"{x:.3f}" for x in v))
        out.append(entry)
    print()
    return out


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    started = time.process_time()
    print("seeds 101-105, 400 records, 400 familiar test cases per world; mean, 95% t half-width (df 4), "
          "then the five worlds\n")
    result = {
        "share": sweep("share", (0.0, 0.2, 0.35, 0.5, 0.8, 1.0), lambda v: (v, 0.0)),
        "speed": sweep("speed", (0.0, 0.1, 0.2, 0.3), lambda v: (0.35, v)),
    }
    here = os.path.dirname(os.path.abspath(__file__))
    with open(os.path.join(here, "sweeps.json"), "w", encoding="utf-8", newline="\n") as f:
        json.dump(result, f, indent=1)
    print(f"processor time {time.process_time() - started:.0f} s")
