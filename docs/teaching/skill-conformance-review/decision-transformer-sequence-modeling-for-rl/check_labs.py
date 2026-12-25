"""python -B check_labs.py <file from lab_values.mjs> : the lab against ask_table.py, all states."""
import json, os, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
sys.path.insert(0, os.path.join(ROOT, "public/learn-code/decision-transformer"))
from ask_table import AskTable, STATION
rows, tables, worst, bad = json.load(open(sys.argv[1])), {}, 0, 0
for r in rows:
    key = (("lucky-" if r["lucky"] else "steady-") + r["book"], r["sees"])
    t = tables.setdefault(key, AskTable(*key))
    worst = max(worst, abs(t.received(r["ask"]) - r["received"]))
    logged = any(abs(g - r["ask"]) < 1e-9 for g in t.logged(0, STATION, t.start))
    if logged == r["filled"]: bad += 1; print("filled?", key, r["ask"], logged)
print(len(rows), "states, largest difference", worst, "| wrong 'no page' sentences", bad)
