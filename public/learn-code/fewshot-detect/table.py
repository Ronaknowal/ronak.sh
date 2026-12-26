"""Prints the main table of the lesson from the saved results of the eight final worlds (no training is run).
python table.py"""
import json, glob, sys
import numpy as np
sys.stdout.reconfigure(encoding="utf-8")
ARMS = ["templates", "dark blob, then nearest example", "find, then nearest example", "all layers", "last layer", "find, then episodic mean"]
D = [json.load(open(f)) for f in sorted(glob.glob("results/world_44??.json"))]
def value(d, arm, past, key):
    v = [r[key] for r in d["rows"] if r["arm"] == arm and r["past"] == past and r["draw"] in (0, 1)]
    if not v and arm == "templates": return value(d, arm, "clean", key)      # templates never use the past sheets
    return float(np.mean(v))
print("worlds", [d["world"] for d in D], "| each world: mean of draws 0 and 1 of the five examples | then the mean over worlds")
for past in ("clean", "overlap"):
    print("\npast sheets: %s" % ("clean" if past == "clean" else "new kinds on them, unboxed"))
    print("%-34s %8s %8s %8s %8s %8s %8s %8s" % ("arm", "AP new", "every", "found m", "found 10", "named", "true box", "AP old"))
    for arm in ARMS:
        m = lambda key: np.mean([value(d, arm, past, key) for d in D])
        print("%-34s %8.3f %8.3f %8.3f %8.3f %8.3f %8.3f %8.3f" % (arm, m("ap"), m("ap_every"), m("found_m"), m("found10"), m("named_found"), m("named_true"), m("ap_old")))
print("\nAP new: AP50 over the four new kinds, one name per box. every: every box listed under every kind.")
print("found m: share of new-kind moths with a box among the first m boxes (m = moths on the sheet). found 10: among all 10 boxes.")
print("named: right kind at the box found. true box: right kind when the true box is handed over. AP old: AP50 over the twelve old kinds.")
