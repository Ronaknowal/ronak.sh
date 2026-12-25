"""python -B check_labs.py labs.json : the labs' JavaScript against the Python programs."""
import json, os, sys
import numpy as np
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../../public/learn-code/imitation")))
from clone import clone
from gail import exact_shares, match_exactly
from growth import all_first, cost, even
from mountain_path import CHANGED, GAMMA, GROUND, MountainPath, best, outcome, visits
lab = json.load(open(sys.argv[1]))
worst = max(abs(cost(all_first(e, T) if first else even(e, T), h) - x) for e, T, h, first, x in lab["growth"])
print("growth", len(lab["growth"]), "states, largest difference", worst)
world, calm = MountainPath(), MountainPath(slide=0.0)
porter = best(world)[2]
gap = 0
for count, rule, wet, dry in lab["copies"]:
    notes = [(s, porter[s].argmax()) for s, k in enumerate(count) for _ in range(k)]
    if notes:
        pi = clone(world, notes, rule); gap = max(gap, abs(outcome(world, pi)[0] - wet), abs(outcome(calm, pi)[0] - dry))
print("copies", len(lab["copies"]), "largest difference", gap)
seen, gap, wrong = visits(world, porter, 1.0) > 1e-12, 0, 0
for mud, c, after, fits, *values in lab["rewards"]:
    for rows, x in zip((world.rows, CHANGED), values):
        w = MountainPath(rows, ground=dict(GROUND, m=-float(mud)))
        r = w.r + c + (w.P[:, :, w.n:].sum(2) * GAMMA * c / (1 - GAMMA) if after else 0)
        v, q, _ = best(w, r)
        if w.n == world.n:
            wrong += fits != bool((q[seen, porter[seen].argmax(1)] >= v[seen] - 1e-9).all())
        gap = max(gap, abs(v[w.start] - x))
print("rewards", len(lab["rewards"]), "largest difference of a best value", gap, "different verdicts", wrong)
gap = 0
for pay in ("difference", "log", "minus"):
    for end in (True, False):
        _, look = match_exactly(world, exact_shares(world, porter), {"minus": "minus log"}.get(pay, pay), end, rounds=100, look=(0, 1, 3, 10, 100))
        gap = max([gap] + [np.abs(np.array(look[k][1:]) - x).max() for p, e, k, *x in lab["pays"] if p == pay and e == end])
print("pays", len(lab["pays"]), "largest difference", gap)
