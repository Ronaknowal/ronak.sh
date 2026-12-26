"""python -B run_kind_wider.py <aligned|opposed> : widens two lists of the settings search for
the aligned or the opposed world (world 3001, 8 electrodes): the crossing count's threshold
downwards, and the depth bands to more bands.
Writes public/learn-code/signalling/runs/settings_wider_3001_<kind>.json and the budget line."""
import json, os, sys, time
HERE = os.path.dirname(os.path.abspath(__file__))
CODE = os.path.abspath(os.path.join(HERE, "..", "..", "..", "..", "public", "learn-code", "signalling"))
sys.path.insert(0, CODE)
import stairwell as s
s.SEARCH = dict(align=("trough",), pcs=(5,), k=(8,), depth=("equal",), level=("rms",), cross=(2.0, 3.0),
                bands=((3.5, 4.25, 5.0, 6.0, 7.0, 8.5, 10.0, 12.0, 14.0, 20.0),
                       (3.0, 3.5, 4.25, 5.0, 6.0, 7.0, 8.5, 10.0, 12.0, 14.0, 17.0, 20.0)))
kind = sys.argv[1]
out = s.run_world(3001, kind, 8, True)
out["search"] = {k: list(v) for k, v in s.SEARCH.items()}
json.dump(out, open(os.path.join(CODE, "runs", f"settings_wider_3001_{kind}.json"), "w", encoding="utf-8"))
p = time.process_time()
open(os.path.join(HERE, "budget.tsv"), "a", encoding="utf-8").write(f"{time.strftime('%H:%M:%S')}\tsettings search widened, {kind} world 3001\t-\t{p:.1f}\t-\n")
print("proc_s", round(p, 1))
