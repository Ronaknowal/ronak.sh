"""Compares the numbers of the page's labs (JavaScript) with a separate Python calculation.

python check_models.py [states.json]      run from the repository root; needs node
Without a file it compares the functions of pomdp-models.js. With the file saved by the browser
sweep it also compares the sentences that the four labs showed in every state.
"""
import itertools
import json
import re
import subprocess
import sys

import numpy as np

sys.path.insert(0, "public/learn-code/pomdp")
sys.dont_write_bytecode = True
from histories import exact_return, listing

NAMES = "NSF"
lamp = lambda right: np.array([[0.6 * right, 0.6 * (1 - right), 0.4], [0.6 * (1 - right), 0.6 * right, 0.4]])
turn = lambda swap: np.array([[1 - swap, swap], [swap, 1 - swap]])


def belief(readings, right=0.75, swap=0.05):
    """By listing every path of the open bridge, not by the filter."""
    Z, P, total = lamp(right), turn(swap), np.zeros(2)
    for path in itertools.product(range(2), repeat=len(readings)):
        chance = 0.5
        for t, (s, r) in enumerate(zip(path, readings)):
            chance *= Z[s, NAMES.index(r)] * (P[path[t - 1], s] if t else 1)
        total[path[-1]] += chance
    return total[0] / total.sum()


def value(b, k, price):
    """Direct recursion over beliefs: (leave, look or None)."""
    leave = abs(60 * b - 30)
    if k == 0:
        return leave, None
    there, look = np.array([b, 1 - b]) @ turn(0.05), -price
    for o in range(3):
        joint = there * lamp(0.75)[:, o]
        look += joint.sum() * max(v for v in value(joint[0] / joint.sum(), k - 1, price) if v is not None)
    return leave, look


def gap(m, place, swap):
    """Mean distance between the true belief after NNN and a zero start, over what can be seen."""
    b = belief("NNN", swap=swap)
    if place == "road":
        return abs(b - 0.5) * abs(1 - 2 * swap) ** m
    P, Z, total = turn(swap), lamp(0.75), 0
    for seen in itertools.product(range(3), repeat=m):
        x, y = np.array([b, 1 - b]), np.array([0.5, 0.5])
        for o in seen:
            x, y = (x @ P) * Z[:, o], (y @ P) * Z[:, o]
        total += x.sum() * abs(x[0] / x.sum() - y[0] / y.sum())
    return total


worst = {}
def close(name, a, b, tol):
    worst[name] = max(worst.get(name, (0, 0))[0], abs(a - b)), worst.get(name, (0, 0))[1] + 1
    assert abs(a - b) <= tol, (name, a, b)


script = """
import * as m from './src/learn/data/pomdp-models.js';
const out = {trace: [], judge: [], twins: [], gap: []};
for (const s of ['SSNFFFNN','NSNSNSNS','NFFFFFSS','SSSN']) for (const right of [.5,.75,.95]) for (const swap of [0,.05,.5]) out.trace.push([s,right,swap,m.beliefAfter([...s],{right,swap})]);
for (const b of [0,.05,.25,.5,.65,.75,.9,1]) for (let k=0;k<=5;k++) for (const c of [0,1,4,9,10]) { const j=m.judge(b,k,c); out.judge.push([b,k,c,j.leave,j.wait,j.act]); }
for (const r of [0,3]) for (let k=1;k<=7;k++) out.twins.push([k,r,m.twins(k,r)]);
for (const p of ['lamp','road']) for (let i=0;i<=8;i++) for (const s of [0,.05,.2]) out.gap.push([i,p,s,m.meanGap(.5,i,p,s)]);
console.log(JSON.stringify(out));"""
js = json.loads(subprocess.run(["node", "--input-type=module", "-e", script], capture_output=True, text=True, check=True).stdout)
for s, right, swap, v in js["trace"]:
    close("belief", v, belief(s, right, swap), 1e-9)
for b, k, c, leave, wait, act in js["judge"]:
    a, w = value(b, k, c)
    close("leave", leave, a, 1e-9)
    if k:
        close("look", wait, w, 1e-7)
        assert abs(a - w) < 1e-6 or (act == "wait") == (w > a), (b, k, c, act, a, w)
for m, place, swap, v in js["gap"]:
    close("gap", v, gap(m, place, swap), 1e-9)

for k, road, pair in js["twins"]:                      # same window, same length, different best act
    tail, (x, y) = "–––"[: max(0, road - 1)] + ("≈" if road else ""), pair
    a, b = x["readings"], y["readings"]
    assert len(a) == len(b) and (a + tail)[-k:] == (b + tail)[-k:] and x["act"] != y["act"], (k, road, pair)
    for p in pair:
        stay = belief(p["readings"])
        there = stay * 1.0
        for _ in range(road):
            there = there * 0.95 + (1 - there) * 0.05
        close("pair", p["there"], there if road else stay, 1e-9)
        if not road:
            leave, look = value(stay, 8 - len(p["readings"]), 1)
            best = "wait" if look is not None and look > leave else "north" if stay > 0.5 else "south"
        else:
            best = "north" if there > 0.5 else "south"
        assert best == p["act"], (p, best)

if len(sys.argv) > 1:
    number = lambda text: [float(x.replace("−", "-")) for x in re.findall(r"[−-]?\d+(?:\.\d+)?", text)]
    count = 0
    for lab, state, text, _ in json.load(open(sys.argv[1], encoding="utf8")):
        n = number(text)
        if lab == "#pom-belief-lab":
            seen, right, swap, i = state
            close("shown belief", n[3] if i else n[1], belief(seen[: i + 1], right, swap), 0.00051)
        elif lab == "#pom-look-lab":
            k, c, b = state
            leave, look = value(b, k, c)
            close("shown leave", n[0], leave, 0.0051)
            if k:
                close("shown look", n[1], look, 0.0051)
                assert abs(leave - look) < 1e-6 or ("Best: look again" in text) == (look > leave), (state, text)
        elif lab == "#pom-piece-lab":
            place, m, swap = state
            close("shown gap", n[1], gap(m, "lamp" if "lamp" in place else "road", swap), 0.00051)
            close("shown copy", n[2], abs(belief("NNN", 0.6, swap) - belief("NNN", 0.75, swap)), 0.00051)
        count += 1
    print(count, "lab states read")
for name, (gap_, many) in worst.items():
    print(f"{name:14s} {many:6d} comparisons, largest difference {gap_:.1e}")
