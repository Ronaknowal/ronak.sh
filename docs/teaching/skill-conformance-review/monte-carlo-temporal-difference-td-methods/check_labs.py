"""python -B check_labs.py lab.json : every lab value against the lesson's own programs (lab.json from lab_values.mjs)."""
import json, os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../../public/learn-code/mc-td"))
from batch_answers import batch_td, finished_sheet, two_sums
from look_ahead import target_moments
from predict import backward, forward, monte_carlo
from worlds import repair_desk
d = json.load(open(sys.argv[1])); v = np.array([5, 4, 4, 6.]); worst = 0
f = lambda x: np.array([np.nan if a is None else a for a in x], float)
for jobs, mc, td, gaps, errors in d["batch"]:
    s = [finished_sheet(a, k) for a, k in jobs]; M, T = monte_carlo(s, 4), batch_td(s, 4)
    for a, b in ((M, f(mc)), (T, f(td))): assert (np.isnan(a) == np.isnan(b)).all(); worst = max(worst, np.nanmax(abs(a - b)))
    for a, V in (("mc", M), ("td", T)):
        g, e = two_sums(s, V); worst = max(worst, abs(g - gaps[a]), abs(e - errors[a]))
for s, n, share, mean, var in d["look"]:
    a = target_moments(repair_desk(), s, n, v * share); worst = max(worst, abs(a[0] - mean), abs(a[1] - var))
for kind, lam, alpha, fw, bw in d["views"]:
    s = finished_sheet(0, 1 if kind == "repeat" else 0)
    worst = max(worst, abs(forward(s, np.zeros(4), alpha, lam) - fw).max(), abs(backward(s, np.zeros(4), alpha, lam) - bw).max())
print(len(d["batch"]), "piles,", len(d["look"]), "looks,", len(d["views"]), "sheets; largest difference", worst)
