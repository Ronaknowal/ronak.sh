"""Choose every arm's settings from the settings worlds and freeze them in runs/chosen.json.

Rivals and the limit: the best mean validation score over worlds 3091 and 3092 (full grids).
Networks: the best of the full grid on 3091 (ties: the earlier file and list position). The planned
re-run on 3092 was dropped to stay within the processor budget.
A tie goes to the earlier entry of the list in plan.py / rivals.py. Prints every score along every
list and whether the choice sits at a list end."""
import json, os, sys
import numpy as np
import plan as P, rivals as Rv

sys.stdout.reconfigure(encoding="utf-8")
load = lambda f: json.load(open(os.path.join(P.RUNS, f)))
w1, w2 = P.SETTINGS_WORLDS
chosen = {}
r1, r2 = load(f"settings-{w1}-rivals.json"), load(f"settings-{w2}-rivals.json")
for r, w in ((r1, w1), (r2, w2)):          # the widened lists, appended after the first lists
    wide = load(f"settings-{w}-rivalswide.json")
    for arm in Rv.GRID_WIDE:
        r[arm] = r[arm] + wide[arm]
for arm in list(Rv.GRID) + ["hand-wired limit"]:
    s1, s2 = r1[arm], r2[arm]
    means = [(a1 + a2) / 2 for (_, a1), (_, a2) in zip(s1, s2)]
    k = int(np.argmax(means))
    chosen[arm] = dict(settings=s1[k][0], score_3091=s1[k][1], score_3092=s2[k][1], position=f"{k + 1} of {len(s1)}")
    print(f"{arm}: chosen {s1[k][0]} (mean validation {means[k]:.4f}; entry {k + 1} of {len(s1)})")
    for (s, a1), (_, a2) in zip(s1, s2):
        print(f"    {s}: {a1:.4f} {a2:.4f}")
rows = [r for f in sorted(os.listdir(P.RUNS)) if f.startswith(f"settings-{w1}-nets-") for r in load(f)["nets"]]
pf = os.path.join(P.RUNS, f"settings-{w2}-nets-pick.json")
pick = {P.name(r["cfg"]): r for r in load(os.path.basename(pf))["nets"]} if os.path.exists(pf) else {}
get = lambda c: pick.get(P.name(c), {}).get("acc")
names = {"spike": "SNN (surrogate)", "fixed": "fixed hidden layer", "twin": "non-spiking twin"}
for mode, arm in names.items():
    mine = [r for r in rows if r["cfg"]["mode"] == mode]
    print(f"{arm}: grid on {w1}")
    for r in mine:
        print(f"    {P.name(r['cfg'])}: {r['acc']:.4f}, hidden spikes per cell per trial {r['spikes_per_cell']:.3f}")
    top = sorted(range(len(mine)), key=lambda i: (-mine[i]["acc"], i))[:1]
    best = top[0]
    c = mine[best]["cfg"]
    edge = {"tau": (c["tau_syn"], c["tau_m"]) in (P.TAUS[0], P.TAUS[-1]),
            "k_psi": mode == "spike" and c["k_psi"] in (0.2, 5.0), "s_tw": mode == "twin" and c["s_tw"] in (0.5, 5.0)}
    chosen[arm] = dict(settings=c, score_3091=mine[best]["acc"], score_3092=get(c), at_list_end=edge)
    print(f"  chosen {P.name(c)}: {mine[best]['acc']:.4f} on {w1}; on {w2}: {get(c) if get(c) is not None else 'not run (budget)'}; at a list end: {edge}")
json.dump(chosen, open(os.path.join(P.RUNS, "chosen.json"), "w"), indent=1)
