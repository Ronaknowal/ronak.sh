"""python -B check_labs.py : the browser models of the labs against Python, in all their states."""
import json, os, subprocess, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
os.chdir(os.path.join(HERE, "../../../../public/learn-code/hierarchical-rl"))
sys.path.insert(0, os.getcwd())
from fields import GAMMA, GATE, NEXT, S, START, TROUGH, cells, corner_whistles, distances, gate_whistles
o = json.loads(subprocess.run(["node", os.path.join(HERE, "lab_states.mjs")], capture_output=True, text=True, check=True).stdout)
assert [tuple(c) for c in o["cells"]] == cells and (np.array(o["next"]) == NEXT).all() and o["places"] == [START, TROUGH, GATE]
n = 0
for a, b, g, reward, discount, value, wrong in o["timed"]:
    r = np.mean([-sum(g ** i for i in range(k)) for k in (a, b)])
    d = np.mean([g ** k for k in (a, b)])
    assert np.allclose([reward, discount, value, wrong], [r, d, r + 10 * d, -(a + b) / 2 + 10 * g])
    n += 1
sets = {"moves": (True, []), "gates": (True, gate_whistles()), "only": (False, gate_whistles()), "corners": (True, corner_whistles())}
for x in o["plan"]:
    goal = {"trough": TROUGH, "gate": GATE}[x["goal"]]
    moves, options = sets[x["set"]]
    d, v = distances(goal), np.zeros(S)
    truth = np.where(d > 0, GAMMA ** (d - 1.0), 0)
    looked = sum((4 if moves else 0) + sum(s in w.start for w in options) for s in range(S) if s != goal)
    assert looked == x["choices"]
    for sweep in range(x["sweeps"] + 1):
        assert (np.array(x["right"][sweep]) == ((np.abs(v - truth) < 1e-9) | (np.arange(S) == goal))).all()
        after = np.zeros(S)
        for s in range(S):
            if s == goal:
                continue
            ends = [(int(z), 1) for z in NEXT[s]] if moves else []
            ends += [w.run(s, goal) for w in options if s in w.start]
            after[s] = max([GAMMA ** (k - 1) if z == goal else GAMMA ** k * v[z] for z, k in ends], default=0)
        last, v = v, after
        n += 1
    assert np.allclose(v, last)                                # nothing changes after the last counted sweep
for p, m, kind, won, lost, estimate, bridge in o["cross"]:
    copies = 1 + m if kind == "later" else 1 + m / 6           # a fall is copied for the far bank only by random goals
    fell = 1 if kind == "later" else 1 + m / 6
    assert np.allclose([won, lost, estimate, bridge], [100 * p * copies, 100 * (1 - p) * fell, p * copies / (p * copies + (1 - p) * fell), GAMMA ** 4])
    if kind == "random":
        assert np.isclose(estimate, p)
    n += 1
print("lab models agree with Python in", n, "states")
