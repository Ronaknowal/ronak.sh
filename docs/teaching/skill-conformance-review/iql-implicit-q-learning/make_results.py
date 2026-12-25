"""Numbers for the page, from the saved results. Run from the repository root."""
import json, sys
sys.path.insert(0, "public/learn-code/iql"); sys.dont_write_bytecode = True
from tables import *
from table_iql import two_fits
from barrel import *
t = summary(); r2 = lambda x: round(float(x), 2)
compared = {n: {a: {"setting": t[n, a]["setting"], "joined": t[n, a]["joined"], "low": round(t[n, a]["interval"][0], 1), "high": round(t[n, a]["interval"][1], 1),
            "value": r2(t[n, a]["mean_value"]), "valueLow": r2(t[n, a]["value_interval"][0]), "valueHigh": r2(t[n, a]["value_interval"][1]),
            **({"minus": t[n, a]["minus_gate"], "minusLow": round(float(t[n, a]["minus_gate_interval"][0])), "minusHigh": round(float(t[n, a]["minus_gate_interval"][1]))} if a != "allowed_actions" else {})}
            for a in ARMS} for n in SIZES}
dial300 = [{"tau_V": d["tau_V"], "sharpness": d["sharpness"], "joined": d["joined_from"]["0"]} for d in load("dial-300.json")]
P, R = world(); B = np.tile(WRITERS, (MONTHS, 1)); th = []
for m in range(7):
    lo, hi = .01, .9999
    for _ in range(40):
        x = (lo + hi) / 2
        if two_fits(B, R, P, x)[0][m].argmax() == STORE: hi = x
        else: lo = x
    th.append(round(hi, 4))
NAMES = {"allowed_actions": "allowed actions", "iql": "IQL", "cql": "CQL", "one_step": "one step of improvement", "best_trips": "best trips", "clone": "clone"}
cell = lambda r, x, i, form: f"{r[x]:{form}} ({r[i][0]:{form}} to {r[i][1]:{form}})"
joinedRows = [[NAMES[a]] + [cell(t[n, a], "joined", "interval", ".0f") for n in SIZES[:4]] for a in ARMS]
valueRows = [[NAMES[a]] + [cell(t[n, a], "mean_value", "value_interval", ".2f") for n in SIZES[:4]] for a in ARMS]
import os, cart
from compare import joined
from tables import bootstrap
moreRows = []
for n in (100, 200, 300):
    cells = []
    for row in load("more-notebooks.json"):
        if row["barrels"] == n:
            d = joined(row["allowed_actions"]).astype(int) - joined(row["iql"])
            cells.append("{:.1f} ({:.1f} to {:.1f})".format(100 * d.mean(), *(100 * bootstrap(d))).replace("-", "\u2212"))
    moreRows.append([str(n)] + cells)
def choice(tuned, arm, grid):
    s = tuned[arm]["chosen"]
    return "; ".join(f"{v:g}" + ("" if any(g[k] == v for g in grid[arm]) else "*") for k, v in s.items())
from compare import GRIDS as barrel_grid
FIVE = ("allowed_actions", "iql", "cql", "one_step", "best_trips")
chosenRows = [[f"barrel, {n:,}"] + [choice(load(f"tune-{n}.json"), a, barrel_grid) for a in FIVE] for n in SIZES[:4]]
chosenRows += [[f"cart, {kind}, {h:,} hours"] + [choice(load(f"cart-tune-{kind}-{h}.json"), a, cart.GRIDS) for a in FIVE] for kind in ("mixed", "random", "careful") for h in (2000, 8000)]
cartRows, versionRows = [], []
if os.path.exists("public/learn-code/iql/results/cart-versions-8000.json") and os.path.exists("public/learn-code/iql/results/cart-final-careful-8000.json"):
    one = lambda x: "{:.1f} ({:.1f} to {:.1f})".format(*cart.middle(x)).replace("-", "−")
    cartRows = [[f"{kind}, {h:,} hours"] + [one(load(f"cart-final-{kind}-{h}.json")[a]["scores"]) for a in ARMS] for kind in ("mixed", "random", "careful") for h in (2000, 8000)]
    import numpy as np
    for h in (2000, 8000):
        v = load(f"cart-versions-{h}.json")
        for name in ("as it is", "true averages", "rare pairs out", "as many random lines out"):
            x = [np.array([r["score"] for r in v if r["version"] == name and r["tau_V"] == s]) for s in (.5, .9, .999)]
            versionRows.append([f"{h:,} hours, {name}"] + [f"{np.median(y):.1f}" for y in x] + [one(x[0] - x[2])])
open("src/learn/data/iql-results.js", "w", encoding="utf-8", newline="\n").write("/* Written by a script from public/learn-code/iql/results/. */\n"
  + "".join(f"export const {k} = {json.dumps(v, separators=(',', ':'))};\n" for k, v in (("compared", compared), ("dial300", dial300), ("thresholds", th), ("joinedRows", joinedRows), ("valueRows", valueRows), ("cartRows", cartRows), ("versionRows", versionRows), ("moreRows", moreRows), ("chosenRows", chosenRows))))
print(th)
