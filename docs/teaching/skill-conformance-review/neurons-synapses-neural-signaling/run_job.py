"""python -B run_job.py <label> <sigma|-> <stop|-> world <number> <tuning> <electrodes> [settings]

Runs public/learn-code/signalling/stairwell.py for one world and appends the job's own
processor time to budget.tsv beside this file.  A sigma or stop other than "-" overrides
the hash level (uV before the band) or the inner stop (um): used ONLY to check the design
review's table in its own conditions; such runs are saved under runs/check_*.json.
"""
import json
import os
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
CODE = os.path.abspath(os.path.join(HERE, "..", "..", "..", "..", "public", "learn-code", "signalling"))
sys.path.insert(0, CODE)
import numpy as np
import stairwell as s

label, sigma, stop = sys.argv[1:4]
args = sys.argv[4:]
if args[0] == "planted":
    rows = s.planted()
    json.dump(dict(rows=rows), open(os.path.join(CODE, "runs", "planted.json"), "w", encoding="utf-8"), indent=1)
else:
    check = sigma != "-" or stop != "-"
    if sigma != "-":
        s.SIGMA_BG = float(sigma)
    if stop != "-":
        s.R_STOP = float(stop)
    world, tuning, n_elec = int(args[1]), args[2], int(args[3])
    settings = len(args) > 4
    out = s.run_world(world, tuning, n_elec, settings)
    kind = "check" if check else "settings" if settings else "world"
    name = f"{kind}_{world}_{tuning}_e{n_elec}" + (f"_s{sigma}_r{stop}" if check else "") + ".json"
    os.makedirs(os.path.join(CODE, "runs"), exist_ok=True)
    json.dump(out, open(os.path.join(CODE, "runs", name), "w", encoding="utf-8"))
    i = out["info"]
    print(name, "threshold %.1f audible median %.1f (%d-%d) crossings %.1f/s caught %.3f outside %.3f unowned %.3f largest %.0f" % (
        np.mean([a["threshold_uv"] for a in i]), np.median([a["audible"] for a in i]), min(a["audible"] for a in i),
        max(a["audible"] for a in i), np.mean([a["crossings_per_s"] for a in i]),
        sum(a["caught_audible_per_s"] for a in i) / sum(a["audible_true_per_s"] for a in i),
        sum(a["caught_outside_per_s"] for a in i) / sum(a["detections_per_s"] for a in i),
        sum(a["unowned_per_s"] for a in i) / sum(a["detections_per_s"] for a in i), max(a["largest_uv"] for a in i)))
    if not settings:
        for ne, row in out["sweep"].items():
            print(f"  {ne:>2} el: " + "  ".join(f"{a} {np.median(v['r2']):.3f}|{np.median(v['cos']):.3f}" for a, v in row.items()))
try:
    import psutil
    peak = psutil.Process(os.getpid()).memory_info().peak_wset / 1e6
except Exception:
    peak = float("nan")
p = time.process_time()
with open(os.path.join(HERE, "budget.tsv"), "a", encoding="utf-8") as f:
    f.write(f"{time.strftime('%H:%M:%S')}\t{label}\t{' '.join(sys.argv[2:])}\t{p:.1f}\t{peak:.0f}\n")
print(f"job proc_s {p:.1f}, peak {peak:.0f} MB")
