"""python -B check_model.py <file written by check_model.mjs> : the lab against two_dials.py"""
import itertools, json, os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../../public/learn-code/anil")); from two_dials import count, miss, step
P = {"later": [(1, 1), (2, 2), (3, 3)], "earlier": [(1, 3), (2, 2), (3, 1)], "none": list(itertools.product((1, 2, 3), (1, 2, 3)))}; worst = 0
for s in json.load(open(sys.argv[1])):
    worst = max(worst, abs(s["miss"] - miss(P[s["name"]], (2, 2), 10, *s["a"])), *(abs(np.array(e) - step(2, 2, 10, count(*q, np.array([10.])), *s["a"])[:2]).max() for e, q in zip(s["ends"], P[s["name"]])))
print("largest difference", worst); assert worst < 1e-9
