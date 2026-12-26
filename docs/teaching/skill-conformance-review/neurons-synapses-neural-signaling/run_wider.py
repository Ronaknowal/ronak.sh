"""python -B run_wider.py <world> : the settings search, widened where a best setting lay at
the end of its list (the crossing count's threshold, and the units' number of components).
Writes public/learn-code/signalling/runs/settings_wider_<world>.json and the budget line."""
import json, os, sys, time
HERE = os.path.dirname(os.path.abspath(__file__))
CODE = os.path.abspath(os.path.join(HERE, "..", "..", "..", "..", "public", "learn-code", "signalling"))
sys.path.insert(0, CODE)
import stairwell as s
s.SEARCH = dict(align=("trough",), pcs=(5, 8, 12), k=(8, 16, 26), bands=((3.5, 5.0, 7.0, 10.0, 14.0, 20.0),),
                cross=(8.0, 10.0, 12.0, 16.0), level=("rms",), depth=("kmeans",))
w = int(sys.argv[1])
out = s.run_world(w, "spread", 16, True)
out["search"] = {k: list(v) for k, v in s.SEARCH.items()}
json.dump(out, open(os.path.join(CODE, "runs", f"settings_wider_{w}.json"), "w", encoding="utf-8"))
p = time.process_time()
open(os.path.join(HERE, "budget.tsv"), "a", encoding="utf-8").write(f"{time.strftime('%H:%M:%S')}\tsettings search widened, world {w}\t-\t{p:.1f}\t-\n")
print("proc_s", round(p, 1))
