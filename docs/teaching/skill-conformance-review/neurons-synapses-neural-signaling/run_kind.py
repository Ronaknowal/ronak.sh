"""python -B run_kind.py <aligned|opposed> : the settings search for the aligned or the opposed
world, on world 3001 of that kind with 8 electrodes.  Alignment, number of components, the
depth split's form are taken from the spread search; K, the bands' edges, the crossing
count's threshold and the level's form are searched again.
Writes public/learn-code/signalling/runs/settings_3001_<kind>_e8.json and the budget line."""
import json, os, sys, time
HERE = os.path.dirname(os.path.abspath(__file__))
CODE = os.path.abspath(os.path.join(HERE, "..", "..", "..", "..", "public", "learn-code", "signalling"))
sys.path.insert(0, CODE)
import stairwell as s
s.SEARCH = dict(s.SEARCH, align=("trough",), pcs=(5,), depth=("equal",), cross=(4.0, 5.0, 6.0, 8.0, 10.0, 12.0, 16.0))
kind = sys.argv[1]
out = s.run_world(3001, kind, 8, True)
out["search"] = {k: list(v) for k, v in s.SEARCH.items()}
json.dump(out, open(os.path.join(CODE, "runs", f"settings_3001_{kind}_e8.json"), "w", encoding="utf-8"))
p = time.process_time()
open(os.path.join(HERE, "budget.tsv"), "a", encoding="utf-8").write(f"{time.strftime('%H:%M:%S')}\tsettings search, {kind} world 3001, 8 electrodes\t-\t{p:.1f}\t-\n")
print("proc_s", round(p, 1))
