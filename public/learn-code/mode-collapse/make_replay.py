"""Make replay.json, the file behind the lesson's replay lab, from two saved runs of train_ring.py.

Usage:  python make_replay.py runs/plain_0.json runs/r1_1.json
(the runs were saved with --grid: `--method plain --seed 0` and `--method r1 --gamma 10 --seed 1`).
To keep the file small, samples are rounded to two decimals and D(x) is stored as a whole percentage.
"""
import json
import sys

out = {}
for name, path in [("plain", sys.argv[1]), ("r1", sys.argv[2])]:
    run = json.load(open(path))
    for entry in run["history"]:
        entry["samples"] = [[round(x, 2), round(y, 2)] for x, y in entry["samples"]]
        entry["d_percent"] = [int(round(100 * v)) for v in entry.pop("d")]
    out[name] = run
with open("replay.json", "w") as f:
    json.dump(out, f, separators=(",", ":"))
print("wrote replay.json")
