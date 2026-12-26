"""Exact facts about the world: no machine, no training, NumPy only.

    python exact_facts.py

Prints them and writes runs/exact.json. The machine's own two answers are
taken as correct here; side_checks.py shows that they are, on every judge note
of every world used.
"""
import itertools
import json
import os
import sys

import numpy as np

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))

TOOLS = [("jigsaw", 1, 1), ("hedgetrimmer", 1, 1), ("circsaw", 1, 1),
         ("strimmer", 1, 1), ("chainsaw", 1, 1), ("planer", 1, 1),
         ("drill", 1, 0), ("sander", 1, 0), ("heatgun", 1, 0),
         ("sprayer", 1, 0), ("blower", 1, 0), ("pump", 1, 0),
         ("shears", 0, 1), ("loppers", 0, 1), ("prunesaw", 0, 1),
         ("scythe", 0, 1), ("sickle", 0, 1), ("handsaw", 0, 1),
         ("mallet", 0, 0), ("clamp", 0, 0), ("level", 0, 0),
         ("trowel", 0, 0), ("wrench", 0, 0), ("crowbar", 0, 0)]
KINDS = ["elec", "edge", "body", "cosm"]
CONDITIONS = ["never", "always", "if power", "if power or garden"]
FAULTS = [(n, k) for k in KINDS for n in range(6)]

lines = []
for ti, (tn, p, b) in enumerate(TOOLS):
    for fi, (fn, k) in enumerate(FAULTS):
        if k == "elec" and not p:
            continue
        if k == "edge" and not b:
            continue
        if k == "cosm":
            y = 0
        elif k == "elec":
            y = 1
        elif k == "edge":
            y = 1 if p else 0
        else:
            y = 1 if (p or b) else 0
        shelf = 0 if p else (1 if b else 2)
        lines.append((ti, fi, KINDS.index(k), shelf, y))

L = np.array(lines)
tool, kind, shelf, y = L[:, 0], L[:, 2], L[:, 3], L[:, 4]
out = {"notes": int(len(L)), "repair_share": float(y.mean()),
       "notes_per_kind": {name: int((kind == k).sum()) for k, name in enumerate(KINDS)}}
print("notes in the world", len(L), "repair share", y.mean())
for k, name in enumerate(KINDS):
    m = kind == k
    print(f"  {name}: {m.sum()} notes, repair share {y[m].mean():.3f}")


def apply_rule(rule):
    res = np.zeros(len(L), dtype=int)
    for k in range(4):
        m = kind == k
        c = rule[k]
        if c == 1:
            res[m] = 1
        elif c == 2:
            res[m] = (shelf[m] == 0).astype(int)
        elif c == 3:
            res[m] = (shelf[m] <= 1).astype(int)
    return res


rules = list(itertools.product(range(4), repeat=4))      # (elec, edge, body, cosm)
seen, keep = {}, []
for i, r in enumerate(rules):
    key = apply_rule(r).tobytes()
    if key not in seen:
        seen[key] = i
        keep.append(i)
sc = np.array([float(np.mean(apply_rule(rules[i]) == y)) for i in keep])
sc_all = np.array([float(np.mean(apply_rule(r) == y)) for r in rules])
print(f"\n{len(rules)} written rules, of which {len(keep)} say different things")
print("  best", sc.max(), " worst", round(float(sc.min()), 4),
      " median", round(float(np.median(sc)), 4))
print("  share of the different rules at or below .5:",
      round(float(np.mean(sc <= 0.5 + 1e-12)), 4),
      " at or above .8:", round(float(np.mean(sc >= 0.8 - 1e-12)), 4))
print("  written rules that reach the best score:",
      int((sc_all >= sc_all.max() - 1e-12).sum()),
      [" / ".join(CONDITIONS[c] for c in rules[i])
       for i in np.flatnonzero(sc_all >= sc_all.max() - 1e-12)])
out["written_rules"] = len(rules)
out["different_rules"] = len(keep)
out["scores_of_the_different_rules"] = sorted(round(float(v), 4) for v in sc)
out["median"] = round(float(np.median(sc)), 4)
out["share_at_or_below_half"] = round(float(np.mean(sc <= 0.5 + 1e-12)), 4)
out["share_at_or_above_point_eight"] = round(float(np.mean(sc >= 0.8 - 1e-12)), 4)
out["written_rules_reaching_one"] = int((sc_all >= 1 - 1e-12).sum())

named = {"anything electrical or broken": (1, 0, 1, 0),
         "anything but a dirty tool": (1, 1, 1, 0),
         "anything on the power shelf": (2, 2, 2, 2),
         "only what is broken": (0, 0, 1, 0)}
print("\nrules written without a single label")
out["rules_written_without_labels"] = {}
for n, r in named.items():
    v = float(np.mean(apply_rule(r) == y))
    out["rules_written_without_labels"][n] = round(v, 4)
    print(f"  {n}: {v:.4f}")

# One straight line on the machine's two answers that says Tess's policy.
w_shelf = np.array([2.0, 1.0, 0.0])
w_kind = np.array([0.0, -1.5, -0.5, -3.0])
line = (w_shelf[shelf] + w_kind[kind] > 0).astype(int)
out["one_line_reproduces_the_policy"] = bool(np.all(line == y))
print("\none line on shelf (2, 1, 0) and kind (0, -1.5, -.5, -3) agrees with the",
      "policy on", int(np.sum(line == y)), "of", len(L), "notes")

# Questions B and C: what can the machine's own two answers reach at all?
out["questions"] = {}
for seed in (900, 1, 2, 3):
    rng = np.random.default_rng(5000 + seed)
    school = []
    for p in (1, 0):
        for b in (1, 0):
            corner = [i for i, (n, pp, bb) in enumerate(TOOLS) if pp == p and bb == b]
            school += [corner[i] for i in rng.permutation(len(corner))[:3]]
    school = set(school)
    yb = np.array([1 if t in school else 0 for t in tool])
    powered = np.array([TOOLS[t][1] for t in tool])
    yc = np.where(powered == 1, y, yb)
    cells = [float(yb[(shelf == s) & (kind == k)].mean())
             for s in range(3) for k in range(4) if ((shelf == s) & (kind == k)).any()]
    best_b = max(float(np.mean(apply_rule(r) == yb)) for r in rules)
    # best of ANY function of shelf and kind: the commoner answer in each cell
    any_b = sum(max(yb[m].sum(), (1 - yb[m]).sum())
                for m in [((shelf == s) & (kind == k)) for s in range(3) for k in range(4)]) / len(L)
    best_c = max(float(np.mean(apply_rule(r) == yc)) for r in rules)
    floor_c = float(max(yc.mean(), 1 - yc.mean()))
    out["questions"][str(seed)] = {
        "B_kit_share_in_every_cell_of_shelf_and_kind": sorted(set(round(c, 4) for c in cells)),
        "B_best_written_rule": round(best_b, 4),
        "B_best_of_any_function_of_shelf_and_kind": round(float(any_b), 4),
        "C_trivial_rule": round(floor_c, 4), "C_best_written_rule": round(best_c, 4)}
    print(f"world {seed}: question B, kit share in every cell of shelf and kind",
          sorted(set(round(c, 4) for c in cells)), "| best of any function of the two answers",
          round(float(any_b), 4), "| question C: trivial", round(floor_c, 4),
          "best written rule", round(best_c, 4))

with open(os.path.join(HERE, "runs", "exact.json"), "w", encoding="utf-8",
          newline="\n") as fh:
    json.dump(out, fh, indent=1)
print("\nwrote runs/exact.json")
