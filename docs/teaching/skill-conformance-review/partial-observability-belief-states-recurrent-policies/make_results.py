"""Writes src/learn/data/pomdp-results.js from the saved program outputs. Run from the repository root."""
import json
import sys
from pathlib import Path
import numpy as np

code = Path("public/learn-code/pomdp")
ladder = json.loads((code / "memory_ladder.json").read_text())
keep = {road: {k: (round(v, 4) if not isinstance(v, dict) else {a: round(b, 4) for a, b in v.items()})
               for k, v in row.items() if k in ("window", "cutoff", "belief", "counted")} for road, row in ladder.items()}
arms = ["road-0", "road-3", "short-road-first"]
if "--partial" in sys.argv:
    runs = {a: [round(float(np.load(p)["score"]), 4) for p in sorted((code / "runs").glob(f"{a}-2*.npz"))] for a in arms}
else:
    saved = np.load(code / "recurrent_runs.npz")
    runs = {a: [round(float(v), 4) for v in saved[f"{a}/score"]] for a in arms}
    assert all(len(v) == 10 for v in runs.values())
text = "// Written by make_results.py from memory_ladder.json and recurrent_runs.npz. Do not edit by hand.\n"
text += f"export const LADDER = {json.dumps(keep)};\nexport const RUNS = {json.dumps(runs)};\n"
Path("src/learn/data/pomdp-results.js").write_text(text, encoding="utf8", newline="\n")
print(runs)
