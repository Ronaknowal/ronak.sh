"""python choose_settings.py : reads the settings runs, prints every arm's score along its
list of settings, and writes frozen.json.  No final world is read here.

    runs/settings_<world>_spread_e16.json   spread worlds 3001 and 3002, the first lists
    runs/settings_wider_<world>.json        the same worlds, lists widened where a best setting lay at an end
    runs/settings_3001_<kind>_e8.json       the aligned and the opposed world, 8 electrodes
    runs/settings_wider_3001_<kind>.json    the same, lists widened

The rule is the same for every arm that has a setting, and it is applied separately for each
number of electrodes: take the setting with the best score.  The score is R^2 of the dial
(in the aligned and the opposed world: of its cosine axis, the one their cells can report),
as the median over groups of electrodes, averaged over the settings worlds.  Settings within
TIE of the best are tied; among tied settings one that is not at an end of its list comes
first, and then the one with the best mean over all electrode counts.  A best setting at
the end of its list, with no tied setting inside the list, is reported.
"""
import json
import os
import sys

import numpy as np

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
TIE = 0.005


def load(name):
    return json.load(open(os.path.join(HERE, "runs", name), encoding="utf-8"))


def table(runs, key, counts):
    """arm -> count -> mean over worlds of the median score over groups."""
    out = {}
    for arm in runs[0]["sweep"]["1"]:
        out[arm] = {ne: float(np.mean([np.median(r["sweep"][ne][arm][key]) for r in runs])) for ne in counts}
    return out


def choose(kind, first, wider, key, counts):
    S = table(first, key, counts)
    for arm, row in table(wider, key, counts).items():
        S.setdefault(arm, row)                    # widened lists add settings; they replace none
    W = table(wider, key, counts)
    mean = lambda arm: float(np.mean([S[arm][ne] for ne in counts]))
    frozen, edge = {}, []

    def per_count(label, names, shown, control=False):
        """names: setting -> arm, in the order of the list.  Returns count -> setting."""
        keys = list(names)
        print(f"{label}")
        print(f"{'':30}" + "".join(f"{ne + ' el':>8}" for ne in counts) + "    mean")
        for k in keys:
            print(f"  {shown(k):28}" + "".join(f"{S[names[k]][ne]:8.3f}" for ne in counts) + f"{mean(names[k]):8.3f}")
        out = {}
        for ne in counts:
            top = max(S[names[k]][ne] for k in keys)
            tied = [k for k in keys if S[names[k]][ne] >= top - TIE]
            inside = [k for k in tied if k not in (keys[0], keys[-1])] if len(keys) > 2 else tied
            out[ne] = max(inside or tied, key=lambda k: mean(names[k]))
            if len(keys) > 2 and not inside and not control:
                edge.append(f"{label.split(' (')[0].lower()} at {ne} electrode(s): {shown(out[ne])}")
        print("  -> " + ", ".join(f"{ne} el: {shown(out[ne])}" for ne in counts) + "\n")
        return out

    if kind == "spread":
        K = sorted({int(a.split(",")[-1]) for a in S if a.startswith("units:crossing")})
        print("UNITS, first lists: mean over the electrode counts")
        print(f"{'':24}" + "".join(f"{'K=' + str(k):>8}" for k in K))
        best = None
        for al in ("crossing", "trough"):
            for p in (2, 3, 5):
                row = [mean(f"units:{al},{p},{k}") for k in K]
                print(f"{al + ', ' + str(p) + ' components':24}" + "".join(f"{v:8.3f}" for v in row))
                if best is None or max(row) > best[0]:
                    best = (max(row), al, p)
        print(f"-> {best[1]} alignment, {best[2]} components" + (": the end of the list of components, widened below" if best[2] == 5 else ""))
        KW = sorted({int(a.split(",")[-1]) for a in W if a.startswith("units:")})
        print("\nUNITS, widened list of components (trough alignment; k-means started afresh, so the 5-component row is not the row above)")
        print(f"{'':24}" + "".join(f"{'K=' + str(k):>8}" for k in KW))
        wide = {}
        for p in (5, 8, 12):
            row = [float(np.mean([W[f"units:trough,{p},{k}"][ne] for ne in counts])) for k in KW]
            wide[p] = max(row)
            print(f"{'trough, ' + str(p) + ' components':24}" + "".join(f"{v:8.3f}" for v in row))
        gain = max(wide.values()) - wide[5]
        frozen["align"], frozen["pcs"] = best[1], best[2]
        print(f"-> more components gain {gain:+.3f} at most, which is {'within' if gain <= TIE else 'MORE THAN'} the tie width: {best[2]} kept\n")
        if gain > TIE:
            edge.append("units: number of components")
        hows = ("equal", "kmeans")
    else:
        frozen["align"], frozen["pcs"] = SPREAD["align"], SPREAD["pcs"]
        K = sorted({int(a.split(",")[-1]) for a in S if a.startswith("units:")})
        hows = (SPREAD["depth"],)
    al, p = frozen["align"], frozen["pcs"]
    frozen["k"] = per_count("UNITS (K groups)", {k: f"units:{al},{p},{k}" for k in K}, lambda k: f"K = {k}")
    how_best = None
    for how in hows:
        kd = per_count(f"DEPTH SPLIT, groups {'of equal size' if how == 'equal' else 'by k-means on depth'} (K groups)",
                       {k: f"depth_split:{how},{k}" for k in K}, lambda k: f"K = {k}")
        sc = float(np.mean([S[f"depth_split:{how},{kd[ne]}"][ne] for ne in counts]))
        if how_best is None or sc > how_best[0]:
            how_best = (sc, how, kd)
    frozen["depth"], frozen["kd"] = how_best[1], how_best[2]
    if len(hows) > 1:
        print(f"-> depth split: {how_best[1]}\n")
    per_count("RANDOM SPLIT (K groups; a control, it gets the units' K)", {k: f"random_split:{k}" for k in K}, lambda k: f"K = {k}", control=True)
    bands = [a for a in S if a.startswith("bands:") and "+" not in a]
    bands.sort(key=lambda a: (len(a.split(",")), a))
    frozen["bands"] = {ne: [float(v) for v in b.split(",")] for ne, b in per_count(
        "DEPTH BANDS (edges in multiples of MAD)", {a[6:]: a for a in bands}, str).items()}
    cross = sorted((a for a in S if a.startswith("cross:")), key=lambda a: float(a[6:]))
    frozen["cross"] = {ne: float(v) for ne, v in per_count(
        "CROSSING COUNT (threshold in multiples of MAD)", {a[6:]: a for a in cross}, str).items()}
    frozen["level"] = per_count("LEVEL (r.m.s., or its square)", {a[6:]: a for a in S if a.startswith("level:")}, str)
    frozen["pair"] = {}
    print("THE BEST NO-SORTING READING: the bands alone, or the bands with the level")
    for ne in counts:
        b = "bands:" + ",".join(f"{v:g}" for v in frozen["bands"][ne])
        alone, pair = S[b][ne], S[f"{b}+level:{frozen['level'][ne]}"][ne]
        frozen["pair"][ne] = "bands+level" if pair > alone else "bands"
        print(f"  {ne:>2} el: bands alone {alone:.3f}, with the level {pair:.3f} -> {frozen['pair'][ne]}")
    tally = {}
    for r in first:
        for ne in counts:
            for a in r["sweep"][ne].values():
                for v in a["strength"]:
                    tally[v] = tally.get(v, 0) + 1
    print("\nRIDGE STRENGTHS chosen inside the fitting half (count over all arms, groups and worlds):")
    print("  " + "  ".join(f"{k:g}: {v}" for k, v in sorted(tally.items())))
    print("\nAT THE END OF A LIST: " + ("; ".join(edge) if edge else "none"))
    return frozen


print("================ THE SPREAD WORLD (worlds 3001 and 3002, 16 electrodes) ================\n")
SPREAD = choose("spread", [load(f"settings_{w}_spread_e16.json") for w in (3001, 3002)],
                [load(f"settings_wider_{w}.json") for w in (3001, 3002)], "r2", ("1", "2", "4", "8", "16"))
ALL = {"spread": SPREAD}
for kind in ("aligned", "opposed"):
    print(f"\n\n================ THE {kind.upper()} WORLD (world 3001, 8 electrodes, cosine axis) ================\n")
    ALL[kind] = choose(kind, [load(f"settings_3001_{kind}_e8.json")], [load(f"settings_wider_3001_{kind}.json")],
                       "cos", ("1", "8"))
json.dump(ALL, open(os.path.join(HERE, "frozen.json"), "w", encoding="utf-8"), indent=1)
print("\n\nfrozen.json written:")
for kind, f in ALL.items():
    print(" ", kind, json.dumps(f))
