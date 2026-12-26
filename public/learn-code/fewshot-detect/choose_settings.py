"""Step 0, second half: read the tuning runs, print the mean score along every setting list, write settings.json.
Rule (fixed before the runs): for each arm the setting with the highest mean AP over the new kinds (one name per box),
averaged over the tuning worlds, both pasts and three draws of the five examples. A tie goes to the earlier setting."""
import json, glob, sys
import numpy as np
sys.stdout.reconfigure(encoding="utf-8")
rows = [r for f in sorted(glob.glob("results/tune_90*.json")) for r in json.load(open(f))["rows"]]
worlds = sorted({r["world"] for r in rows}); print("tuning worlds", worlds, "| rows", len(rows))
best = {}
for fam in ("last layer", "all layers", "templates", "nearest example", "class mean", "episodic class mean"):
    order = []
    for r in rows:
        if r["family"] == fam and r["setting"] not in order: order.append(r["setting"])
    print("\n" + fam + "   (mean AP, one name per box | every kind listed | per world)")
    top = None
    for s in order:
        rr = [r for r in rows if r["family"] == fam and r["setting"] == s]
        m = float(np.mean([r["ap"] for r in rr])); me = float(np.mean([r["ap_every"] for r in rr]))
        pw = [float(np.mean([r["ap"] for r in rr if r["world"] == w])) for w in worlds]
        print("  %-52s %.3f | %.3f | %s" % (s, m, me, " ".join("%.3f" % v for v in pw)))
        if "cut as true boxes" not in s and (top is None or m > top[1]): top = (s, m)
    best[fam] = top; print("  -> chosen:", top[0])
json.dump({k: v[0] for k, v in best.items()}, open("results/chosen_settings.json", "w"), indent=1)

# ---- the widened lists (tune2.py, 60 exam sheets; each arm's earlier best is repeated there for comparison)
rows2 = [r for f in sorted(glob.glob("results/tune2_90*.json")) for r in json.load(open(f))["rows"]]
print("\n\nWIDENED LISTS (tune2.py), tuning worlds", sorted({r["world"] for r in rows2}), "| rows", len(rows2))
final = {}
for fam in ("last layer", "all layers", "templates", "nearest example", "episodic class mean"):
    order = []
    for r in rows2:
        if r["family"] == fam and r["setting"] not in order: order.append(r["setting"])
    print("\n" + fam + "   (mean AP, one name per box | every kind listed | per world)"); top = None
    for s in order:
        rr = [r for r in rows2 if r["family"] == fam and r["setting"] == s]
        m = float(np.mean([r["ap"] for r in rr])); me = float(np.mean([r["ap_every"] for r in rr]))
        print("  %-60s %.3f | %.3f | %s" % (s, m, me, " ".join("%.3f" % float(np.mean([r["ap"] for r in rr if r["world"] == w])) for w in worlds)))
        if top is None or m > top[1] + 1e-12: top = (s, m)
    final[fam] = top[0]; print("  -> chosen:", top[0])
final["class mean"] = best["class mean"][0]
json.dump(final, open("results/chosen_settings.json", "w"), indent=1)
mp = [r for f in sorted(glob.glob("results/tune2_90*.json")) for r in json.load(open(f)).get("masks_pilot", [])]
if mp:
    print("\nMASK TABLE, PILOT (tuning world 903, 40 exam sheets, draw 0)")
    for r in mp: print("  %-9s %-46s where %.3f | which %.3f | mean IoU over new kinds %.3f" % (r["past"], r["arm"], r["where_iou"], r["which"], r["mean_iou_new"]))
