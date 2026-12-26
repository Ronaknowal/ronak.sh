"""python -B check_practice.py : runs the printed code of practice 4 and recomputes the other answers."""
import os, re
import numpy as np, torch
page = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../../src/learn/data/topics/reptile.jsx"), encoding="utf8").read()
code = lambda name: re.search(r'filename="' + name + r'">\{`(.*?)`\}', page, re.S).group(1)
def run(source):
    out = {}; exec(source + "\n" + code("test_outer_step.py"), space := {"torch": torch})
    for t in ("test_second_slope_is_taken_on_the_way", "test_second_call_forgets_the_first"):
        try: space[t](); out[t[5:18]] = "passes"
        except AssertionError: out[t[5:18]] = "FAILS"
    return out
bad, good = code("outer_step.py"), code("outer_step_repaired.py")
place = good.replace("slope(phi, batch)", "slope(start, batch)")
kept = bad.replace("slope(start, batch)", "slope(phi, batch)")
assert place != good and kept != bad
for name, s in (("faulty", bad), ("repaired", good), ("only the place of the slopes", place), ("only the kept move", kept)): print(name, run(s))
s = lambda J: 1 - (1 - np.array([.8, .2])) ** J
print("tap", [round(float((s(J) * [36, 40]).sum() / s(J).sum()), 2) for J in (1, 2, 500)], "| too eager", [1 - (-.5) ** J for J in (1, 2, 3)], "| half a walk", (2 + 3) / 2, (0 + 1 + 2 + 3) / 4, 3)
