"""Choose every arm's fit setting per K from the tuning worlds, and print the score along every list.
The score of a setting is its mean accuracy over the tuning worlds and over both kinds of new shop together
(nobody is told which kind a new shop is). Ties go to the more cautious value (larger pull, larger n_0,
larger smoothing, less weight on self-labelled notes). A best value at an end of its list is flagged.
Usage: python choose.py <first|second|final> <world> [<world> ...]"""
import sys, json
sys.stdout.reconfigure(encoding="utf-8")
import numpy as np

STEP = sys.argv[1]
WORLDS = sys.argv[2:]
suffix = {"second": "_second", "notes": "_notes"}.get(STEP, "")
data = [json.load(open(f"runs/tune_{w}{suffix}.json")) for w in WORLDS]
if STEP == "notes":                        # join the widened weight list to the first one
    import os
    for d, w in [(d, w) for d, w in zip(data, WORLDS) for _ in (0,)]:
      for part in ("notes2", "notes3", "notes4"):
        if os.path.exists(f"runs/tune_{w}_{part}.json"):
            more = json.load(open(f"runs/tune_{w}_{part}.json"))
            for arm in d:
                d[arm]["caution"] += more[arm]["caution"]
                for K in d[arm]["rows"]:
                    d[arm]["rows"][K] += more[arm]["rows"][K]
chosen, report, edges = {}, [], []
for arm in data[0]:
    chosen[arm] = {}
    caution = [tuple(c) for c in data[0][arm]["caution"]]
    for K in data[0][arm]["rows"]:
        rows = [d[arm]["rows"][K] for d in data]
        settings = [tuple(r[0]) for r in rows[0]]
        if not settings or settings == [()]:
            chosen[arm][K] = []
            continue
        score = np.mean([[(r[1] + r[2]) / 2 for r in world] for world in rows], 0)
        if np.all(np.isnan(score)):
            chosen[arm][K] = None
            continue
        top = np.nanmax(score)
        tied = [i for i in range(len(settings)) if score[i] >= top - 1e-12]
        best = max(tied, key=lambda i: caution[i])
        chosen[arm][K] = list(settings[best])
        line = f"{arm} | K={K}: chosen {settings[best]} score {top:.4f} ({len(tied)} tied)"
        for dim in range(len(settings[best])):
            values = sorted(set(s[dim] for s in settings))
            along = []
            for v in values:
                idx = [i for i, s in enumerate(settings) if s[dim] == v and all(s[j] == settings[best][j] for j in range(len(s)) if j != dim)]
                if idx:                      # widened lists are not a full grid: skip pairs that were not run
                    along.append(f"{v:g}:{score[idx[0]]:.3f}")
            at_end = settings[best][dim] in (values[0], values[-1]) and len(values) > 2
            if at_end:
                # an end only matters if the score still moves there
                j = values.index(settings[best][dim])
                inner = values[1] if j == 0 else values[-2]
                k = [i for i, s in enumerate(settings) if s[dim] == inner and all(s[q] == settings[best][q] for q in range(len(s)) if q != dim)]
                moving = score[best] - score[k[0]] if k else float("nan")
                edges.append((arm, K, dim, settings[best][dim], float(moving)))
            line += f"\n      list {dim}: " + " ".join(along) + ("   <-- END OF LIST" if at_end else "")
        report.append(line)
print("\n".join(report))
print("\nBest value at an end of a list (arm, K, which list, value, gain over the next value inwards):")
for e in edges:
    print("  ", e)
name = {"first": "runs/chosen_first.json", "second": "runs/chosen_second.json", "notes": "runs/chosen_notes.json"}[STEP]
json.dump(chosen, open(name, "w"), indent=1)
print("written", name)
