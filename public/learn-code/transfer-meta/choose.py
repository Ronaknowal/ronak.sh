"""Reads the tuning runs, prints the order of the settings and writes settings.json. python choose.py [grid | again | write]"""
import json, pathlib, sys
from collections import defaultdict
import numpy as np

HERE = pathlib.Path(__file__).parent
load = lambda part: [json.loads(l) for l in open(HERE / "runs" / f"{part}.jsonl")]
mean = lambda row: np.mean([row[k] for k in ("1", "3", "5", "10")])
KS = ("1", "3", "5", "10", "30", "100")


def ranked(rows):
    """[(mean error over worlds, worlds, rate, decay, decay of corrections, stop, even)] for one cell and plan, best first."""
    table = defaultdict(dict)
    for r in rows:
        for even, row in r["habit"].items():
            table[r["rate"], r["decay"], r.get("own_decay", r["decay"]), r["stop"], float(even)][r["world"]] = mean(row)
    most = max(len(v) for v in table.values())
    return sorted((float(np.mean(list(v.values()))), len(v)) + k for k, v in table.items() if len(v) == most)


def by_cell(rows):
    cells = defaultdict(list)
    for r in rows:
        cells[f"{r['common']:g}/{r['clients']}", r["plan"]].append(r)
    return cells


if sys.argv[1:] in (["grid"], ["again"]):
    for key, rows in sorted(by_cell(load(sys.argv[1])).items()):
        print(key, len(rows))
        for line in ranked(rows)[:7]:
            print("   %.4f  worlds %d  rate %g decay %g corrections %g stop %d even %g" % line)
if sys.argv[1:] == ["write"]:
    PULLS = [round(10 ** (i / 2), 4) for i in range(-6, 9)] + [1e6]
    best_pulls = lambda rows, name: {K: PULLS[int(np.mean([r[name][K] for r in rows], 0).argmin())] for K in KS}
    out = defaultdict(dict)
    for (cell, plan), rows in sorted(by_cell(load("again")).items()):
        score, worlds, rate, decay, own_decay, stop, even = ranked(rows)[0]
        if plan == "practise, three marks":              # an arm for one question: its own rule at three marks
            rate, decay = min((min(r["own"]["3"]), r["rate"], r["decay"]) for r in rows)[1:]; own_decay = decay
        mine = [r for r in rows if (r["rate"], r["decay"], r.get("own_decay", r["decay"]), r["stop"]) == (rate, decay, own_decay, stop)]
        out[cell][plan] = dict(rate=rate, decay=decay, stop=stop, even=even, pulls=best_pulls(mine, "own"), **({"own_decay": own_decay} if plan.startswith("shared") else {}))
        print("%-7s %-24s %.4f worlds %d rate %g decay %g corrections %g stop %d even %g" % (cell, plan, score, worlds, rate, decay, own_decay, stop, even), out[cell][plan]["pulls"])
    for name in ("products", "untrained"):
        cells = defaultdict(list)
        for r in load("ready"):
            if r["arm"] == name:
                cells[f"{r['common']:g}/{r['clients']}"].append(r)
        for cell, rows in cells.items():
            evens = {e: np.mean([mean(r["habit"][e]) for r in rows]) for e in rows[0]["habit"]}
            even = min(evens, key=evens.get)
            out[cell][name] = dict(even=float(even), pulls=best_pulls(rows, "own"))
            if name == "products":
                out[cell]["marks alone"] = dict(pulls=best_pulls(rows, "alone"))
            print("%-7s %-24s" % (cell, name), {e: round(float(v), 3) for e, v in evens.items()}, out[cell][name]["pulls"])
        for cell in cells:
            out[cell]["true qualities"] = dict(even=0.0, pulls={K: .1 for K in KS})
    full = min((r for r in ranked(by_cell(load("again"))["0/20", "shared plus correction"]) if r[5] == 1500), key=lambda r: r[0])
    mine = [r for r in by_cell(load("again"))["0/20", "shared plus correction"] if (r["rate"], r["decay"], r.get("own_decay", r["decay"]), r["stop"]) == full[2:6]]
    out["0/20"]["shared plus correction, all steps"] = dict(rate=full[2], decay=full[3], own_decay=full[4], stop=1500, even=full[6], pulls=best_pulls(mine, "own"))
    out["1/200"] = {k: v for k, v in out["0.9/200"].items() if k not in ("marks alone",)}
    json.dump(out, open(HERE / "settings.json", "w"), indent=1)
