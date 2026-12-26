"""python choose.py : reads settings_*.json and settings2_*.json (a longer list, run because best values lay at the end of the first), prints every trial, writes settings.json (the choices for the final runs).
Rule, fixed beforehand: the first step with the lowest mean error after one step, each at its best stretch; the stretch for ten steps is chosen for that first step."""
import json, os
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); out = {}
for region in ("same", "own"):
    S, more = (json.load(open(os.path.join(HERE, f"{w}_{region}.json"))) for w in ("settings", "settings2")); S["steps"] += more["steps"]; S["ridge"] += more["ridge"]
    for k in ("steps", "ridge"): S[k].sort(key=lambda r: r["first"])
    m = S["stretch"]; q = S["pulls"]; best = lambda rows, names: min(zip([float(np.mean(r)) for r in rows], names)); o = out[region] = {}; print(region, "clock")
    for arm in dict.fromkeys(r["arm"] for r in S["steps"]):
        rows = [r for r in S["steps"] if r["arm"] == arm]; pick = lambda r: dict(one=best(r["one"], m)[1], ten=best(r["ten"], m)[1], solved=best(r["solved"], q)[1], **({"frozen": best(r["frozen"], m)[1]} if "frozen" in r else {}))
        print(f"  {arm:8s} one step " + "  ".join(f"{r['first']:g}: {best(r['one'], m)[0]:.3f} x{best(r['one'], m)[1]:g}" for r in rows) + "   | ten steps " + "  ".join(f"{best(r['ten'], m)[0]:.3f} x{best(r['ten'], m)[1]:g}" for r in rows))
        r = min(rows, key=lambda r: best(r["one"], m)[0]); common = next(x for x in rows if x["first"] == .03); o[arm] = dict(first=r["first"], **pick(r), common=pick(common))
    print("  ridge    " + "  ".join(f"{r['first']:g}: {best(r['err'], m)[0]:.3f} x{best(r['err'], m)[1]:g} (learned pull {np.mean(r['pull']):.3f})" for r in S["ridge"])); r = min(S["ridge"], key=lambda r: best(r["err"], m)[0]); o["ridge"] = dict(first=r["first"], one=best(r["err"], m)[1])
    j = S["joint"]; o["joint"] = dict(one=best(j["one"], m)[1], ten=best(j["ten"], m)[1]); print("  joint    one", best(j["one"], m), "ten", best(j["ten"], m))
json.dump(out, open(os.path.join(HERE, "settings.json"), "w"), indent=1)
